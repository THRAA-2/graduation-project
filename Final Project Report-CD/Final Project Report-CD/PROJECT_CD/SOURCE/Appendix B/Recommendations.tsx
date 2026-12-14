import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  RefreshCw,
  Star,
  TrendingUp,
  Users,
  BookOpen,
  Brain,
} from "lucide-react";
import {
  useRecommendations,
  useTrendingBooks,
  useRefreshRecommendations,
  useTrackBehavior,
  Recommendation,
} from "@/hooks/useRecommendations";
import BookCard from "./BookCard";
import { useAuth } from "@/hooks/useAuth";
import { useTranslation } from "react-i18next";

// Component to display recommendation cards
function RecommendationCard({
  recommendation,
}: {
  recommendation: Recommendation;
}) {
  const trackBehavior = useTrackBehavior();

  const handleBookClick = () => {
    // Track that user clicked on this recommendation
    trackBehavior.mutate({
      bookId: recommendation.bookId,
      actionType: "click_recommendation",
    });
  };

  return (
    <div onClick={handleBookClick} className="cursor-pointer">
      <BookCard book={recommendation.book} />
      <div className="mt-2 px-2">
        <div className="flex items-center gap-2 mb-1">
          <Badge variant="secondary" className="text-xs">
            {recommendation.recommendationType}
          </Badge>
          <div className="flex items-center gap-1">
            <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
            <span className="text-xs text-muted-foreground">
              {recommendation.score.toFixed(1)}
            </span>
          </div>
        </div>
        <p className="text-xs text-muted-foreground line-clamp-2">
          {recommendation.reason}
        </p>
      </div>
    </div>
  );
}

export default function Recommendations() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("hybrid");
  const { t } = useTranslation();

  const { data: recommendations = [], isLoading: recommendationsLoading } =
    useRecommendations(activeTab);
  const { data: trendingBooks = [], isLoading: trendingLoading } =
    useTrendingBooks();
  const refreshRecommendations = useRefreshRecommendations();

  const handleRefresh = () => {
    refreshRecommendations.mutate(activeTab);
  };

  if (!user) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center">
            <BookOpen className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-lg font-semibold mb-2">
              Get Personalized Recommendations
            </h3>
            <p className="text-muted-foreground">
              Sign in to get book recommendations based on your reading
              preferences
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Recommendations for You</h2>
        <Button
          onClick={handleRefresh}
          variant="outline"
          size="sm"
          disabled={refreshRecommendations.isPending}
        >
          <RefreshCw
            className={`w-4 h-4 mr-2 ${
              refreshRecommendations.isPending ? "animate-spin" : ""
            }`}
          />
          Refresh
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="hybrid" className="flex items-center gap-2">
            <Brain className="w-4 h-4" />
            Smart Mix
          </TabsTrigger>
          <TabsTrigger value="content" className="flex items-center gap-2">
            <BookOpen className="w-4 h-4" />
            Similar Books
          </TabsTrigger>
          <TabsTrigger
            value="collaborative"
            className="flex items-center gap-2"
          >
            <Users className="w-4 h-4" />
            People Like You
          </TabsTrigger>
          <TabsTrigger value="trending" className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4" />
            Trending
          </TabsTrigger>
        </TabsList>

        <TabsContent value="hybrid" className="space-y-4">
          <div className="text-sm text-muted-foreground mb-4">
            {t("recommendations.aiDescription")}
          </div>
          {recommendationsLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="bg-gray-200 rounded-lg h-64 mb-2"></div>
                  <div className="bg-gray-200 rounded h-4 mb-2"></div>
                  <div className="bg-gray-200 rounded h-3"></div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {recommendations.map((recommendation: Recommendation) => (
                <RecommendationCard
                  key={recommendation.id}
                  recommendation={recommendation}
                />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="content" className="space-y-4">
          <div className="text-sm text-muted-foreground mb-4">
            {t("recommendations.contentBased")}
          </div>
          {recommendationsLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="bg-gray-200 rounded-lg h-64 mb-2"></div>
                  <div className="bg-gray-200 rounded h-4 mb-2"></div>
                  <div className="bg-gray-200 rounded h-3"></div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {recommendations.map((recommendation: Recommendation) => (
                <RecommendationCard
                  key={recommendation.id}
                  recommendation={recommendation}
                />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="collaborative" className="space-y-4">
          <div className="text-sm text-muted-foreground mb-4">
            {t("recommendations.collaborative")}
          </div>
          {recommendationsLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="bg-gray-200 rounded-lg h-64 mb-2"></div>
                  <div className="bg-gray-200 rounded h-4 mb-2"></div>
                  <div className="bg-gray-200 rounded h-3"></div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {recommendations.map((recommendation: Recommendation) => (
                <RecommendationCard
                  key={recommendation.id}
                  recommendation={recommendation}
                />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="trending" className="space-y-4">
          <div className="text-sm text-muted-foreground mb-4">
            {t("recommendations.trending")}
          </div>
          {trendingLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="bg-gray-200 rounded-lg h-64 mb-2"></div>
                  <div className="bg-gray-200 rounded h-4 mb-2"></div>
                  <div className="bg-gray-200 rounded h-3"></div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {trendingBooks.map((book: any) => (
                <BookCard key={book.id} book={book} />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
