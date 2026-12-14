import { useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import { useTranslation } from "react-i18next";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Star,
  BookOpen,
  FileText,
  Headphones,
  Download,
  CreditCard,
  ShoppingCart,
  Heart,
  Eye,
} from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { useTrackBehavior } from "@/hooks/useRecommendations";
import PaymentModal from "./PaymentModal";
import CartOptionsModal from "./CartOptionsModal";
import TranslationTooltip from "./TranslationTooltip";

interface BookCardProps {
  book: {
    id: string;
    title: string;
    author: string;
    coverImageUrl?: string;
    price?: string;
    rating?: string;
    reviewCount?: number;
    category?: string;
    pdfUrl?: string;
    audioUrl?: string;
    sampleUrl?: string;
    isElectronic?: boolean;
  };
  onQuickPreview?: (bookId: string) => void;
}

export default function BookCard({ book, onQuickPreview }: BookCardProps) {
  const { t } = useTranslation();
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const trackBehavior = useTrackBehavior();
  const [, setLocation] = useLocation();
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [hasPurchased, setHasPurchased] = useState(false);

  useEffect(() => {
    const checkPurchase = async () => {
      if (!isAuthenticated) {
        setHasPurchased(false);
        return;
      }
      try {
        const res = await fetch(`/api/books/${book.id}/has-purchased`);
        const data = await res.json();
        setHasPurchased(!!data.hasPurchased);
      } catch {
        setHasPurchased(false);
      }
    };
    checkPurchase();
  }, [isAuthenticated, book.id]);

  const handleBookClick = () => {
    // Track when user clicks on a book
    if (isAuthenticated) {
      trackBehavior.mutate({
        bookId: book.id,
        actionType: "view_book",
      });
    }
  };

  const downloadMutation = useMutation({
    mutationFn: async ({ bookId, type }: { bookId: string; type: string }) => {
      const response = await apiRequest(
        "POST",
        `/api/downloads/${bookId}/${type}`
      );
      return response;
    },
    onSuccess: (data) => {
      // Force download using a hidden <a> element
      const url = data.downloadUrl;
      const link = document.createElement("a");
      link.href = url;
      link.download = ""; // Let browser use the filename from the URL or server
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast({
        title: "Download Started",
        description: "Your download has started successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/downloads"] });
    },
    onError: (error) => {
      console.log("Download error details:", error); // Debug: see what went wrong

      if (isUnauthorizedError(error)) {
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

      // Check if it's a purchase required error (403 Forbidden)
      if (error.message.includes("403")) {
        toast({
          title: "Purchase Required",
          description:
            "You need to purchase this book before downloading the full content. Samples are free to preview.",
          variant: "destructive",
        });
        return;
      }

      toast({
        title: "Download Failed",
        description: "Unable to start download. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleDownload = (e: React.MouseEvent, type: string) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAuthenticated) {
      toast({
        title: "Login Required",
        description: "Please log in to download files.",
        variant: "destructive",
      });
      return;
    }

    downloadMutation.mutate({ bookId: book.id, type });
  };

  const handleBuyNow = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAuthenticated) {
      toast({
        title: t("messages.loginRequired"),
        description: t("messages.loginRequired"),
        variant: "destructive",
      });
      return;
    }

    setIsPaymentModalOpen(true);
  };

  const handlePaymentSuccess = async (paymentDetails: any) => {
    // Create order for successful payment
    try {
      const totalAmount = parseFloat(book.price || "0");
      const orderData = {
        totalAmount: totalAmount,
        paymentMethod: "card",
        paymentTransactionId: paymentDetails.transactionId,
        items: [
          {
            bookId: book.id,
            quantity: 1,
            unitPrice: totalAmount,
            purchaseType: "buy",
          },
        ],
      };

      const response = await apiRequest("POST", "/api/orders", orderData);

      toast({
        title: "Purchase Successful",
        description: `Successfully purchased ${book.title}`,
      });

      // Redirect to downloads page
      setLocation("/downloads");
    } catch (error) {
      toast({
        title: "Order Failed",
        description: "Failed to create order. Please contact support.",
        variant: "destructive",
      });
    }
  };

  const addToCartMutation = useMutation({
    mutationFn: async (options: any) => {
      const response = await apiRequest("POST", "/api/cart", {
        bookId: book.id,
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
        title: t("cart.itemAddedToCart"),
        description: `${book.title} has been added to your cart.`,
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

  const renderStars = (rating: number) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;

    for (let i = 0; i < fullStars; i++) {
      stars.push(
        <Star key={i} className="w-3 h-3 fill-yellow-400 text-yellow-400" />
      );
    }

    if (hasHalfStar) {
      stars.push(
        <Star
          key="half"
          className="w-3 h-3 fill-yellow-400 text-yellow-400 opacity-50"
        />
      );
    }

    const emptyStars = 5 - Math.ceil(rating);
    for (let i = 0; i < emptyStars; i++) {
      stars.push(<Star key={`empty-${i}`} className="w-3 h-3 text-gray-300" />);
    }

    return stars;
  };

  return (
    <Link href={`/books/${book.id}`} onClick={handleBookClick}>
      <Card className="hover:shadow-md transition-shadow cursor-pointer group">
        <CardContent className="p-3 sm:p-4">
          <div className="aspect-[3/4] bg-primary-200 rounded-lg mb-3 sm:mb-4 overflow-hidden">
            {book.coverImageUrl ? (
              <img
                src={book.coverImageUrl}
                alt={book.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <BookOpen className="w-8 h-8 sm:w-12 sm:h-12 text-primary-400" />
              </div>
            )}
          </div>

          <div className="space-y-2">
            <TranslationTooltip>
              <h4 className="font-semibold text-sm sm:text-base text-primary-700 group-hover:text-accent-600 transition-colors line-clamp-2 select-text">
                {book.title}
              </h4>
            </TranslationTooltip>
            <TranslationTooltip>
              <p className="text-xs sm:text-sm text-primary-500 select-text">
                {book.author}
              </p>
            </TranslationTooltip>

            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-1">
                <div className="flex">
                  {renderStars(parseFloat(book.rating || "0"))}
                </div>
                <span className="text-sm text-primary-500 ml-1">
                  {book.rating || "0.0"}
                </span>
              </div>
              <span className="text-accent-600 font-semibold">
                {book.price || "0.00"} SAR
              </span>
            </div>

            {book.category && (
              <Badge variant="secondary" className="text-xs">
                {book.category}
              </Badge>
            )}

            {/* Purchase Buttons */}
            <div className="flex flex-row gap-2 mt-3 pt-3 border-t border-gray-200 w-full">
              <CartOptionsModal book={book} onAddToCart={handleAddToCart}>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={addToCartMutation.isPending}
                  className="flex items-center gap-1 text-xs w-1/2 justify-center h-10"
                >
                  <ShoppingCart className="w-3 h-3" />
                  <span className="hidden sm:inline">
                    {t("book.addToCart")}
                  </span>
                  <span className="sm:hidden">{t("cart.cart")}</span>
                </Button>
              </CartOptionsModal>
              <Button
                size="sm"
                onClick={handleBuyNow}
                className="flex items-center gap-1 text-xs w-1/2 justify-center h-10 bg-accent-500 hover:bg-accent-600 text-white border-0 shadow-none"
                style={{ minWidth: 0 }}
              >
                <CreditCard className="w-3 h-3" />
                <span className="hidden sm:inline">{t("book.buyNow")}</span>
                <span className="sm:hidden">{t("book.buyNow")}</span>
              </Button>
            </div>

            {/* Quick Preview Button */}
            {onQuickPreview && (
              <div className="mt-2">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    onQuickPreview(book.id);
                  }}
                  className="w-full flex items-center justify-center gap-2 text-xs text-primary-600 hover:text-primary-800 hover:bg-primary-50"
                >
                  <Eye className="w-3 h-3" />
                  {t("common.quickPreview")}
                </Button>
              </div>
            )}

            {/* Electronic Book Features */}
            {book.isElectronic &&
              (book.pdfUrl ||
                book.audioUrl ||
                book.sampleUrl ||
                book.sample_url) && (
                <div className="flex gap-2 mt-3 pt-3 border-t border-gray-200">
                  {book.pdfUrl && hasPurchased && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={(e) => handleDownload(e, "pdf")}
                      disabled={downloadMutation.isPending}
                      className="flex items-center gap-1 text-xs"
                    >
                      <FileText className="w-3 h-3" />
                      PDF
                    </Button>
                  )}
                  {book.audioUrl && hasPurchased && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={(e) => handleDownload(e, "audio")}
                      disabled={downloadMutation.isPending}
                      className="flex items-center gap-1 text-xs"
                    >
                      <Headphones className="w-3 h-3" />
                      Audio
                    </Button>
                  )}
                  {(book.sampleUrl || book.sample_url) && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={(e) => handleDownload(e, "sample")}
                      disabled={downloadMutation.isPending}
                      className="flex items-center gap-1 text-xs"
                    >
                      <Download className="w-3 h-3" />
                      Sample
                    </Button>
                  )}
                </div>
              )}
          </div>
        </CardContent>
      </Card>

      {/* Payment Modal */}
      <PaymentModal
        isOpen={isPaymentModalOpen}
        onClose={() => setIsPaymentModalOpen(false)}
        onPaymentSuccess={handlePaymentSuccess}
        book={book}
        quantity={1}
      />
    </Link>
  );
}
