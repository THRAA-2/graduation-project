import {
  pgTable,
  text,
  varchar,
  timestamp,
  jsonb,
  index,
  serial,
  integer,
  boolean,
  decimal,
  uuid,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

// Session storage table for Auth
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table for email/password auth
export const users = pgTable("users", {
  id: serial("id").primaryKey().notNull(),
  email: varchar("email").unique().notNull(),
  password: varchar("password").notNull(),
  firstName: varchar("firstName"),
  lastName: varchar("lastName"),
  username: varchar("username").unique(),
  bio: text("bio"),
  profileImageUrl: text("profile_image_url"),
  userType: varchar("user_type", { enum: ["reader", "author", "admin"] }).default("reader"),
  isAuthor: boolean("isAuthor").default(false),
  createdAt: timestamp("createdAt").defaultNow(),
  updatedAt: timestamp("updatedAt").defaultNow(),
});

export const books = pgTable("books", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: text("title").notNull(),
  author: text("author").notNull(),
  authorId: integer("author_id").references(() => users.id),
  isbn: varchar("isbn", { length: 13 }),
  publicationDate: timestamp("publication_date"),
  category: text("category").notNull(),
  subcategory: text("subcategory"),
  summary: text("summary"),
  coverImageUrl: text("cover_image_url"),
  price: decimal("price", { precision: 10, scale: 2 }),
  isElectronic: boolean("is_electronic").default(false),
  isAvailable: boolean("is_available").default(true),
  rating: decimal("rating", { precision: 3, scale: 2 }).default("0.00"),
  reviewCount: integer("review_count").default(0),
  // Electronic book features
  format: varchar("format", { enum: ["physical", "ebook", "audiobook", "both"] }).default("physical"),
  pdfUrl: text("pdf_url"), // URL to PDF file for ebook downloads
  audioUrl: text("audio_url"), // URL to audio file for audiobooks
  audioDuration: integer("audio_duration"), // Duration in seconds
  fileSize: integer("file_size"), // File size in bytes
  sampleUrl: text("sample_url"), // URL to sample/preview file
  narrator: text("narrator"), // For audiobooks
  language: varchar("language").default("en"),
  // Children's book features
  isChildrensBook: boolean("is_childrens_book").default(false),
  ageGroup: varchar("age_group"), // e.g., "3-6", "7-10", "11-14"
  // Preview pages for browsing
  previewPages: jsonb("preview_pages"), // Array of page objects with text/images
  totalPages: integer("total_pages"), // Total number of pages in the book
  previewPageCount: integer("preview_page_count").default(10), // Number of preview pages available
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const categories = pgTable("categories", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull().unique(),
  description: text("description"),
  icon: text("icon"),
  bookCount: integer("book_count").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

export const discussions = pgTable("discussions", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: text("title").notNull(),
  content: text("content").notNull(),
  bookId: uuid("book_id").references(() => books.id),
  userId: integer("user_id").references(() => users.id).notNull(),
  commentCount: integer("comment_count").default(0),
  viewCount: integer("view_count").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const comments = pgTable("comments", {
  id: uuid("id").primaryKey().defaultRandom(),
  content: text("content").notNull(),
  discussionId: uuid("discussion_id").references(() => discussions.id).notNull(),
  userId: integer("user_id").references(() => users.id).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const wishlist = pgTable("wishlist", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: integer("user_id").references(() => users.id).notNull(),
  bookId: uuid("book_id").references(() => books.id).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const cartItems = pgTable("cart_items", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: integer("user_id").references(() => users.id).notNull(),
  bookId: uuid("book_id").references(() => books.id).notNull(),
  quantity: integer("quantity").default(1),
  purchaseType: varchar("purchase_type", { enum: ["buy", "borrow"] }).default("buy"),
  borrowDuration: varchar("borrow_duration"),
  isGiftWrap: boolean("is_gift_wrap").default(false),
  giftWrapType: varchar("gift_wrap_type", { enum: ["elegant", "colorful", "vintage", "eco"] }),
  giftMessage: text("gift_message"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const follows = pgTable("follows", {
  id: uuid("id").primaryKey().defaultRandom(),
  followerId: integer("follower_id").references(() => users.id).notNull(),
  followingId: integer("following_id").references(() => users.id).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const reviews = pgTable("reviews", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: integer("user_id").references(() => users.id).notNull(),
  bookId: uuid("book_id").references(() => books.id).notNull(),
  rating: integer("rating").notNull(),
  content: text("content"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const orders = pgTable("orders", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: integer("user_id").references(() => users.id).notNull(),
  total: decimal("total", { precision: 10, scale: 2 }).notNull(),
  status: varchar("status", { enum: ["pending", "completed", "cancelled"] }).default("pending"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const orderItems = pgTable("order_items", {
  id: uuid("id").primaryKey().defaultRandom(),
  orderId: uuid("order_id").references(() => orders.id).notNull(),
  bookId: uuid("book_id").references(() => books.id).notNull(),
  quantity: integer("quantity").notNull(),
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  purchaseType: varchar("purchase_type", { enum: ["buy", "borrow"] }).default("buy"),
  borrowDuration: varchar("borrow_duration"),
  isGiftWrap: boolean("is_gift_wrap").default(false),
  giftMessage: text("gift_message"),
});

// Track user downloads for electronic books
export const downloads = pgTable("downloads", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: integer("user_id").references(() => users.id).notNull(),
  bookId: uuid("book_id").references(() => books.id).notNull(),
  downloadType: varchar("download_type", { enum: ["pdf", "audio", "sample"] }).notNull(),
  downloadUrl: text("download_url").notNull(),
  downloadCount: integer("download_count").default(1),
  lastDownloadedAt: timestamp("last_downloaded_at").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
});

// User reading behavior tracking for advanced recommendations
export const userReadingBehavior = pgTable("user_reading_behavior", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: integer("user_id").references(() => users.id).notNull(),
  bookId: uuid("book_id").references(() => books.id).notNull(),
  actionType: varchar("action_type", { enum: ["view", "preview", "download", "purchase", "wishlist", "cart"] }).notNull(),
  timeSpent: integer("time_spent"), // Time spent in seconds
  interactionScore: decimal("interaction_score", { precision: 3, scale: 2 }).default("0.00"), // Weighted score based on action
  createdAt: timestamp("created_at").defaultNow(),
});

// Book similarity matrix for collaborative filtering
export const bookSimilarity = pgTable("book_similarity", {
  id: uuid("id").primaryKey().defaultRandom(),
  bookId1: uuid("book_id_1").references(() => books.id).notNull(),
  bookId2: uuid("book_id_2").references(() => books.id).notNull(),
  similarityScore: decimal("similarity_score", { precision: 5, scale: 4 }).notNull(), // 0.0000 to 1.0000
  algorithmType: varchar("algorithm_type", { enum: ["cosine", "jaccard", "pearson"] }).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// User preferences for personalized recommendations
export const userPreferences = pgTable("user_preferences", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: integer("user_id").references(() => users.id).notNull(),
  preferredCategories: text("preferred_categories").array(), // Array of category preferences
  preferredAuthors: text("preferred_authors").array(), // Array of author preferences
  preferredFormats: text("preferred_formats").array(), // Array of format preferences (ebook, audiobook, etc.)
  readingGoals: jsonb("reading_goals"), // JSON object with reading goals
  notificationSettings: jsonb("notification_settings"), // JSON object with notification preferences
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Generated recommendations cache
export const recommendations = pgTable("recommendations", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: integer("user_id").references(() => users.id).notNull(),
  bookId: uuid("book_id").references(() => books.id).notNull(),
  recommendationType: varchar("recommendation_type", { 
    enum: ["collaborative", "content_based", "hybrid", "trending", "category_based"] 
  }).notNull(),
  score: decimal("score", { precision: 5, scale: 4 }).notNull(), // Recommendation confidence score
  reason: text("reason"), // Explanation for the recommendation
  createdAt: timestamp("created_at").defaultNow(),
  expiresAt: timestamp("expires_at"), // When this recommendation expires
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  discussions: many(discussions),
  comments: many(comments),
  wishlist: many(wishlist),
  cartItems: many(cartItems),
  reviews: many(reviews),
  orders: many(orders),
  downloads: many(downloads),
  following: many(follows, { relationName: "follower" }),
  followers: many(follows, { relationName: "following" }),
}));

export const booksRelations = relations(books, ({ many }) => ({
  discussions: many(discussions),
  wishlist: many(wishlist),
  cartItems: many(cartItems),
  reviews: many(reviews),
  orderItems: many(orderItems),
  downloads: many(downloads),
}));

export const discussionsRelations = relations(discussions, ({ one, many }) => ({
  book: one(books, { fields: [discussions.bookId], references: [books.id] }),
  user: one(users, { fields: [discussions.userId], references: [users.id] }),
  comments: many(comments),
}));

export const commentsRelations = relations(comments, ({ one }) => ({
  discussion: one(discussions, { fields: [comments.discussionId], references: [discussions.id] }),
  user: one(users, { fields: [comments.userId], references: [users.id] }),
}));

export const wishlistRelations = relations(wishlist, ({ one }) => ({
  user: one(users, { fields: [wishlist.userId], references: [users.id] }),
  book: one(books, { fields: [wishlist.bookId], references: [books.id] }),
}));

export const cartItemsRelations = relations(cartItems, ({ one }) => ({
  user: one(users, { fields: [cartItems.userId], references: [users.id] }),
  book: one(books, { fields: [cartItems.bookId], references: [books.id] }),
}));

export const followsRelations = relations(follows, ({ one }) => ({
  follower: one(users, { fields: [follows.followerId], references: [users.id], relationName: "follower" }),
  following: one(users, { fields: [follows.followingId], references: [users.id], relationName: "following" }),
}));

export const reviewsRelations = relations(reviews, ({ one }) => ({
  user: one(users, { fields: [reviews.userId], references: [users.id] }),
  book: one(books, { fields: [reviews.bookId], references: [books.id] }),
}));

export const ordersRelations = relations(orders, ({ one, many }) => ({
  user: one(users, { fields: [orders.userId], references: [users.id] }),
  orderItems: many(orderItems),
}));

export const orderItemsRelations = relations(orderItems, ({ one }) => ({
  order: one(orders, { fields: [orderItems.orderId], references: [orders.id] }),
  book: one(books, { fields: [orderItems.bookId], references: [books.id] }),
}));

export const downloadsRelations = relations(downloads, ({ one }) => ({
  user: one(users, { fields: [downloads.userId], references: [users.id] }),
  book: one(books, { fields: [downloads.bookId], references: [books.id] }),
}));

export const userReadingBehaviorRelations = relations(userReadingBehavior, ({ one }) => ({
  user: one(users, { fields: [userReadingBehavior.userId], references: [users.id] }),
  book: one(books, { fields: [userReadingBehavior.bookId], references: [books.id] }),
}));

export const bookSimilarityRelations = relations(bookSimilarity, ({ one }) => ({
  book1: one(books, { fields: [bookSimilarity.bookId1], references: [books.id], relationName: "book1" }),
  book2: one(books, { fields: [bookSimilarity.bookId2], references: [books.id], relationName: "book2" }),
}));

export const userPreferencesRelations = relations(userPreferences, ({ one }) => ({
  user: one(users, { fields: [userPreferences.userId], references: [users.id] }),
}));

export const recommendationsRelations = relations(recommendations, ({ one }) => ({
  user: one(users, { fields: [recommendations.userId], references: [users.id] }),
  book: one(books, { fields: [recommendations.bookId], references: [books.id] }),
}));

// Schemas
export const insertUserSchema = createInsertSchema(users);
export const insertBookSchema = createInsertSchema(books);

// Custom schema for API book creation that handles form data types
export const createBookSchema = z.object({
  title: z.string().min(1, "Title is required"),
  author: z.string().min(1, "Author is required"),
  isbn: z.string().optional(),
  publicationDate: z.string().optional().transform(val => val ? new Date(val) : undefined),
  category: z.string().min(1, "Category is required"),
  subcategory: z.string().optional(),
  summary: z.string().min(10, "Summary must be at least 10 characters"),
  price: z.union([z.string(), z.number()]).transform(val => {
    const numVal = typeof val === 'string' ? parseFloat(val) : val;
    return numVal.toString(); // Convert to string to match database decimal type
  }),
  format: z.enum(["physical", "ebook", "audiobook", "both"]),
  language: z.string().default("en"),
  isElectronic: z.boolean().default(false),
  isAvailable: z.boolean().default(true),
  totalPages: z.union([z.string(), z.number()]).optional().transform(val => 
    val ? (typeof val === 'string' ? parseInt(val) : val) : undefined
  ),
  narrator: z.string().optional(),
  coverImageUrl: z.string().optional(),
  pdfUrl: z.string().optional(),
  audioUrl: z.string().optional(),
  sampleUrl: z.string().optional(),
  audioDuration: z.union([z.string(), z.number()]).optional().transform(val =>
    val ? (typeof val === 'string' ? parseInt(val) : val) : undefined
  ),
  fileSize: z.union([z.string(), z.number()]).optional().transform(val =>
    val ? (typeof val === 'string' ? parseInt(val) : val) : undefined
  ),
  previewPageCount: z.union([z.string(), z.number()]).optional().transform(val =>
    val ? (typeof val === 'string' ? parseInt(val) : val) : 10
  ),
  isChildrensBook: z.boolean().default(false),
  ageGroup: z.string().optional(),
});
export const insertCategorySchema = createInsertSchema(categories);
export const insertDiscussionSchema = createInsertSchema(discussions);
export const insertCommentSchema = createInsertSchema(comments);
export const insertWishlistSchema = createInsertSchema(wishlist);
export const insertCartItemSchema = createInsertSchema(cartItems);
export const insertFollowSchema = createInsertSchema(follows);
export const insertReviewSchema = createInsertSchema(reviews);
export const insertOrderSchema = createInsertSchema(orders);
export const insertOrderItemSchema = createInsertSchema(orderItems);
export const insertDownloadSchema = createInsertSchema(downloads);
export const insertUserReadingBehaviorSchema = createInsertSchema(userReadingBehavior);
export const insertBookSimilaritySchema = createInsertSchema(bookSimilarity);
export const insertUserPreferencesSchema = createInsertSchema(userPreferences);
export const insertRecommendationSchema = createInsertSchema(recommendations);

// Types
export type InsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;
export type Book = typeof books.$inferSelect;
export type InsertBook = typeof books.$inferInsert;
export type Discussion = typeof discussions.$inferSelect;
export type InsertDiscussion = typeof discussions.$inferInsert;
export type Comment = typeof comments.$inferSelect;
export type InsertComment = typeof comments.$inferInsert;
export type WishlistItem = typeof wishlist.$inferSelect;
export type InsertWishlistItem = typeof wishlist.$inferInsert;
export type CartItem = typeof cartItems.$inferSelect;
export type InsertCartItem = typeof cartItems.$inferInsert;
export type Follow = typeof follows.$inferSelect;
export type InsertFollow = typeof follows.$inferInsert;
export type Review = typeof reviews.$inferSelect;
export type InsertReview = typeof reviews.$inferInsert;
export type Order = typeof orders.$inferSelect;
export type InsertOrder = typeof orders.$inferInsert;
export type OrderItem = typeof orderItems.$inferSelect;
export type InsertOrderItem = typeof orderItems.$inferInsert;
export type Category = typeof categories.$inferSelect;
export type InsertCategory = typeof categories.$inferInsert;
export type Download = typeof downloads.$inferSelect;
export type InsertDownload = typeof downloads.$inferInsert;
export type UserReadingBehavior = typeof userReadingBehavior.$inferSelect;
export type InsertUserReadingBehavior = typeof userReadingBehavior.$inferInsert;
export type BookSimilarity = typeof bookSimilarity.$inferSelect;
export type InsertBookSimilarity = typeof bookSimilarity.$inferInsert;
export type UserPreferences = typeof userPreferences.$inferSelect;
export type InsertUserPreferences = typeof userPreferences.$inferInsert;
export type Recommendation = typeof recommendations.$inferSelect;
export type InsertRecommendation = typeof recommendations.$inferInsert;

// Author stats and activity types
export interface AuthorStats {
  publishedBooks: number;
  totalSales: number;
  readers: number;
  averageRating: number;
}

export interface AuthorActivity {
  id: string;
  type: 'book_published' | 'book_reviewed' | 'book_purchased' | 'discussion_created';
  description: string;
  timestamp: Date;
  bookTitle?: string;
  rating?: number;
}
