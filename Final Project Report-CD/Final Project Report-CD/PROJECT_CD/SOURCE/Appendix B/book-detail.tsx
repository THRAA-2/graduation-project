import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useParams, useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import Header from "@/components/Header";
import BookPreview from "@/components/BookPreview";
import CartOptionsModal from "@/components/CartOptionsModal";
import InteractiveImage from "@/components/InteractiveImage";
import { useTranslation } from "react-i18next";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Star,
  Calendar,
  Tag,
  ShoppingCart,
  Heart,
  MessageCircle,
  Eye,
  Headphones,
  BookOpen,
  Share2,
  Search,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { useTrackBehavior } from "@/hooks/useRecommendations";
import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/queryClient";
import TranslationTooltip from "@/components/TranslationTooltip";

export default function BookDetail() {
  const { id } = useParams<{ id: string }>();
  const { user, isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();
  const { t } = useTranslation();
  const [, setLocation] = useLocation();
  const [isPreviewOpen, setIsPreviewOpen] = useState(false); // State for preview modal
  const [isListening, setIsListening] = useState(false); // State for audio summary
  const [currentAudio, setCurrentAudio] = useState<HTMLAudioElement | null>(
    null
  );
  const [startTime, setStartTime] = useState<number>(Date.now());
  const trackBehavior = useTrackBehavior();

  // Track time spent on book detail page
  useEffect(() => {
    if (isAuthenticated && id) {
      const startTime = Date.now();
      setStartTime(startTime);

      // Track initial view
      trackBehavior.mutate({
        bookId: id,
        actionType: "view_detail",
      });

      // Track time spent when user leaves the page
      return () => {
        const timeSpent = Math.floor((Date.now() - startTime) / 1000);
        if (timeSpent > 5) {
          // Only track if user spent more than 5 seconds
          trackBehavior.mutate({
            bookId: id,
            actionType: "time_spent",
            timeSpent: timeSpent,
          });
        }
      };
    }
  }, [id, isAuthenticated]); // Remove trackBehavior from dependencies

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  const { data: book, isLoading: bookLoading } = useQuery({
    queryKey: [`/api/books/${id}`],
    enabled: isAuthenticated && !!id,
  });

  const { data: discussions } = useQuery({
    queryKey: [`/api/books/${id}/discussions`],
    enabled: isAuthenticated && !!id,
  });

  const queryClient = useQueryClient();

  const addToCartMutation = useMutation({
    mutationFn: async (options: any) => {
      const response = await apiRequest("POST", "/api/cart", {
        bookId: id,
        quantity: options.quantity,
        purchaseType: options.purchaseType,
        borrowDuration: options.borrowDuration,
        isGiftWrap: options.isGiftWrap,
        giftWrapType: options.giftWrapType,
        giftMessage: options.giftMessage,
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Added to Cart",
        description: `${book?.title} has been added to your cart.`,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/auth";
        }, 500);
        return;
      }
      toast({
        title: "Failed to Add to Cart",
        description: "Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleAddToCart = (options: any) => {
    if (!isAuthenticated) {
      toast({
        title: "Login Required",
        description: "Please log in to add items to cart.",
        variant: "destructive",
      });
      return;
    }

    addToCartMutation.mutate(options);
  };

  const handleListenToSummary = () => {
    if (!book || !book.summary) {
      toast({
        title: "No Summary Available",
        description: "This book doesn't have a summary to listen to.",
        variant: "destructive",
      });
      return;
    }

    // Stop current audio if playing
    if (currentAudio) {
      currentAudio.pause();
      currentAudio.currentTime = 0;
      setCurrentAudio(null);
      setIsListening(false);
    }

    // Create text-to-speech audio
    const utterance = new SpeechSynthesisUtterance(book.summary);
    utterance.rate = 0.8; // Slightly slower for better comprehension
    utterance.pitch = 1.0;
    utterance.volume = 1.0;

    // Set up event handlers
    utterance.onstart = () => {
      setIsListening(true);
      if (isAuthenticated && id) {
        trackBehavior.mutate({
          bookId: id,
          actionType: "audio_summary",
        });
      }
    };

    utterance.onend = () => {
      setIsListening(false);
    };

    utterance.onerror = () => {
      setIsListening(false);
      toast({
        title: "Audio Error",
        description: "Unable to play audio summary. Please try again.",
        variant: "destructive",
      });
    };

    // Start speech synthesis
    speechSynthesis.speak(utterance);

    toast({
      title: "Playing Audio Summary",
      description: "The book summary is now being read aloud.",
    });
  };

  if (isLoading || !isAuthenticated || bookLoading) {
    return (
      <div className="min-h-screen bg-primary-50">
        <Header />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent-500 mx-auto"></div>
            <p className="mt-4 text-primary-600">Loading book details...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!book) {
    return (
      <div className="min-h-screen bg-primary-50">
        <Header />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <BookOpen className="w-12 h-12 text-primary-400 mx-auto mb-4" />
            <p className="text-primary-600">Book not found</p>
          </div>
        </div>
      </div>
    );
  }

  const renderStars = (rating: number) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;

    for (let i = 0; i < fullStars; i++) {
      stars.push(
        <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
      );
    }

    if (hasHalfStar) {
      stars.push(
        <Star
          key="half"
          className="w-4 h-4 fill-yellow-400 text-yellow-400 opacity-50"
        />
      );
    }

    const emptyStars = 5 - Math.ceil(rating);
    for (let i = 0; i < emptyStars; i++) {
      stars.push(<Star key={`empty-${i}`} className="w-4 h-4 text-gray-300" />);
    }

    return stars;
  };

  return (
    <div className="min-h-screen bg-primary-50">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Book Image and Actions */}
          <div className="lg:col-span-1">
            <Card>
              <CardContent className="p-6">
                <div className="aspect-[3/4] bg-primary-200 rounded-lg mb-6 flex items-center justify-center">
                  {book.coverImageUrl ? (
                    <InteractiveImage
                      src={book.coverImageUrl}
                      alt={`${book.title} by ${book.author}`}
                      audioUrl={book.audioUrl} // Use book's audio for cover hover
                      autoPlayAudio={
                        book.isChildrensBook || book.category === "Children"
                      }
                      isChildrensBook={
                        book.isChildrensBook || book.category === "Children"
                      }
                      className="w-full h-full object-cover rounded-lg"
                    />
                  ) : (
                    <BookOpen className="w-16 h-16 text-primary-400" />
                  )}
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-1">
                      {renderStars(parseFloat(book.rating || "0"))}
                      <span className="text-sm text-primary-600 ml-2">
                        {book.rating} ({book.reviewCount} reviews)
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center text-sm text-primary-500">
                      <Calendar className="w-4 h-4 mr-2" />
                      Published:{" "}
                      {book.publicationDate
                        ? new Date(book.publicationDate).toLocaleDateString()
                        : "Unknown"}
                    </div>
                    <div className="flex items-center text-sm text-primary-500">
                      <Tag className="w-4 h-4 mr-2" />
                      Category: {book.category}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-2xl font-bold text-accent-600">
                        {book.price ? `${book.price} SAR` : "Free"}
                      </span>
                      <div className="flex items-center space-x-2">
                        <Badge variant="secondary">
                          {book.isElectronic ? "eBook" : "Physical"}
                        </Badge>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <CartOptionsModal
                        book={book}
                        onAddToCart={handleAddToCart}
                      >
                        <Button
                          className="bg-accent-500 hover:bg-accent-600 text-white"
                          disabled={addToCartMutation.isPending}
                        >
                          <ShoppingCart className="w-4 h-4 mr-2" />
                          Add to Cart
                        </Button>
                      </CartOptionsModal>
                      <Button
                        variant="outline"
                        className="border-primary-200 text-primary-700"
                        onClick={async () => {
                          if (!isAuthenticated || !book) {
                            toast({
                              title: "Please log in",
                              description:
                                "You need to be logged in to add items to wishlist",
                              variant: "destructive",
                            });
                            return;
                          }
                          try {
                            await apiRequest("POST", "/api/wishlist", {
                              bookId: book.id,
                            });
                            queryClient.invalidateQueries({
                              queryKey: ["/api/wishlist"],
                            });
                            toast({
                              title: "Added to Wishlist",
                              description: `${book.title} has been added to your wishlist`,
                            });
                          } catch (error) {
                            toast({
                              title: "Error",
                              description: "Failed to add item to wishlist",
                              variant: "destructive",
                            });
                          }
                        }}
                      >
                        <Heart className="w-4 h-4 mr-2" />
                        Wishlist
                      </Button>
                    </div>

                    {/* Always show preview button for demonstration */}
                    <div className="space-y-2 pt-4 border-t">
                      <h4 className="font-semibold text-primary-700 mb-3">
                        Preview Options
                      </h4>
                      <Button
                        variant="outline"
                        className="w-full justify-start"
                        onClick={() => setIsPreviewOpen(true)}
                      >
                        <Search className="w-4 h-4 mr-2" />
                        Browse Pages
                      </Button>
                      {book.isElectronic && (
                        <>
                          <Button
                            variant="outline"
                            className="w-full justify-start"
                          >
                            <Eye className="w-4 h-4 mr-2" />
                            {t("common.quickPreview")}
                          </Button>
                          <Button
                            variant="outline"
                            className="w-full justify-start"
                            onClick={handleListenToSummary}
                            disabled={isListening}
                          >
                            <Headphones className="w-4 h-4 mr-2" />
                            {isListening ? "Playing..." : "Listen to Summary"}
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Book Details */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <TranslationTooltip>
                  <CardTitle className="text-3xl font-display font-bold text-primary-700 select-text cursor-text hover:bg-blue-50 hover:bg-opacity-30 p-1 rounded transition-colors">
                    {book.title}
                  </CardTitle>
                </TranslationTooltip>
                <TranslationTooltip>
                  <p className="text-xl text-primary-600 select-text cursor-text hover:bg-blue-50 hover:bg-opacity-30 p-1 rounded transition-colors">
                    by {book.author}
                  </p>
                </TranslationTooltip>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div>
                    <h4 className="font-semibold text-primary-700 mb-3">
                      Summary
                    </h4>
                    <p className="text-xs text-blue-600 mb-2 italic">
                      💡 Select any text to translate between English and Arabic
                    </p>
                    <TranslationTooltip>
                      <p className="text-primary-600 leading-relaxed select-text cursor-text hover:bg-blue-50 hover:bg-opacity-30 p-1 rounded transition-colors">
                        {book.summary || "No summary available for this book."}
                      </p>
                    </TranslationTooltip>
                  </div>

                  <Separator />

                  <div>
                    <h4 className="font-semibold text-primary-700 mb-3">
                      {t("headings.bookDetails")}
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <span className="text-sm text-primary-500">
                          {t("labels.isbn")}:
                        </span>
                        <p className="font-medium">
                          {book.isbn || t("labels.notAvailable")}
                        </p>
                      </div>
                      <div>
                        <span className="text-sm text-primary-500">
                          {t("labels.category")}:
                        </span>
                        <p className="font-medium">{book.category}</p>
                      </div>
                      {book.subcategory && (
                        <div>
                          <span className="text-sm text-primary-500">
                            {t("labels.subcategory")}:
                          </span>
                          <p className="font-medium">{book.subcategory}</p>
                        </div>
                      )}
                      <div>
                        <span className="text-sm text-primary-500">
                          {t("labels.format")}:
                        </span>
                        <p className="font-medium">
                          {book.isElectronic
                            ? t("labels.electronic")
                            : t("labels.physical")}
                        </p>
                      </div>
                    </div>
                  </div>

                  <Separator />

                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="font-semibold text-primary-700">
                        {t("discussion.discussions")}
                      </h4>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setLocation(`/books/${id}/discussions`)}
                      >
                        <MessageCircle className="w-4 h-4 mr-2" />
                        {t("discussion.startDiscussion")}
                      </Button>
                    </div>

                    {discussions && discussions.length > 0 ? (
                      <div className="space-y-4">
                        {discussions.map((discussion: any) => (
                          <Card
                            key={discussion.id}
                            className="hover:shadow-md transition-shadow cursor-pointer"
                            onClick={() =>
                              setLocation(`/books/${id}/discussions`)
                            }
                          >
                            <CardContent className="p-4">
                              <TranslationTooltip>
                                <h5 className="font-medium text-primary-700 mb-2 select-text">
                                  {discussion.title}
                                </h5>
                              </TranslationTooltip>
                              <TranslationTooltip>
                                <p className="text-sm text-primary-600 mb-3 line-clamp-2 select-text">
                                  {discussion.content}
                                </p>
                              </TranslationTooltip>
                              <div className="flex items-center justify-between text-sm text-primary-500">
                                <div className="flex items-center space-x-4">
                                  <span className="flex items-center">
                                    <MessageCircle className="w-3 h-3 mr-1" />
                                    {discussion.commentCount || 0}
                                  </span>
                                  <span className="flex items-center">
                                    <Eye className="w-3 h-3 mr-1" />
                                    {discussion.viewCount || 0}
                                  </span>
                                </div>
                                <span>
                                  {new Date(
                                    discussion.createdAt
                                  ).toLocaleDateString()}
                                </span>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-8">
                        <MessageCircle className="w-8 h-8 text-primary-400 mx-auto mb-2" />
                        <p className="text-primary-600">
                          No discussions yet. Be the first to start one!
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      {/* Book Preview Modal */}
      <BookPreview
        book={book}
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
      />
    </div>
  );
}
