import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import Header from "@/components/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  User,
  BookOpen,
  Heart,
  ShoppingCart,
  Users,
  Star,
  MessageCircle,
  Settings,
  Edit,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/queryClient";
import { useTranslation } from "react-i18next";
import EditProfileModal from "@/components/EditProfileModal";
import SettingsModal from "@/components/SettingsModal";

export default function Profile() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();
  const { t } = useTranslation();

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

  const { data: wishlist } = useQuery({
    queryKey: ["/api/wishlist"],
    enabled: isAuthenticated,
  });

  const { data: orders } = useQuery({
    queryKey: ["/api/orders"],
    enabled: isAuthenticated,
  });

  const { data: following, refetch: refetchFollowing } = useQuery({
    queryKey: ["/api/following"],
    enabled: isAuthenticated,
  });

  const { data: followers } = useQuery({
    queryKey: ["/api/followers"],
    enabled: isAuthenticated,
  });

  const { data: suggestions, refetch: refetchSuggestions } = useQuery({
    queryKey: ["/api/users/suggestions"],
    enabled: isAuthenticated,
  });
  const { data: activityFeed, refetch: refetchActivity } = useQuery({
    queryKey: ["/api/following/activity"],
    enabled: isAuthenticated,
  });
  const [followLoading, setFollowLoading] = useState<string | null>(null);
  const [unfollowLoading, setUnfollowLoading] = useState<string | null>(null);
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  if (isLoading || !isAuthenticated) {
    return (
      <div className="min-h-screen bg-primary-50">
        <Header />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent-500 mx-auto"></div>
            <p className="mt-4 text-primary-600">Loading profile...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-primary-50">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Profile Sidebar */}
          <div className="lg:col-span-1">
            <Card>
              <CardContent className="p-6">
                <div className="text-center mb-6">
                  <div className="w-24 h-24 bg-primary-200 rounded-full flex items-center justify-center mx-auto mb-4">
                    {user?.profileImageUrl ? (
                      <img
                        src={user.profileImageUrl}
                        alt={`${user.firstName} ${user.lastName}`}
                        className="w-full h-full object-cover rounded-full"
                      />
                    ) : (
                      <User className="w-12 h-12 text-primary-500" />
                    )}
                  </div>
                  <h2 className="text-xl font-semibold text-primary-700">
                    {user?.firstName && user?.lastName
                      ? `${user.firstName} ${user.lastName}`
                      : user?.email || "User"}
                  </h2>
                  <Badge variant="secondary" className="mt-2">
                    {user?.userType || "Reader"}
                  </Badge>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-primary-500">
                      {t("profile.following")}
                    </span>
                    <span className="font-medium">
                      {following?.length || 0}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-primary-500">
                      {t("profile.followers")}
                    </span>
                    <span className="font-medium">
                      {followers?.length || 0}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-primary-500">
                      {t("profile.wishlist")}
                    </span>
                    <span className="font-medium">{wishlist?.length || 0}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-primary-500">
                      {t("profile.orders")}
                    </span>
                    <span className="font-medium">{orders?.length || 0}</span>
                  </div>
                </div>

                <div className="mt-6 space-y-2">
                  <Button 
                    variant="outline" 
                    className="w-full justify-start"
                    onClick={() => setIsEditProfileOpen(true)}
                  >
                    <Edit className="w-4 h-4 mr-2" />
                    {t("profile.editProfile")}
                  </Button>
                  <Button 
                    variant="outline" 
                    className="w-full justify-start"
                    onClick={() => setIsSettingsOpen(true)}
                  >
                    <Settings className="w-4 h-4 mr-2" />
                    {t("profile.settings")}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Profile Content */}
          <div className="lg:col-span-3">
            <Tabs defaultValue="wishlist" className="w-full">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="wishlist">
                  {t("profile.wishlist")}
                </TabsTrigger>
                <TabsTrigger value="orders">{t("profile.orders")}</TabsTrigger>
                <TabsTrigger value="following">
                  {t("profile.following")}
                </TabsTrigger>
                <TabsTrigger value="activity">
                  {t("profile.activity")}
                </TabsTrigger>
              </TabsList>

              <TabsContent value="wishlist" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <Heart className="w-5 h-5 mr-2" />
                      {t("profile.myWishlist")}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {wishlist && wishlist.length > 0 ? (
                      <div className="space-y-4">
                        {wishlist.map((item: any) => {

                          console.log("Wishlist item:", item);
                          // Safely extract book data
                           const book = item.book || item;
                           const bookId = item.bookId || item.id;
                           const title = book?.title || book?.name || "Unknown Book";
                           const author = book?.author || book?.authorName || "Unknown Author";
                           const price = book?.price || book?.amount || book?.cost || "Free";
                           const rating = book?.rating || book?.averageRating || "N/A";
                           const coverImageUrl = book?.coverImageUrl || book?.imageUrl || book?.cover;
            
                           return (
                          <div
                               key={item.id || bookId}
                                    className="flex items-center space-x-4 p-4 border border-primary-200 rounded-lg"
                                        >
                           <div className="w-16 h-20 bg-primary-200 rounded flex items-center justify-center overflow-hidden">
                               {coverImageUrl ? (
                                <img
                        src={coverImageUrl}
                       alt={title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <BookOpen className="w-6 h-6 text-primary-500" />
                  )}
                 </div>
                 <div className="flex-1">
                  <h4 className="font-medium text-primary-700">
                    {title}
                  </h4>
                  <p className="text-sm text-primary-500">
                    {author}
                  </p>
                  <div className="flex items-center mt-1">
                    <Star className="w-4 h-4 fill-yellow-400 text-yellow-400 mr-1" />
                    <span className="text-sm text-primary-600">
                      {rating}
                    </span>
                  </div>
                 </div>
                 <div className="text-right">
                  <p className="font-semibold text-accent-600">
                    {typeof price === 'number' 
                      ? `${price.toFixed(2)} SAR`
                      : price === 'Free' || price === 0 || !price 
                        ? "Free" 
                        : `${price} SAR`}
                  </p>
                  <Button
                    size="sm"
                    className="mt-2 mr-2"
                    variant="outline"
                    onClick={async () => {
                      try {
                        await apiRequest(
                          "DELETE",
                          `/api/wishlist/${bookId}`
                        );
                        toast({
                          title: "Removed from Wishlist",
                          description: `${title} has been removed from your wishlist`,
                        });
                        // Invalidate wishlist query
                        if (window.queryClient) {
                          window.queryClient.invalidateQueries({
                            queryKey: ["/api/wishlist"],
                           });
                             }
                               } catch (error) {
                                       toast({
                                       title: "Error",
                                       description: "Failed to remove item from wishlist",
                                        variant: "destructive",
                                      });
                                     }
                                   }}
                                  >
                                   Remove
                                  </Button>
                                  <Button size="sm" className="mt-2">
                                     <ShoppingCart className="w-4 h-4 mr-1" />
                                      Add to Cart
                                   </Button>
                                  </div>
                                 </div>
                                 );
                               })}
                                </div>
                                 ) : (
                              <div className="text-center py-8">
                                 <Heart className="w-12 h-12 text-primary-400 mx-auto mb-4" />
                            <p className="text-primary-600">
                        {t("profile.yourWishlistIsEmpty")}
                         </p>
                         <p className="text-sm text-primary-500 mt-2">
                         {t("profile.wishlistEmptyHint")}
                       </p>
                      </div>
                     )}
                    </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="orders" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <ShoppingCart className="w-5 h-5 mr-2" />
                      {t("profile.orderHistory")}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {orders && orders.length > 0 ? (
                      <div className="space-y-4">
                        {orders.map((order: any) => (
                          <div
                            key={order.id}
                            className="p-4 border border-primary-200 rounded-lg"
                          >
                            <div className="flex items-center justify-between mb-2">
                              <span className="font-medium text-primary-700">
                                {t("profile.order")} #{order.id.slice(-8)}
                              </span>
                              <Badge
                                variant={
                                  order.status === "completed"
                                    ? "default"
                                    : "secondary"
                                }
                              >
                                {order.status}
                              </Badge>
                            </div>
                            <div className="flex items-center justify-between">
                              <span className="text-sm text-primary-500">
                                {new Date(order.createdAt).toLocaleDateString()}
                              </span>
                              <span className="font-semibold text-primary-700">
                                {order.total} ر.س
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-8">
                        <ShoppingCart className="w-12 h-12 text-primary-400 mx-auto mb-4" />
                        <p className="text-primary-600">
                          {t("profile.noOrdersYet")}
                        </p>
                        <p className="text-sm text-primary-500 mt-2">
                          Your purchase history will appear here
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="following" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <Users className="w-5 h-5 mr-2" />
                      {t("profile.following")}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {/* Suggestions Section */}
                    {suggestions && suggestions.length > 0 && (
                      <div className="mb-6">
                        <h4 className="font-semibold text-primary-700 mb-2">
                          Suggestions
                        </h4>
                        <div className="space-y-3">
                          {suggestions.map((user: any) => (
                            <div
                              key={user.id}
                              className="flex items-center space-x-4 p-3 border border-primary-100 rounded-lg"
                            >
                              <div className="w-10 h-10 bg-primary-200 rounded-full flex items-center justify-center">
                                {user.profileImageUrl ? (
                                  <img
                                    src={user.profileImageUrl}
                                    alt={user.firstName || user.email}
                                    className="w-full h-full object-cover rounded-full"
                                  />
                                ) : (
                                  <User className="w-5 h-5 text-primary-500" />
                                )}
                              </div>
                              <div className="flex-1">
                                <h5 className="font-medium text-primary-700">
                                  {user.firstName && user.lastName
                                    ? `${user.firstName} ${user.lastName}`
                                    : user.email}
                                </h5>
                                <Badge variant="secondary" className="mt-1">
                                  {user.userType || "Reader"}
                                </Badge>
                              </div>
                              <Button
                                size="sm"
                                disabled={followLoading === user.id}
                                onClick={async () => {
                                  setFollowLoading(user.id);
                                  try {
                                    await apiRequest(
                                      "POST",
                                      `/api/follow/${user.id}`
                                    );
                                    toast({
                                      title: "Followed",
                                      description: `You are now following ${
                                        user.firstName || user.email
                                      }`,
                                    });
                                    if (window.queryClient) {
                                      window.queryClient.invalidateQueries({
                                        queryKey: ["/api/following"],
                                      });
                                      refetchSuggestions();
                                      refetchActivity();
                                    }
                                  } catch (error) {
                                    toast({
                                      title: "Error",
                                      description: "Failed to follow user",
                                      variant: "destructive",
                                    });
                                  }
                                  setFollowLoading(null);
                                }}
                              >
                                Follow
                              </Button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    {/* Following List */}
                    {following && following.length > 0 ? (
                      <div className="space-y-4">
                        {following.map((user: any) => (
                          <div
                            key={user.id}
                            className="flex items-center space-x-4 p-4 border border-primary-200 rounded-lg"
                          >
                            <div className="w-12 h-12 bg-primary-200 rounded-full flex items-center justify-center">
                              {user.profileImageUrl ? (
                                <img
                                  src={user.profileImageUrl}
                                  alt={`${user.firstName} ${user.lastName}`}
                                  className="w-full h-full object-cover rounded-full"
                                />
                              ) : (
                                <User className="w-6 h-6 text-primary-500" />
                              )}
                            </div>
                            <div className="flex-1">
                              <h4 className="font-medium text-primary-700">
                                {user.firstName && user.lastName
                                  ? `${user.firstName} ${user.lastName}`
                                  : user.email}
                              </h4>
                              <Badge variant="secondary" className="mt-1">
                                {user.userType || "Reader"}
                              </Badge>
                            </div>
                            <Button
                              variant="outline"
                              size="sm"
                              disabled={unfollowLoading === user.id}
                              onClick={async () => {
                                setUnfollowLoading(user.id);
                                try {
                                  await apiRequest(
                                    "DELETE",
                                    `/api/follow/${user.id}`
                                  );
                                  toast({
                                    title: "Unfollowed",
                                    description: `You have unfollowed ${
                                      user.firstName || user.email
                                    }`,
                                  });
                                  if (window.queryClient) {
                                    window.queryClient.invalidateQueries({
                                      queryKey: ["/api/following"],
                                    });
                                    refetchSuggestions();
                                    refetchActivity();
                                  }
                                } catch (error) {
                                  toast({
                                    title: "Error",
                                    description: "Failed to unfollow user",
                                    variant: "destructive",
                                  });
                                }
                                setUnfollowLoading(null);
                              }}
                            >
                              Unfollow
                            </Button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-8">
                        <Users className="w-12 h-12 text-primary-400 mx-auto mb-4" />
                        <p className="text-primary-600">
                          {t("profile.notFollowingAnyoneYet")}
                        </p>
                        <p className="text-sm text-primary-500 mt-2">
                          {t("profile.discoverAuthorsAndReadersToFollow")}
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="activity" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <MessageCircle className="w-5 h-5 mr-2" />
                      {t("profile.recentActivity")}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {activityFeed && activityFeed.length > 0 ? (
                      <div className="space-y-4">
                        {activityFeed.map((activity: any) => (
                          <div
                            key={activity.id}
                            className="p-3 border rounded bg-primary-50"
                          >
                            <div className="font-medium text-primary-700">
                              {activity.description}
                            </div>
                            <div className="text-xs text-primary-500 mt-1">
                              {new Date(activity.timestamp).toLocaleString()}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-8">
                        <MessageCircle className="w-12 h-12 text-primary-400 mx-auto mb-4" />
                        <p className="text-primary-600">
                          {t("profile.noRecentActivity")}
                        </p>
                        <p className="text-sm text-primary-500 mt-2">
                          {t("profile.yourDiscussionsAndReviewsWillAppearHere")}
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </div>

        {/* Edit Profile Modal */}
        <EditProfileModal
          isOpen={isEditProfileOpen}
          onClose={() => setIsEditProfileOpen(false)}
          user={user}
          onProfileUpdated={() => {
            // Refresh user data
            if (window.queryClient) {
              window.queryClient.invalidateQueries({ queryKey: ["/api/user"] });
            }
          }}
        />

        {/* Settings Modal */}
        <SettingsModal
          isOpen={isSettingsOpen}
          onClose={() => setIsSettingsOpen(false)}
          user={user}
          onSettingsUpdated={() => {
            // Refresh settings data
            if (window.queryClient) {
              window.queryClient.invalidateQueries({ queryKey: ["/api/settings"] });
            }
          }}
        />
      </main>
    </div>
  );
}
