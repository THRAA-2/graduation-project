// Import all the database stuff we need
// NOTE: This import list is pretty long but I need all these types for the app to work
import {
  users,
  books,
  discussions,
  comments,
  wishlist,
  cartItems,
  follows,
  reviews,
  orders,
  orderItems,
  downloads,
  categories,
  userReadingBehavior,
  bookSimilarity,
  userPreferences,
  recommendations,
  type User,
  type InsertUser,
  type Book,
  type InsertBook,
  type Discussion,
  type InsertDiscussion,
  type Comment,
  type InsertComment,
  type WishlistItem,
  type InsertWishlistItem,
  type CartItem,
  type InsertCartItem,
  type Follow,
  type InsertFollow,
  type Review,
  type InsertReview,
  type Order,
  type InsertOrder,
  type OrderItem,
  type InsertOrderItem,
  type Download,
  type InsertDownload,
  type Category,
  type InsertCategory,
  type UserReadingBehavior,
  type InsertUserReadingBehavior,
  type BookSimilarity,
  type InsertBookSimilarity,
  type UserPreferences,
  type InsertUserPreferences,
  type Recommendation,
  type InsertRecommendation,
  type AuthorStats,
  type AuthorActivity,
} from "@shared/schema";
import { db } from "./db"; // My database connection
// Drizzle ORM query helpers - took me a while to figure these out!
import { eq, desc, asc, and, sql, ilike, or, inArray } from "drizzle-orm";

export interface IStorage {
  // User operations (mandatory for email/password auth)
  getUser(id: number): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Book operations
  getBooks(limit?: number, offset?: number): Promise<Book[]>;
  getBook(id: string): Promise<Book | undefined>;
  createBook(book: InsertBook): Promise<Book>;
  updateBook(id: string, book: Partial<InsertBook>): Promise<Book>;
  deleteBook(id: string): Promise<void>;
  searchBooks(query: string, limit?: number, offset?: number): Promise<Book[]>;
  searchDiscussions(
    query: string,
    limit?: number,
    offset?: number
  ): Promise<Discussion[]>;
  searchAuthors(
    query: string,
    limit?: number,
    offset?: number
  ): Promise<User[]>;
  getBooksByCategory(
    category: string,
    limit?: number,
    offset?: number
  ): Promise<Book[]>;

  // Category operations
  getCategories(): Promise<Category[]>;
  createCategory(category: InsertCategory): Promise<Category>;

  // Discussion operations
  getDiscussions(limit?: number, offset?: number): Promise<Discussion[]>;
  getDiscussion(id: string): Promise<Discussion | undefined>;
  createDiscussion(discussion: InsertDiscussion): Promise<Discussion>;
  getDiscussionsByBook(bookId: string): Promise<Discussion[]>;
  incrementDiscussionViewCount(discussionId: string): Promise<void>;

  // Comment operations
  getCommentsByDiscussion(discussionId: string): Promise<Comment[]>;
  createComment(comment: InsertComment): Promise<Comment>;

  // Wishlist operations
  getWishlist(userId: string): Promise<WishlistItem[]>;
  addToWishlist(item: InsertWishlistItem): Promise<WishlistItem>;
  removeFromWishlist(userId: string, bookId: string): Promise<void>;

  // Cart operations
  getCartItems(userId: string): Promise<CartItem[]>;
  addToCart(item: InsertCartItem): Promise<CartItem>;
  updateCartItem(id: string, item: Partial<InsertCartItem>): Promise<CartItem>;
  removeFromCart(id: string): Promise<void>;
  clearCart(userId: string): Promise<void>;

  // Follow operations
  getFollowing(userId: string): Promise<User[]>;
  getFollowers(userId: string): Promise<User[]>;
  followUser(follow: InsertFollow): Promise<Follow>;
  unfollowUser(followerId: string, followingId: string): Promise<void>;

  // Review operations
  getBookReviews(bookId: string): Promise<Review[]>;
  createReview(review: InsertReview): Promise<Review>;

  // Order operations
  createOrder(order: InsertOrder): Promise<Order>;
  getOrders(userId: string): Promise<Order[]>;
  getOrder(id: string): Promise<Order | undefined>;
  addOrderItem(item: InsertOrderItem): Promise<OrderItem>;

  // Download operations
  createDownload(download: InsertDownload): Promise<Download>;
  getUserDownloads(userId: string): Promise<Download[]>;
  getBookDownload(
    userId: string,
    bookId: string,
    downloadType: string
  ): Promise<Download | undefined>;
  incrementDownloadCount(downloadId: string): Promise<void>;

  // Recommendation operations
  createUserReadingBehavior(
    behavior: InsertUserReadingBehavior
  ): Promise<UserReadingBehavior>;
  getUserReadingBehavior(userId: number): Promise<UserReadingBehavior[]>;
  getBookReadingBehavior(bookId: string): Promise<UserReadingBehavior[]>;
  getRecentUserBehavior(days: number): Promise<UserReadingBehavior[]>;
  getAllUsersWithBehavior(): Promise<User[]>;

  createRecommendation(
    recommendation: InsertRecommendation
  ): Promise<Recommendation>;
  getUserRecommendations(
    userId: number,
    type?: string
  ): Promise<Recommendation[]>;
  clearUserRecommendations(userId: number): Promise<void>;

  upsertUserPreferences(
    preferences: InsertUserPreferences
  ): Promise<UserPreferences>;
  getUserPreferences(userId: number): Promise<UserPreferences | undefined>;

  createBookSimilarity(
    similarity: InsertBookSimilarity
  ): Promise<BookSimilarity>;
  getBookSimilarity(
    bookId1: string,
    bookId2: string
  ): Promise<BookSimilarity | undefined>;

  // Author-specific methods
  getAuthorStats(authorId: number): Promise<AuthorStats>;
  getBooksByAuthor(authorId: number): Promise<Book[]>;
  getAuthorActivity(authorId: number): Promise<AuthorActivity[]>;

  // Profile and settings methods
  getUserById(userId: string): Promise<User | undefined>;
  updateUser(userId: string, userData: Partial<InsertUser>): Promise<User>;
  getUserSettings(userId: string): Promise<any>;
  updateUserSettings(userId: string, settings: any): Promise<any>;
}

// This class handles all database operations
// I'm using PostgreSQL with Drizzle ORM (learned this from a tutorial)
export class DatabaseStorage implements IStorage {
  // Get a user by their ID number
  // TODO: Maybe add some caching here later for better performance?
  async getUser(id: number): Promise<User | undefined> {
    console.log("Looking up user with ID:", id); // Debug: always good to see what's happening
    const [user] = await db.select().from(users).where(eq(users.id, id));
    if (user) {
      console.log("Found user:", user.email);
    } else {
      console.log("No user found with that ID");
    }
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async createUser(userData: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(userData).returning();
    return user;
  }

  // Book operations
  async getBooks(limit = 20, offset = 0): Promise<Book[]> {
    return await db
      .select()
      .from(books)
      .limit(limit)
      .offset(offset)
      .orderBy(desc(books.createdAt));
  }

  async getBook(id: string): Promise<Book | undefined> {
    const [book] = await db.select().from(books).where(eq(books.id, id));
    return book;
  }

  async createBook(book: InsertBook): Promise<Book> {
    const [newBook] = await db.insert(books).values(book).returning();
    return newBook;
  }

  async updateBook(id: string, book: Partial<InsertBook>): Promise<Book> {
    const [updatedBook] = await db
      .update(books)
      .set({ ...book, updatedAt: new Date() })
      .where(eq(books.id, id))
      .returning();
    return updatedBook;
  }

  async deleteBook(id: string): Promise<void> {
    await db.delete(books).where(eq(books.id, id));
  }

  async searchBooks(query: string, limit = 20, offset = 0): Promise<Book[]> {
    return await db
      .select()
      .from(books)
      .where(
        or(
          ilike(books.title, `%${query}%`),
          ilike(books.author, `%${query}%`),
          ilike(books.category, `%${query}%`),
          ilike(books.summary, `%${query}%`),
          ilike(books.isbn, `%${query}%`)
        )
      )
      .limit(limit)
      .offset(offset)
      .orderBy(desc(books.createdAt));
  }

  // Search discussions by title and content
  async searchDiscussions(
    query: string,
    limit = 20,
    offset = 0
  ): Promise<Discussion[]> {
    return await db
      .select()
      .from(discussions)
      .where(
        or(
          ilike(discussions.title, `%${query}%`),
          ilike(discussions.content, `%${query}%`)
        )
      )
      .limit(limit)
      .offset(offset)
      .orderBy(desc(discussions.createdAt));
  }

  // Search authors (users who are authors)
  async searchAuthors(query: string, limit = 20, offset = 0): Promise<User[]> {
    return await db
      .select()
      .from(users)
      .where(
        and(
          eq(users.isAuthor, true),
          or(
            ilike(users.firstName, `%${query}%`),
            ilike(users.lastName, `%${query}%`),
            ilike(users.email, `%${query}%`)
          )
        )
      )
      .limit(limit)
      .offset(offset);
  }

  async getBooksByCategory(
    category: string,
    limit = 20,
    offset = 0
  ): Promise<Book[]> {
    return await db
      .select()
      .from(books)
      .where(eq(books.category, category))
      .limit(limit)
      .offset(offset)
      .orderBy(desc(books.createdAt));
  }

  // Category operations
  async getCategories(): Promise<Category[]> {
    return await db.select().from(categories).orderBy(asc(categories.name));
  }

  async createCategory(category: InsertCategory): Promise<Category> {
    const [newCategory] = await db
      .insert(categories)
      .values(category)
      .returning();
    return newCategory;
  }

  // Discussion operations
  async getDiscussions(limit = 20, offset = 0): Promise<Discussion[]> {
    return await db
      .select()
      .from(discussions)
      .limit(limit)
      .offset(offset)
      .orderBy(desc(discussions.createdAt));
  }

  async getDiscussion(id: string): Promise<Discussion | undefined> {
    const [discussion] = await db
      .select()
      .from(discussions)
      .where(eq(discussions.id, id));
    return discussion;
  }

  async createDiscussion(discussion: InsertDiscussion): Promise<Discussion> {
    const [newDiscussion] = await db
      .insert(discussions)
      .values(discussion)
      .returning();
    return newDiscussion;
  }

  async getDiscussionsByBook(bookId: string): Promise<Discussion[]> {
    return await db
      .select()
      .from(discussions)
      .where(eq(discussions.bookId, bookId))
      .orderBy(desc(discussions.createdAt));
  }

  async incrementDiscussionViewCount(discussionId: string): Promise<void> {
    await db
      .update(discussions)
      .set({ viewCount: sql`${discussions.viewCount} + 1` })
      .where(eq(discussions.id, discussionId));
  }

  // Comment operations
  async getCommentsByDiscussion(discussionId: string): Promise<Comment[]> {
    return await db
      .select()
      .from(comments)
      .where(eq(comments.discussionId, discussionId))
      .orderBy(asc(comments.createdAt));
  }

  async createComment(comment: InsertComment): Promise<Comment> {
    const [newComment] = await db.insert(comments).values(comment).returning();

    // Update comment count
    await db
      .update(discussions)
      .set({ commentCount: sql`${discussions.commentCount} + 1` })
      .where(eq(discussions.id, comment.discussionId));

    return newComment;
  }

  // Wishlist operations - handle user's saved books
  async getWishlist(userId: string): Promise<WishlistItem[]> {
    const userIdInt = parseInt(userId); // Convert to number for database
    return await db
      .select()
      .from(wishlist)
      .where(eq(wishlist.userId, userIdInt))
      .orderBy(desc(wishlist.createdAt));
  }

  async addToWishlist(item: InsertWishlistItem): Promise<WishlistItem> {
    // Add book to user's wishlist
    const [newItem] = await db.insert(wishlist).values(item).returning();
    return newItem;
  }

  async removeFromWishlist(userId: string, bookId: string): Promise<void> {
    const userIdInt = parseInt(userId); // Convert to number
    // Remove book from wishlist
    await db
      .delete(wishlist)
      .where(and(eq(wishlist.userId, userIdInt), eq(wishlist.bookId, bookId)));
  }

  // Cart operations - shopping cart functionality
  async getCartItems(userId: string): Promise<CartItem[]> {
    const userIdInt = parseInt(userId); // Convert string to number
    return await db
      .select()
      .from(cartItems)
      .where(eq(cartItems.userId, userIdInt))
      .orderBy(desc(cartItems.createdAt));
  }

  async addToCart(item: InsertCartItem): Promise<CartItem> {
    // Add item to shopping cart
    const [newItem] = await db.insert(cartItems).values(item).returning();
    return newItem;
  }

  async updateCartItem(
    id: string,
    item: Partial<InsertCartItem>
  ): Promise<CartItem> {
    // Update existing cart item (like quantity)
    const [updatedItem] = await db
      .update(cartItems)
      .set(item)
      .where(eq(cartItems.id, id))
      .returning();
    return updatedItem;
  }

  async removeFromCart(id: string): Promise<void> {
    // Remove single item from cart
    await db.delete(cartItems).where(eq(cartItems.id, id));
  }

  async clearCart(userId: string): Promise<void> {
    const userIdInt = parseInt(userId); // Convert to number
    // Remove all items from user's cart
    await db.delete(cartItems).where(eq(cartItems.userId, userIdInt));
  }

  // Follow operations - get people that this user follows
  async getFollowing(userId: string): Promise<User[]> {
    const userIdInt = parseInt(userId); // Convert string to number
    const result = await db
      .select({ user: users })
      .from(follows)
      .innerJoin(users, eq(follows.followingId, users.id))
      .where(eq(follows.followerId, userIdInt));

    return result.map((r) => r.user);
  }

  // Get people who follow this user
  async getFollowers(userId: string): Promise<User[]> {
    const userIdInt = parseInt(userId); // Convert string to number
    const result = await db
      .select({ user: users })
      .from(follows)
      .innerJoin(users, eq(follows.followerId, users.id))
      .where(eq(follows.followingId, userIdInt));

    return result.map((r) => r.user);
  }

  async followUser(follow: InsertFollow): Promise<Follow> {
    // Insert new follow relationship
    const [newFollow] = await db.insert(follows).values(follow).returning();
    return newFollow;
  }

  async unfollowUser(followerId: string, followingId: string): Promise<void> {
    // Convert string IDs to numbers
    const followerIdInt = parseInt(followerId);
    const followingIdInt = parseInt(followingId);

    // Delete the follow relationship
    await db
      .delete(follows)
      .where(
        and(
          eq(follows.followerId, followerIdInt),
          eq(follows.followingId, followingIdInt)
        )
      );
  }

  // Review operations
  async getBookReviews(bookId: string): Promise<Review[]> {
    return await db
      .select()
      .from(reviews)
      .where(eq(reviews.bookId, bookId))
      .orderBy(desc(reviews.createdAt));
  }

  async createReview(review: InsertReview): Promise<Review> {
    const [newReview] = await db.insert(reviews).values(review).returning();

    // Update book rating and review count
    const bookReviews = await this.getBookReviews(review.bookId);
    const avgRating =
      bookReviews.reduce((sum, r) => sum + r.rating, 0) / bookReviews.length;

    await db
      .update(books)
      .set({
        rating: avgRating.toFixed(2),
        reviewCount: bookReviews.length,
      })
      .where(eq(books.id, review.bookId));

    return newReview;
  }

  // Order operations - handle purchase orders
  async createOrder(order: InsertOrder): Promise<Order> {
    // Create new order in database
    const [newOrder] = await db.insert(orders).values(order).returning();
    return newOrder;
  }

  async getOrders(userId: string): Promise<Order[]> {
    const userIdInt = parseInt(userId); // Convert to number
    // Get all orders for this user
    return await db
      .select()
      .from(orders)
      .where(eq(orders.userId, userIdInt))
      .orderBy(desc(orders.createdAt));
  }

  async getOrder(id: string): Promise<Order | undefined> {
    const [order] = await db.select().from(orders).where(eq(orders.id, id));
    return order;
  }

  async addOrderItem(item: InsertOrderItem): Promise<OrderItem> {
    const [newItem] = await db.insert(orderItems).values(item).returning();
    return newItem;
  }

  // Download operations - track electronic book downloads
  async createDownload(download: InsertDownload): Promise<Download> {
    // Record a new download in database
    const [newDownload] = await db
      .insert(downloads)
      .values(download)
      .returning();
    return newDownload;
  }

  async getUserDownloads(userId: string): Promise<Download[]> {
    const userIdInt = parseInt(userId); // Convert to number
    // Get all downloads for this user
    return await db
      .select()
      .from(downloads)
      .where(eq(downloads.userId, userIdInt));
  }

  async getBookDownload(
    userId: string,
    bookId: string,
    downloadType: string
  ): Promise<Download | undefined> {
    const userIdInt = parseInt(userId); // Convert to number
    // Check if user already downloaded this book
    const [download] = await db
      .select()
      .from(downloads)
      .where(
        and(
          eq(downloads.userId, userIdInt),
          eq(downloads.bookId, bookId),
          sql`${downloads.downloadType} = ${downloadType}`
        )
      );
    return download;
  }

  async incrementDownloadCount(downloadId: string): Promise<void> {
    await db
      .update(downloads)
      .set({
        downloadCount: sql`download_count + 1`,
        lastDownloadedAt: new Date(),
      })
      .where(eq(downloads.id, downloadId));
  }

  // Recommendation operations - advanced algorithms for book suggestions
  async createUserReadingBehavior(
    behavior: InsertUserReadingBehavior
  ): Promise<UserReadingBehavior> {
    const [newBehavior] = await db
      .insert(userReadingBehavior)
      .values(behavior)
      .returning();
    return newBehavior;
  }

  async getUserReadingBehavior(userId: number): Promise<UserReadingBehavior[]> {
    return await db
      .select()
      .from(userReadingBehavior)
      .where(eq(userReadingBehavior.userId, userId))
      .orderBy(desc(userReadingBehavior.createdAt));
  }

  async getBookReadingBehavior(bookId: string): Promise<UserReadingBehavior[]> {
    return await db
      .select()
      .from(userReadingBehavior)
      .where(eq(userReadingBehavior.bookId, bookId))
      .orderBy(desc(userReadingBehavior.createdAt));
  }

  async getRecentUserBehavior(days: number): Promise<UserReadingBehavior[]> {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);

    return await db
      .select()
      .from(userReadingBehavior)
      .where(sql`created_at >= ${cutoffDate}`)
      .orderBy(desc(userReadingBehavior.createdAt));
  }

  async getAllUsersWithBehavior(): Promise<User[]> {
    return await db
      .select()
      .from(users)
      .where(
        sql`EXISTS (SELECT 1 FROM user_reading_behavior WHERE user_id = users.id)`
      );
  }

  async createRecommendation(
    recommendation: InsertRecommendation
  ): Promise<Recommendation> {
    const [newRecommendation] = await db
      .insert(recommendations)
      .values(recommendation)
      .returning();
    return newRecommendation;
  }

  // Get book recommendations for a user
  // This function was tricky to get right with the database queries
  async getUserRecommendations(
    userId: number,
    type?: string
  ): Promise<Recommendation[]> {
    console.log("Getting recommendations for user:", userId, "type:", type); // Debug

    // Start building the basic query and add filters based on what we need
    let query = db.select().from(recommendations);

    if (type) {
      // Filter by both user and recommendation type
      query = query.where(
        and(
          eq(recommendations.userId, userId),
          sql`${recommendations.recommendationType} = ${type}`
        )
      );
    } else {
      // Just filter by user
      query = query.where(eq(recommendations.userId, userId));
    }

    // Get results ordered by score (best recommendations first)
    const results = await query.orderBy(desc(recommendations.score)).limit(20); // Only return top 20

    console.log("Found", results.length, "recommendations"); // Debug
    return results;
  }

  async clearUserRecommendations(userId: number): Promise<void> {
    await db.delete(recommendations).where(eq(recommendations.userId, userId));
  }

  async upsertUserPreferences(
    preferences: InsertUserPreferences
  ): Promise<UserPreferences> {
    const [existingPrefs] = await db
      .select()
      .from(userPreferences)
      .where(eq(userPreferences.userId, preferences.userId));

    if (existingPrefs) {
      // Update existing preferences
      const [updated] = await db
        .update(userPreferences)
        .set({ ...preferences, updatedAt: new Date() })
        .where(eq(userPreferences.userId, preferences.userId))
        .returning();
      return updated;
    } else {
      // Create new preferences
      const [newPrefs] = await db
        .insert(userPreferences)
        .values(preferences)
        .returning();
      return newPrefs;
    }
  }

  async getUserPreferences(
    userId: number
  ): Promise<UserPreferences | undefined> {
    const [prefs] = await db
      .select()
      .from(userPreferences)
      .where(eq(userPreferences.userId, userId));
    return prefs;
  }

  async createBookSimilarity(
    similarity: InsertBookSimilarity
  ): Promise<BookSimilarity> {
    const [newSimilarity] = await db
      .insert(bookSimilarity)
      .values(similarity)
      .returning();
    return newSimilarity;
  }

  async getBookSimilarity(
    bookId1: string,
    bookId2: string
  ): Promise<BookSimilarity | undefined> {
    const [similarity] = await db
      .select()
      .from(bookSimilarity)
      .where(
        or(
          and(
            eq(bookSimilarity.bookId1, bookId1),
            eq(bookSimilarity.bookId2, bookId2)
          ),
          and(
            eq(bookSimilarity.bookId1, bookId2),
            eq(bookSimilarity.bookId2, bookId1)
          )
        )
      );
    return similarity;
  }

  // This function gets all the important statistics for an author
  // Like how many books they published, how many people bought them, etc.
  // NOTE: This was really hard to figure out - had to learn SQL joins!
  async getAuthorStats(authorId: number): Promise<AuthorStats> {
    console.log("Getting stats for author:", authorId); // Debug: see which author we're checking

    // I tried doing this all in one query first but it got too complicated
    // So I'm doing separate queries instead - easier to debug

    // Step 1: Count how many books this author has published
    // We only count books that are available (not drafts)
    const publishedBooksCount = await db
      .select({ count: sql<number>`count(*)` })
      .from(books)
      .where(and(eq(books.authorId, authorId), eq(books.isAvailable, true)));

    console.log("Published books found:", publishedBooksCount[0]?.count); // Debug: see the count

    // Step 2: Calculate total sales (how many books were sold)
    // We need to join multiple tables to get this info
    const totalSalesResult = await db
      .select({
        totalSales: sql<number>`coalesce(sum(${orderItems.quantity}), 0)`,
      })
      .from(orderItems) // Start with order items table
      .innerJoin(orders, eq(orderItems.orderId, orders.id)) // Connect to orders
      .innerJoin(books, eq(orderItems.bookId, books.id)) // Connect to books
      .where(eq(books.authorId, authorId)); // Only for this author

    // Step 3: Count unique readers (how many different people bought books)
    const readersResult = await db
      .select({ readers: sql<number>`count(distinct ${orders.userId})` })
      .from(orders)
      .innerJoin(orderItems, eq(orders.id, orderItems.orderId))
      .innerJoin(books, eq(orderItems.bookId, books.id))
      .where(eq(books.authorId, authorId));

    // Step 4: Calculate average rating of all author's books
    const avgRatingResult = await db
      .select({
        avgRating: sql<number>`coalesce(avg(cast(${books.rating} as decimal)), 0)`,
      })
      .from(books)
      .where(eq(books.authorId, authorId));

    // Put all the stats together and return them
    const stats = {
      publishedBooks: publishedBooksCount[0]?.count || 0,
      totalSales: totalSalesResult[0]?.totalSales || 0,
      readers: readersResult[0]?.readers || 0,
      averageRating: Number(avgRatingResult[0]?.avgRating || 0),
    };

    console.log("Final stats:", stats); // Debug: see what we're returning
    return stats;
  }

  // Check if a user has purchased a specific book
  // This is super important for security - we don't want people downloading books they didn't buy!
  async hasUserPurchasedBook(userId: string, bookId: string): Promise<boolean> {
    console.log("Checking if user", userId, "purchased book", bookId);

    const userIdInt = parseInt(userId); // Convert to number for DB query

    // Look in the order_items table to see if this user bought this book
    // We need to check both orders and order_items tables
    const purchaseRecord = await db
      .select({ orderId: orderItems.orderId })
      .from(orderItems)
      .innerJoin(orders, eq(orderItems.orderId, orders.id)) // Connect to orders table
      .where(
        and(
          eq(orders.userId, userIdInt), // User must match
          eq(orderItems.bookId, bookId), // Book must match
          eq(orderItems.purchaseType, "buy"), // Must be a purchase, not just borrowing
          eq(orders.status, "completed") // Order must be completed
        )
      )
      .limit(1); // We only need to know if at least one exists

    const hasPurchased = purchaseRecord.length > 0;
    console.log("Purchase check result:", hasPurchased);
    return hasPurchased;
  }

  // Simple function to get all books written by a specific author
  async getBooksByAuthor(authorId: number): Promise<Book[]> {
    console.log("Looking for books by author ID:", authorId);

    // Get all books where the authorId matches
    // Order them by newest first (desc = descending order)
    const authorBooks = await db
      .select()
      .from(books)
      .where(eq(books.authorId, authorId))
      .orderBy(desc(books.createdAt));

    console.log("Found", authorBooks.length, "books for this author");
    return authorBooks;
  }

  // This function shows recent activities for an author (like "what happened recently")
  async getAuthorActivity(authorId: number): Promise<AuthorActivity[]> {
    console.log("Getting recent activity for author:", authorId);

    // First check if the user exists
    const user = await this.getUser(authorId);
    if (!user) {
      console.log("User not found, returning empty activities");
      return [];
    }

    // This will store all the activities we find
    const activities: AuthorActivity[] = [];

    // Step 1: Find recently published books by this author
    console.log("Looking for recent books...");
    const recentBooks = await db
      .select()
      .from(books)
      .where(eq(books.authorId, authorId))
      .orderBy(desc(books.createdAt)) // Newest first
      .limit(5); // Only get 5 most recent

    // Add each book to the activities list
    for (let i = 0; i < recentBooks.length; i++) {
      const book = recentBooks[i];
      activities.push({
        id: `book-${book.id}`, // Unique ID for this activity
        type: "book_published",
        description: `Published "${book.title}"`, // What happened
        timestamp: book.createdAt || new Date(), // When it happened
        bookTitle: book.title,
      });
    }

    // Step 2: Find recent reviews on this author's books
    console.log("Looking for recent reviews...");
    const recentReviews = await db
      .select({
        reviewId: reviews.id,
        bookTitle: books.title,
        rating: reviews.rating,
        createdAt: reviews.createdAt,
      })
      .from(reviews)
      .innerJoin(books, eq(reviews.bookId, books.id)) // Connect reviews to books
      .where(eq(books.authorId, authorId)) // Only for this author's books
      .orderBy(desc(reviews.createdAt))
      .limit(5);

    // Add each review to the activities list
    for (let i = 0; i < recentReviews.length; i++) {
      const review = recentReviews[i];
      activities.push({
        id: `review-${review.reviewId}`,
        type: "book_reviewed",
        description: `"${review.bookTitle}" received a ${review.rating}-star review`,
        timestamp: review.createdAt || new Date(),
        bookTitle: review.bookTitle,
        rating: Number(review.rating),
      });
    }

    // Step 3: Sort everything by date (newest first) and only keep 10 items
    const sortedActivities = activities.sort((a, b) => {
      // Compare timestamps - newer dates come first
      return b.timestamp.getTime() - a.timestamp.getTime();
    });

    const finalActivities = sortedActivities.slice(0, 10); // Keep only first 10
    console.log("Found", finalActivities.length, "activities");

    return finalActivities;
  }

  // Fetch all comments for all discussions of books by a specific author
  async getCommentsForAuthorBooks(authorId: number): Promise<
    (Comment & {
      discussionId: string;
      bookId: string;
      bookTitle: string;
      discussionTitle: string;
      commenterId: number;
      commenterName: string;
    })[]
  > {
    // Get all books by this author
    const authorBooks = await db
      .select()
      .from(books)
      .where(eq(books.authorId, authorId));
    const bookIds = authorBooks.map((b) => b.id);
    if (bookIds.length === 0) return [];
    // Get all discussions for these books
    const discussionsList = await db
      .select()
      .from(discussions)
      .where(inArray(discussions.bookId, bookIds));
    const discussionIds = discussionsList.map((d) => d.id);
    if (discussionIds.length === 0) return [];
    // Get all comments for these discussions, join with user and book info
    const commentsList = await db
      .select({
        id: comments.id,
        content: comments.content,
        createdAt: comments.createdAt,
        discussionId: comments.discussionId,
        userId: comments.userId,
        bookId: discussions.bookId,
        bookTitle: books.title,
        discussionTitle: discussions.title,
        commenterId: comments.userId,
        commenterName: users.username,
      })
      .from(comments)
      .innerJoin(discussions, eq(comments.discussionId, discussions.id))
      .innerJoin(books, eq(discussions.bookId, books.id))
      .innerJoin(users, eq(comments.userId, users.id))
      .where(inArray(comments.discussionId, discussionIds))
      .orderBy(desc(comments.createdAt));
    return commentsList;
  }

  // Delete a comment by ID, only if the author owns the book
  async deleteCommentAsAuthor(
    commentId: string,
    authorId: number
  ): Promise<boolean> {
    // Get the comment, its discussion, and the book
    const comment = await db
      .select()
      .from(comments)
      .where(eq(comments.id, commentId))
      .limit(1);
    if (!comment[0]) return false;
    const discussion = await db
      .select()
      .from(discussions)
      .where(eq(discussions.id, comment[0].discussionId))
      .limit(1);
    if (!discussion[0]) return false;
    const book = await db
      .select()
      .from(books)
      .where(eq(books.id, discussion[0].bookId))
      .limit(1);
    if (!book[0] || book[0].authorId !== authorId) return false;
    // Delete the comment
    await db.delete(comments).where(eq(comments.id, commentId));
    return true;
  }

  // Profile and settings methods
  async getUserById(userId: string): Promise<User | undefined> {
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.id, parseInt(userId)));
    return user;
  }

  async updateUser(
    userId: string,
    userData: Partial<InsertUser>
  ): Promise<User> {
    const [updatedUser] = await db
      .update(users)
      .set({
        ...userData,
        updatedAt: new Date(),
      })
      .where(eq(users.id, parseInt(userId)))
      .returning();
    return updatedUser;
  }

  async getUserSettings(userId: string): Promise<any> {
    // For now, return default settings
    // In a real implementation, you would store settings in a separate table
    return {
      emailNotifications: true,
      pushNotifications: true,
      newBookAlerts: true,
      priceDropAlerts: true,
      followingActivity: true,
      discussionReplies: true,
      profileVisibility: "public",
      showEmail: false,
      showReadingActivity: true,
      allowMessages: true,
      theme: "system",
      language: "en",
      compactMode: false,
      autoPlayAudio: false,
      showContentWarnings: true,
      defaultView: "grid",
    };
  }

  async updateUserSettings(userId: string, settings: any): Promise<any> {
    // For now, just return the settings
    // In a real implementation, you would save settings to a database table
    console.log(`Updating settings for user ${userId}:`, settings);
    return settings;
  }
}

export const storage = new DatabaseStorage();
