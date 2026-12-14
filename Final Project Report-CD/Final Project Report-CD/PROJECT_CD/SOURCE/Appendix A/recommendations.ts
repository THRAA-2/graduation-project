import { storage } from "./storage";
import { Book, UserReadingBehavior, BookSimilarity, UserPreferences, Recommendation } from "@shared/schema";

// Recommendation service with multiple algorithms
export class RecommendationService {
  
  // Track user behavior for future recommendations
  async trackUserBehavior(userId: number, bookId: string, actionType: string, timeSpent?: number) {
    const interactionScore = this.calculateInteractionScore(actionType, timeSpent);
    
    await storage.createUserReadingBehavior({
      userId,
      bookId,
      actionType,
      timeSpent,
      interactionScore
    });
  }

  // Calculate weighted score based on user action
  private calculateInteractionScore(actionType: string, timeSpent?: number): string {
    const baseScores = {
      'view': 1.0,
      'preview': 2.0,
      'wishlist': 3.0,
      'cart': 4.0,
      'download': 5.0,
      'purchase': 10.0
    };
    
    let score = baseScores[actionType] || 1.0;
    
    // Add time bonus for views and previews
    if (timeSpent && (actionType === 'view' || actionType === 'preview')) {
      const timeBonus = Math.min(timeSpent / 60, 5); // Up to 5 points for time spent
      score += timeBonus;
    }
    
    return score.toFixed(2);
  }

  // Content-based recommendations (similar books by category/author)
  async getContentBasedRecommendations(userId: number, limit: number = 10): Promise<Book[]> {
    const userBehavior = await storage.getUserReadingBehavior(userId);
    
    if (!userBehavior || userBehavior.length === 0) {
      // For new users, recommend trending books
      return await this.getTrendingBooks(limit);
    }

    // Get user's preferred categories and authors
    const categoryCount = {};
    const authorCount = {};
    
    for (const behavior of userBehavior) {
      const book = await storage.getBook(behavior.bookId);
      if (book) {
        categoryCount[book.category] = (categoryCount[book.category] || 0) + parseFloat(behavior.interactionScore);
        authorCount[book.author] = (authorCount[book.author] || 0) + parseFloat(behavior.interactionScore);
      }
    }

    // Get top categories and authors
    const topCategories = Object.entries(categoryCount)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([category]) => category);

    const topAuthors = Object.entries(authorCount)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([author]) => author);

    // Get books from preferred categories/authors that user hasn't interacted with
    const interactedBookIds = userBehavior.map(b => b.bookId);
    const recommendations = [];

    for (const category of topCategories) {
      const books = await storage.getBooksByCategory(category, 5);
      const filteredBooks = books.filter(book => !interactedBookIds.includes(book.id));
      recommendations.push(...filteredBooks);
    }

    return recommendations.slice(0, limit);
  }

  // Collaborative filtering recommendations (users with similar tastes)
  async getCollaborativeRecommendations(userId: number, limit: number = 10): Promise<Book[]> {
    const userBehavior = await storage.getUserReadingBehavior(userId);
    
    if (!userBehavior || userBehavior.length === 0) {
      return await this.getTrendingBooks(limit);
    }

    // Find users with similar reading patterns
    const similarUsers = await this.findSimilarUsers(userId);
    const recommendations = [];
    const interactedBookIds = userBehavior.map(b => b.bookId);

    for (const similarUser of similarUsers.slice(0, 5)) {
      const theirBehavior = await storage.getUserReadingBehavior(similarUser.userId);
      
      for (const behavior of theirBehavior) {
        if (!interactedBookIds.includes(behavior.bookId) && 
            parseFloat(behavior.interactionScore) >= 3.0) {
          
          const book = await storage.getBook(behavior.bookId);
          if (book && !recommendations.find(r => r.id === book.id)) {
            recommendations.push(book);
          }
        }
      }
    }

    return recommendations.slice(0, limit);
  }

  // Find users with similar reading behavior
  private async findSimilarUsers(userId: number): Promise<Array<{userId: number, similarity: number}>> {
    const userBehavior = await storage.getUserReadingBehavior(userId);
    const userBooks = new Set(userBehavior.map(b => b.bookId));
    
    const allUsers = await storage.getAllUsersWithBehavior();
    const similarities = [];

    for (const otherUser of allUsers) {
      if (otherUser.id === userId) continue;
      
      const otherBehavior = await storage.getUserReadingBehavior(otherUser.id);
      const otherBooks = new Set(otherBehavior.map(b => b.bookId));
      
      // Calculate Jaccard similarity
      const intersection = new Set([...userBooks].filter(x => otherBooks.has(x)));
      const union = new Set([...userBooks, ...otherBooks]);
      const similarity = intersection.size / union.size;
      
      if (similarity > 0.1) { // Only consider users with some similarity
        similarities.push({ userId: otherUser.id, similarity });
      }
    }

    return similarities.sort((a, b) => b.similarity - a.similarity);
  }

  // Trending books based on recent activity
  async getTrendingBooks(limit: number = 10): Promise<Book[]> {
    // Get books with highest activity in last 7 days
    const recentBehavior = await storage.getRecentUserBehavior(7);
    const bookScores = {};

    for (const behavior of recentBehavior) {
      bookScores[behavior.bookId] = (bookScores[behavior.bookId] || 0) + parseFloat(behavior.interactionScore);
    }

    const trendingBookIds = Object.entries(bookScores)
      .sort((a, b) => b[1] - a[1])
      .slice(0, limit)
      .map(([bookId]) => bookId);

    const books = [];
    for (const bookId of trendingBookIds) {
      const book = await storage.getBook(bookId);
      if (book) books.push(book);
    }

    return books;
  }

  // Hybrid recommendation combining multiple approaches
  async getHybridRecommendations(userId: number, limit: number = 10): Promise<Book[]> {
    const [contentBased, collaborative, trending] = await Promise.all([
      this.getContentBasedRecommendations(userId, Math.ceil(limit * 0.4)),
      this.getCollaborativeRecommendations(userId, Math.ceil(limit * 0.4)),
      this.getTrendingBooks(Math.ceil(limit * 0.2))
    ]);

    // Combine and deduplicate
    const allRecommendations = [...contentBased, ...collaborative, ...trending];
    const uniqueRecommendations = [];
    const seenIds = new Set();

    for (const book of allRecommendations) {
      if (!seenIds.has(book.id)) {
        seenIds.add(book.id);
        uniqueRecommendations.push(book);
      }
    }

    return uniqueRecommendations.slice(0, limit);
  }

  // Generate and cache recommendations for a user
  async generateRecommendations(userId: number, type: string = 'hybrid'): Promise<void> {
    let books: Book[] = [];
    
    switch (type) {
      case 'content_based':
        books = await this.getContentBasedRecommendations(userId, 20);
        break;
      case 'collaborative':
        books = await this.getCollaborativeRecommendations(userId, 20);
        break;
      case 'trending':
        books = await this.getTrendingBooks(20);
        break;
      default:
        books = await this.getHybridRecommendations(userId, 20);
    }

    // Clear old recommendations
    await storage.clearUserRecommendations(userId);

    // Save new recommendations
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 24); // Expire in 24 hours

    for (let i = 0; i < books.length; i++) {
      const book = books[i];
      const score = (1 - (i / books.length)).toFixed(4); // Higher score for earlier recommendations
      
      await storage.createRecommendation({
        userId,
        bookId: book.id,
        recommendationType: type,
        score,
        reason: this.generateRecommendationReason(type, book),
        expiresAt
      });
    }
  }

  // Generate human-readable reason for recommendation
  private generateRecommendationReason(type: string, book: Book): string {
    switch (type) {
      case 'content_based':
        return `Based on your interest in ${book.category} books and ${book.author}'s writing style`;
      case 'collaborative':
        return `Users with similar reading preferences also enjoyed this book`;
      case 'trending':
        return `This book is trending among readers with similar interests`;
      default:
        return `Recommended based on your reading history and preferences`;
    }
  }

  // Get cached recommendations for a user
  async getUserRecommendations(userId: number, type?: string): Promise<Recommendation[]> {
    return await storage.getUserRecommendations(userId, type);
  }

  // Calculate book similarity for collaborative filtering
  async calculateBookSimilarity(bookId1: string, bookId2: string): Promise<number> {
    const book1Behavior = await storage.getBookReadingBehavior(bookId1);
    const book2Behavior = await storage.getBookReadingBehavior(bookId2);
    
    if (!book1Behavior.length || !book2Behavior.length) return 0;

    const users1 = new Set(book1Behavior.map(b => b.userId));
    const users2 = new Set(book2Behavior.map(b => b.userId));
    
    const intersection = new Set([...users1].filter(x => users2.has(x)));
    const union = new Set([...users1, ...users2]);
    
    return intersection.size / union.size; // Jaccard similarity
  }

  // Update user preferences based on behavior
  async updateUserPreferences(userId: number): Promise<void> {
    const behavior = await storage.getUserReadingBehavior(userId);
    
    if (!behavior || behavior.length === 0) return;

    const categoryScores = {};
    const authorScores = {};
    const formatScores = {};

    for (const b of behavior) {
      const book = await storage.getBook(b.bookId);
      if (!book) continue;

      const score = parseFloat(b.interactionScore);
      categoryScores[book.category] = (categoryScores[book.category] || 0) + score;
      authorScores[book.author] = (authorScores[book.author] || 0) + score;
      formatScores[book.format] = (formatScores[book.format] || 0) + score;
    }

    // Get top preferences
    const topCategories = Object.entries(categoryScores)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([category]) => category);

    const topAuthors = Object.entries(authorScores)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([author]) => author);

    const topFormats = Object.entries(formatScores)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([format]) => format);

    // Update or create user preferences
    await storage.upsertUserPreferences({
      userId,
      preferredCategories: topCategories,
      preferredAuthors: topAuthors,
      preferredFormats: topFormats
    });
  }
}

export const recommendationService = new RecommendationService();