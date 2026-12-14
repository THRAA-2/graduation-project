import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { useAuth } from "@/hooks/useAuth";
import Header from "@/components/Header";
import BookCard from "@/components/BookCard";
import BookQuickPreview from "@/components/BookQuickPreview";
import Recommendations from "@/components/Recommendations";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  BookOpen,
  FlaskConical,
  Briefcase,
  Baby,
  Landmark,
  Palette,
  MessageCircle,
  Eye,
  Heart,
  Share2,
  TrendingUp,
  Users,
  Sparkles,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { useEffect, useState } from "react";
import { Link, useLocation } from "wouter";

export default function Home() {
  const { t } = useTranslation();
  const { user, isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("discover");
  const [, setLocation] = useLocation();
  const [previewBookId, setPreviewBookId] = useState<string | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  // Quick preview functions
  const openPreview = (bookId: string) => {
    setPreviewBookId(bookId);
    setIsPreviewOpen(true);
  };

  const closePreview = () => {
    setIsPreviewOpen(false);
    setPreviewBookId(null);
  };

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

  const { data: books, isLoading: booksLoading } = useQuery({
    queryKey: ["/api/books"],
    enabled: isAuthenticated,
  });

  const { data: categories } = useQuery({
    queryKey: ["/api/categories"],
    enabled: isAuthenticated,
  });

  const { data: discussions } = useQuery({
    queryKey: ["/api/discussions"],
    enabled: isAuthenticated,
  });

  if (isLoading || !isAuthenticated) {
    return <div>Loading...</div>;
  }

  const categoryIcons = {
    Fiction: BookOpen,
    Science: FlaskConical,
    Business: Briefcase,
    Children: Baby,
    History: Landmark,
    Arts: Palette,
  };

  return (
    <div className="min-h-screen bg-primary-50">
      <Header />

      {/* Navigation Tabs */}
      <nav className="bg-white border-b border-primary-200">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="flex space-x-2 sm:space-x-8 overflow-x-auto scrollbar-hide">
            <button
              onClick={() => setActiveTab("discover")}
              className={`py-4 px-2 sm:px-4 border-b-2 font-medium text-sm whitespace-nowrap transition-colors ${
                activeTab === "discover"
                  ? "border-accent-500 text-accent-600"
                  : "border-transparent text-primary-500 hover:text-primary-700"
              }`}
            >
              {t("tabs.discover")}
            </button>
            <button
              onClick={() => setActiveTab("recommendations")}
              className={`py-4 px-2 sm:px-4 border-b-2 font-medium text-sm whitespace-nowrap transition-colors ${
                activeTab === "recommendations"
                  ? "border-accent-500 text-accent-600"
                  : "border-transparent text-primary-500 hover:text-primary-700"
              }`}
            >
              {t("tabs.for_you")}
            </button>
            <button
              onClick={() => setActiveTab("categories")}
              className={`py-4 px-2 sm:px-4 border-b-2 font-medium text-sm whitespace-nowrap transition-colors ${
                activeTab === "categories"
                  ? "border-accent-500 text-accent-600"
                  : "border-transparent text-primary-500 hover:text-primary-700"
              }`}
            >
              {t("tabs.categories")}
            </button>
            <button
              onClick={() => setActiveTab("new-releases")}
              className={`py-4 px-2 sm:px-4 border-b-2 font-medium text-sm whitespace-nowrap transition-colors ${
                activeTab === "new-releases"
                  ? "border-accent-500 text-accent-600"
                  : "border-transparent text-primary-500 hover:text-primary-700"
              }`}
            >
              {t("tabs.new_releases")}
            </button>
            <button
              onClick={() => setActiveTab("bestsellers")}
              className={`py-4 px-2 sm:px-4 border-b-2 font-medium text-sm whitespace-nowrap transition-colors ${
                activeTab === "bestsellers"
                  ? "border-accent-500 text-accent-600"
                  : "border-transparent text-primary-500 hover:text-primary-700"
              }`}
            >
              {t("tabs.bestsellers")}
            </button>
            <button
              onClick={() => setActiveTab("following")}
              className={`py-4 px-2 sm:px-4 border-b-2 font-medium text-sm whitespace-nowrap transition-colors ${
                activeTab === "following"
                  ? "border-accent-500 text-accent-600"
                  : "border-transparent text-primary-500 hover:text-primary-700"
              }`}
            >
              {t("tabs.following")}
            </button>
            <button
              onClick={() => setLocation("/discussions")}
              className="py-4 px-1 border-b-2 border-transparent text-primary-500 hover:text-primary-700 font-medium text-sm transition-colors"
            >
              {t("discussion.discussions")}
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-slate-800 via-slate-900 to-black text-white py-12 sm:py-16 md:py-24 overflow-hidden">
        {/* Background decorative elements */}
        <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 to-transparent"></div>
        <div className="absolute top-0 right-0 w-48 h-48 sm:w-96 sm:h-96 bg-blue-400/20 rounded-full blur-3xl transform translate-x-1/2 -translate-y-1/2"></div>
        <div className="absolute bottom-0 left-0 w-40 h-40 sm:w-80 sm:h-80 bg-slate-600/30 rounded-full blur-3xl transform -translate-x-1/2 translate-y-1/2"></div>

        <div className="relative max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          {activeTab === "discover" && (
            <div className="text-center">
              <div className="flex justify-center mb-6">
                <div className="w-20 h-20 bg-blue-500/20 rounded-full flex items-center justify-center border border-blue-400/30">
                  <BookOpen className="w-10 h-10 text-blue-300" />
                </div>
              </div>
              <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-display font-bold mb-4 sm:mb-6 text-white">
                {t("hero.discoverNextRead")}
              </h2>
              <p className="text-lg sm:text-xl md:text-2xl text-blue-100 mb-6 sm:mb-8 max-w-3xl mx-auto leading-relaxed px-4 sm:px-0">
                {t("hero.exploreThousands")}
              </p>

              {/* Stats */}
              <div className="flex justify-center space-x-4 sm:space-x-8 mb-8 sm:mb-12">
                <div className="text-center">
                  <div className="text-xl sm:text-2xl md:text-3xl font-bold text-blue-300">
                    {books?.length || 0}+
                  </div>
                  <div className="text-xs sm:text-sm text-blue-200">
                    {t("home.booksAvailable")}
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-xl sm:text-2xl md:text-3xl font-bold text-blue-300">
                    {categories?.length || 0}
                  </div>
                  <div className="text-xs sm:text-sm text-blue-200">
                    {t("home.categories")}
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-xl sm:text-2xl md:text-3xl font-bold text-blue-300">
                    24/7
                  </div>
                  <div className="text-xs sm:text-sm text-blue-200">
                    {t("home.community")}
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row justify-center gap-3 sm:gap-4 px-4 sm:px-0">
                <Button
                  onClick={() => setActiveTab("categories")}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-6 sm:px-8 py-3 sm:py-4 rounded-full font-medium text-base sm:text-lg shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200"
                >
                  <Palette className="w-4 h-4 sm:w-5 sm:h-5 mr-2" />
                  {t("home.browseCategories")}
                </Button>
                <Button
                  onClick={() => setLocation("/discussions")}
                  variant="outline"
                  className="border-2 border-white text-white hover:bg-white hover:text-slate-900 px-6 sm:px-8 py-3 sm:py-4 rounded-full font-medium text-base sm:text-lg shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200"
                >
                  <MessageCircle className="w-4 h-4 sm:w-5 sm:h-5 mr-2" />
                  {t("home.joinCommunity")}
                </Button>
              </div>
            </div>
          )}

          {activeTab === "categories" && (
            <div className="text-center">
              <div className="flex justify-center mb-6">
                <div className="w-16 h-16 sm:w-20 sm:h-20 bg-blue-500/20 rounded-full flex items-center justify-center border border-blue-400/30">
                  <Palette className="w-8 h-8 sm:w-10 sm:h-10 text-blue-300" />
                </div>
              </div>
              <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-display font-bold mb-4 sm:mb-6 text-white">
                {t("hero.browseCategoriesHeading")}
              </h2>
              <p className="text-lg sm:text-xl md:text-2xl text-blue-100 mb-6 sm:mb-8 max-w-3xl mx-auto leading-relaxed px-4 sm:px-0">
                {t("hero.browseCategoriesDesc")}
              </p>

              {/* Responsive category grid */}
              <div className="grid grid-cols-3 sm:flex sm:justify-center sm:space-x-4 md:space-x-8 gap-4 sm:gap-0 mb-8 sm:mb-12 px-4 sm:px-0">
                {categories?.slice(0, 3).map((category: any) => {
                  const IconComponent =
                    categoryIcons[
                      category.name as keyof typeof categoryIcons
                    ] || BookOpen;
                  return (
                    <div key={category.id} className="text-center">
                      <div className="w-12 h-12 sm:w-16 sm:h-16 bg-blue-500/20 rounded-full flex items-center justify-center mb-2 mx-auto border border-blue-400/30">
                        <IconComponent className="w-6 h-6 sm:w-8 sm:h-8 text-blue-300" />
                      </div>
                      <div className="text-xs sm:text-sm text-blue-200">
                        {category.name}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex justify-center px-4 sm:px-0">
                <Button
                  onClick={() => setActiveTab("discover")}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-6 sm:px-8 py-3 sm:py-4 rounded-full font-medium text-base sm:text-lg shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 w-full sm:w-auto"
                >
                  <BookOpen className="w-4 h-4 sm:w-5 sm:h-5 mr-2" />
                  {t("home.backToDiscover")}
                </Button>
              </div>
            </div>
          )}

          {activeTab === "new-releases" && (
            <div className="text-center">
              <div className="flex justify-center mb-6">
                <div className="w-20 h-20 bg-blue-500/20 rounded-full flex items-center justify-center border border-blue-400/30">
                  <Sparkles className="w-10 h-10 text-blue-300" />
                </div>
              </div>
              <h2 className="text-5xl md:text-6xl font-display font-bold mb-6 text-white">
                {t("hero.newReleasesHeading")}
              </h2>
              <p className="text-xl md:text-2xl text-blue-100 mb-8 max-w-3xl mx-auto leading-relaxed">
                {t("hero.newReleasesDesc")}
              </p>

              <div className="flex justify-center space-x-8 mb-12">
                <div className="text-center">
                  <div className="text-2xl md:text-3xl font-bold text-blue-300">
                    {t("home.thisWeek")}
                  </div>
                  <div className="text-sm text-blue-200">
                    {t("home.latestAdditions")}
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-2xl md:text-3xl font-bold text-blue-300">
                    {t("home.hot")}
                  </div>
                  <div className="text-sm text-blue-200">
                    {t("home.trendingNow")}
                  </div>
                </div>
              </div>

              <div className="flex justify-center">
                <Button
                  onClick={() => setActiveTab("discover")}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-full font-medium text-lg shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200"
                >
                  <BookOpen className="w-5 h-5 mr-2" />
                  {t("home.backToDiscover")}
                </Button>
              </div>
            </div>
          )}

          {activeTab === "bestsellers" && (
            <div className="text-center">
              <div className="flex justify-center mb-6">
                <div className="w-20 h-20 bg-blue-500/20 rounded-full flex items-center justify-center border border-blue-400/30">
                  <TrendingUp className="w-10 h-10 text-blue-300" />
                </div>
              </div>
              <h2 className="text-5xl md:text-6xl font-display font-bold mb-6 text-white">
                {t("hero.bestsellersHeading")}
              </h2>
              <p className="text-xl md:text-2xl text-blue-100 mb-8 max-w-3xl mx-auto leading-relaxed">
                {t("hero.bestsellersDesc")}
              </p>

              <div className="flex justify-center space-x-8 mb-12">
                <div className="text-center">
                  <div className="text-2xl md:text-3xl font-bold text-blue-300">
                    ⭐ 4.8+
                  </div>
                  <div className="text-sm text-blue-200">
                    {t("home.averageRating")}
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-2xl md:text-3xl font-bold text-blue-300">
                    {t("home.most")}
                  </div>
                  <div className="text-sm text-blue-200">
                    {t("home.popularPicks")}
                  </div>
                </div>
              </div>

              <div className="flex justify-center">
                <Button
                  onClick={() => setActiveTab("discover")}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-full font-medium text-lg shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200"
                >
                  <BookOpen className="w-5 h-5 mr-2" />
                  {t("home.backToDiscover")}
                </Button>
              </div>
            </div>
          )}

          {activeTab === "following" && (
            <div className="text-center">
              <div className="flex justify-center mb-6">
                <div className="w-20 h-20 bg-blue-500/20 rounded-full flex items-center justify-center border border-blue-400/30">
                  <Users className="w-10 h-10 text-blue-300" />
                </div>
              </div>
              <h2 className="text-5xl md:text-6xl font-display font-bold mb-6 text-white">
                {t("hero.followingHeading")}
              </h2>
              <p className="text-xl md:text-2xl text-blue-100 mb-8 max-w-3xl mx-auto leading-relaxed">
                {t("hero.followingDesc")}
              </p>

              <div className="flex justify-center space-x-8 mb-12">
                <div className="text-center">
                  <div className="text-2xl md:text-3xl font-bold text-blue-300">
                    {t("home.connect")}
                  </div>
                  <div className="text-sm text-blue-200">
                    {t("home.withFriends")}
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-2xl md:text-3xl font-bold text-blue-300">
                    {t("home.follow")}
                  </div>
                  <div className="text-sm text-blue-200">
                    {t("home.authors")}
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row justify-center gap-4">
                <Button
                  onClick={() => setActiveTab("discover")}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-full font-medium text-lg shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200"
                >
                  <BookOpen className="w-5 h-5 mr-2" />
                  {t("home.backToDiscover")}
                </Button>
                <Button
                  onClick={() => setLocation("/profile")}
                  variant="outline"
                  className="border-2 border-white text-white hover:bg-white hover:text-slate-900 px-8 py-4 rounded-full font-medium text-lg shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200"
                >
                  <Users className="w-5 h-5 mr-2" />
                  {t("home.findPeople")}
                </Button>
              </div>
            </div>
          )}

          {activeTab === "recommendations" && (
            <div className="text-center">
              <div className="flex justify-center mb-6">
                <div className="w-20 h-20 bg-blue-500/20 rounded-full flex items-center justify-center border border-blue-400/30">
                  <Sparkles className="w-10 h-10 text-blue-300" />
                </div>
              </div>
              <h2 className="text-5xl md:text-6xl font-display font-bold mb-6 text-white">
                {t("home.justForYou")}
              </h2>
              <p className="text-xl md:text-2xl text-blue-100 mb-8 max-w-3xl mx-auto leading-relaxed">
                {t("home.discoverNextFavorite")}
              </p>

              <div className="flex justify-center space-x-8 mb-12">
                <div className="text-center">
                  <div className="text-2xl md:text-3xl font-bold text-blue-300">
                    {t("home.aiPowered")}
                  </div>
                  <div className="text-sm text-blue-200">
                    {t("home.smartSuggestions")}
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-2xl md:text-3xl font-bold text-blue-300">
                    Personalized
                  </div>
                  <div className="text-sm text-blue-200">Just for You</div>
                </div>
              </div>

              <div className="flex justify-center">
                <Button
                  onClick={() => setActiveTab("discover")}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-full font-medium text-lg shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200"
                >
                  <BookOpen className="w-5 h-5 mr-2" />
                  {t("home.backToDiscover")}
                </Button>
              </div>
            </div>
          )}
        </div>
      </section>

      <main className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-8 sm:py-12">
        {/* Content based on active tab */}
        {activeTab === "discover" && (
          <>
            {/* Book Recommendations */}
            <section className="mb-12 sm:mb-16">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 sm:mb-8">
                <div className="mb-4 sm:mb-0">
                  <h3 className="text-2xl sm:text-3xl font-display font-semibold text-primary-700 mb-2">
                    {t("hero.recommendationsHeading")}
                  </h3>
                  <p className="text-sm sm:text-base text-primary-500">
                    {t("home.handpickedSelections")}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  className="text-blue-600 hover:text-blue-700 font-medium"
                >
                  {t("home.viewAll")} →
                </Button>
              </div>

              {booksLoading ? (
                <div className="text-center py-12">
                  <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-accent-500 mx-auto"></div>
                  <p className="mt-6 text-primary-600 text-lg">
                    {t("home.discoveringAmazingBooks")}
                  </p>
                </div>
              ) : books && books.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-4 lg:gap-6">
                  {books.slice(0, 6).map((book: any) => (
                    <div
                      key={book.id}
                      className="transform hover:scale-105 transition-transform duration-200"
                    >
                      <BookCard book={book} onQuickPreview={openPreview} />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 bg-gradient-to-br from-primary-50 to-primary-100 rounded-2xl border border-primary-200">
                  <BookOpen className="w-16 h-16 text-primary-400 mx-auto mb-4" />
                  <p className="text-primary-600 text-lg">
                    {t("home.noBooksAvailable")}
                  </p>
                </div>
              )}
            </section>

            {/* Trending Discussions */}
            <section className="mb-12">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
                <h3 className="text-2xl font-display font-semibold text-primary-700">
                  {t("sections.trendingDiscussions")}
                </h3>
                <Button
                  variant="ghost"
                  className="text-blue-600 hover:text-blue-700 font-medium"
                  onClick={() => setLocation("/discussions")}
                >
                  {t("discussion.joinDiscussion")}
                </Button>
              </div>

              {discussions && discussions.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                  {discussions.slice(0, 3).map((discussion: any) => (
                    <Card
                      key={discussion.id}
                      className="hover:shadow-md transition-shadow cursor-pointer"
                    >
                      <CardContent className="p-4 sm:p-6">
                        <div className="flex items-start space-x-3 mb-4">
                          <div className="w-10 h-12 sm:w-12 sm:h-16 bg-primary-200 rounded flex items-center justify-center">
                            <BookOpen className="w-5 h-5 sm:w-6 sm:h-6 text-primary-500" />
                          </div>
                          <div className="flex-1">
                            <h4 className="font-semibold text-sm sm:text-base text-primary-700 mb-1 line-clamp-2">
                              {discussion.title}
                            </h4>
                            <p className="text-xs sm:text-sm text-primary-500">
                              {t("home.discussion")}
                            </p>
                          </div>
                        </div>

                        <p className="text-sm sm:text-base text-primary-600 mb-4 line-clamp-3">
                          {discussion.content}
                        </p>

                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2 sm:space-x-4">
                            <span className="text-xs sm:text-sm text-primary-500 flex items-center">
                              <MessageCircle className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
                              {discussion.commentCount || 0}
                            </span>
                            <span className="text-xs sm:text-sm text-primary-500 flex items-center">
                              <Eye className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
                              {discussion.viewCount || 0}
                            </span>
                          </div>
                          <span className="text-xs sm:text-sm text-primary-400 hidden sm:block">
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
                  <MessageCircle className="w-12 h-12 text-primary-400 mx-auto mb-4" />
                  <p className="text-primary-600">{t("home.noDiscussions")}</p>
                </div>
              )}
            </section>
          </>
        )}

        {activeTab === "categories" && (
          <section className="mb-16">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 sm:mb-8 gap-4">
              <div>
                <h3 className="text-2xl sm:text-3xl font-display font-semibold text-primary-700 mb-2">
                  {t("home.browseByCategory")}
                </h3>
                <p className="text-sm sm:text-base text-primary-500">
                  {t("home.exploreDiverseCollection")}
                </p>
              </div>
              <Button
                variant="ghost"
                className="text-blue-600 hover:text-blue-700 font-medium"
              >
                {t("home.viewAll")} →
              </Button>
            </div>

            {categories && categories.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 sm:gap-6">
                {categories.map((category: any) => {
                  const IconComponent =
                    categoryIcons[
                      category.name as keyof typeof categoryIcons
                    ] || BookOpen;
                  return (
                    <Card
                      key={category.id}
                      className="text-center hover:shadow-xl transition-all duration-300 cursor-pointer group border-0 bg-gradient-to-br from-white to-primary-50 hover:from-blue-50 hover:to-blue-100 transform hover:scale-105"
                      onClick={() => {
                        console.log(
                          `Filtering books by category: ${category.name}`
                        );
                      }}
                    >
                      <CardContent className="p-4 sm:p-6 lg:p-8">
                        <div className="w-12 h-12 sm:w-16 sm:h-16 bg-gradient-to-br from-blue-100 to-blue-200 rounded-2xl flex items-center justify-center mb-3 sm:mb-4 mx-auto group-hover:from-blue-200 group-hover:to-blue-300 transition-all duration-300">
                          <IconComponent className="w-6 h-6 sm:w-8 sm:h-8 text-blue-600 group-hover:text-blue-700 transition-colors" />
                        </div>
                        <h4 className="font-semibold text-primary-700 mb-2 text-sm sm:text-base lg:text-lg">
                          {category.name}
                        </h4>
                        <p className="text-xs sm:text-sm text-primary-500">
                          {t("home.booksAvailableCount", {
                            count: category.bookCount,
                          })}
                        </p>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-12 bg-gradient-to-br from-primary-50 to-primary-100 rounded-2xl border border-primary-200">
                <Palette className="w-16 h-16 text-primary-400 mx-auto mb-4" />
                <p className="text-primary-600 text-lg">
                  {t("home.noCategoriesAvailable")}
                </p>
              </div>
            )}
          </section>
        )}

        {activeTab === "new-releases" && (
          <section className="mb-16">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 sm:mb-8 gap-4">
              <div>
                <h3 className="text-2xl sm:text-3xl font-display font-semibold text-primary-700 mb-2">
                  {t("home.freshNewReleases")}
                </h3>
                <p className="text-sm sm:text-base text-primary-500">
                  {t("home.latestBooksAdded")}
                </p>
              </div>
              <Button
                variant="ghost"
                className="text-blue-600 hover:text-blue-700 font-medium"
              >
                {t("home.viewAll")} →
              </Button>
            </div>

            {books && books.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-4 lg:gap-6">
                {books.slice(0, 8).map((book: any, index) => (
                  <div
                    key={book.id}
                    className="transform hover:scale-105 transition-transform duration-200"
                    style={{ animationDelay: `${index * 0.1}s` }}
                  >
                    <BookCard book={book} />
                    <Badge className="mt-2 bg-blue-100 text-blue-700 hover:bg-blue-200">
                      {t("home.new")}
                    </Badge>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl border border-blue-200">
                <Sparkles className="w-16 h-16 text-blue-400 mx-auto mb-4" />
                <p className="text-blue-600 text-lg">
                  {t("home.noNewReleasesAvailable")}
                </p>
              </div>
            )}
          </section>
        )}

        {activeTab === "bestsellers" && (
          <section className="mb-16">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 sm:mb-8 gap-4">
              <div>
                <h3 className="text-2xl sm:text-3xl font-display font-semibold text-primary-700 mb-2">
                  {t("home.popularBestsellers")}
                </h3>
                <p className="text-sm sm:text-base text-primary-500">
                  {t("home.mostLovedByCommunity")}
                </p>
              </div>
              <Button
                variant="ghost"
                className="text-blue-600 hover:text-blue-700 font-medium"
              >
                {t("home.viewAll")} →
              </Button>
            </div>

            {books && books.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-4 lg:gap-6">
                {books.slice(0, 8).map((book: any, index) => (
                  <div
                    key={book.id}
                    className="transform hover:scale-105 transition-transform duration-200 relative"
                    style={{ animationDelay: `${index * 0.1}s` }}
                  >
                    <BookCard book={book} />
                    {index < 3 && (
                      <Badge className="absolute -top-2 -right-2 bg-gradient-to-r from-yellow-400 to-yellow-500 text-yellow-900 shadow-lg">
                        #{index + 1} Bestseller
                      </Badge>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 bg-gradient-to-br from-yellow-50 to-orange-50 rounded-2xl border border-yellow-200">
                <TrendingUp className="w-16 h-16 text-yellow-400 mx-auto mb-4" />
                <p className="text-yellow-600 text-lg">
                  {t("home.noBestsellersAvailable")}
                </p>
              </div>
            )}
          </section>
        )}

        {activeTab === "following" && (
          <section className="mb-16">
            <div className="flex justify-between items-center mb-8">
              <div>
                <h3 className="text-3xl font-display font-semibold text-primary-700 mb-2">
                  {t("hero.followingHeading")}
                </h3>
                <p className="text-primary-500">{t("hero.followingDesc")}</p>
              </div>
              <Button
                variant="ghost"
                className="text-blue-600 hover:text-blue-700 font-medium"
                onClick={() => setLocation("/profile")}
              >
                {t("home.manageFollowing")} →
              </Button>
            </div>

            <div className="text-center py-16 bg-gradient-to-br from-primary-50 to-blue-50 rounded-3xl border border-primary-200">
              <div className="w-24 h-24 bg-gradient-to-br from-blue-100 to-blue-200 rounded-full flex items-center justify-center mb-6 mx-auto">
                <Users className="w-12 h-12 text-blue-600" />
              </div>
              <h4 className="text-xl font-semibold text-primary-700 mb-3">
                {t("home.connectWithFellowReaders")}
              </h4>
              <p className="text-primary-600 mb-8 max-w-md mx-auto">
                {t("home.followAuthorsAndReaders")}
              </p>
              <div className="flex flex-col sm:flex-row justify-center gap-4">
                <Button
                  className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-full shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200"
                  onClick={() => setLocation("/profile")}
                >
                  <Users className="w-5 h-5 mr-2" />
                  {t("home.findPeopleToFollow")}
                </Button>
                <Button
                  variant="outline"
                  className="border-blue-600 text-blue-700 hover:bg-blue-50 px-8 py-3 rounded-full"
                  onClick={() => setActiveTab("discover")}
                >
                  {t("home.browseBooksInstead")}
                </Button>
              </div>
            </div>
          </section>
        )}

        {activeTab === "recommendations" && (
          <section className="mb-16">
            <Recommendations />
          </section>
        )}
      </main>

      {/* Quick Preview Modal */}
      <BookQuickPreview
        bookId={previewBookId}
        isOpen={isPreviewOpen}
        onClose={closePreview}
      />
    </div>
  );
}
