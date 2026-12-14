// All the imports I need for my API routes
// Learned Express.js from a YouTube tutorial - pretty cool framework!
import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage"; // My database functions
import { setupAuth, isAuthenticated } from "./auth"; // Login/logout stuff
import { recommendationService } from "./recommendations"; // Book recommendations
// All the validation schemas - these make sure data is correct before saving to DB
import {
  insertBookSchema,
  insertDiscussionSchema,
  insertCommentSchema,
  insertWishlistSchema,
  insertCartItemSchema,
  insertFollowSchema,
  insertReviewSchema,
  insertOrderSchema,
  insertOrderItemSchema,
  insertCategorySchema,
  insertDownloadSchema,
  createBookSchema,
} from "@shared/schema";
import { z } from "zod"; // For data validation

// This function sets up all my API endpoints
// I spent a lot of time organizing these routes logically
export async function registerRoutes(app: Express): Promise<Server> {
  // Setup user authentication first (login, register, etc.)
  setupAuth(app);

  // API endpoint to get a list of books
  // This supports pagination (limit/offset) for better performance
  app.get("/api/books", async (req, res) => {
    try {
      // Parse query parameters (with defaults if not provided)
      // I learned about parseInt from MDN docs - converts string to number
      const limit = parseInt(req.query.limit as string) || 20; // Default: 20 books
      const offset = parseInt(req.query.offset as string) || 0; // Default: start at beginning

      console.log(`Fetching books with limit=${limit}, offset=${offset}`); // Debug
      const books = await storage.getBooks(limit, offset);
      res.json(books);
    } catch (error) {
      console.error("Error fetching books:", error);
      res.status(500).json({ message: "Failed to fetch books" });
    }
  });

  app.get("/api/books/search", async (req, res) => {
    try {
      const query = req.query.q as string;
      const limit = parseInt(req.query.limit as string) || 20;
      const offset = parseInt(req.query.offset as string) || 0;

      if (!query) {
        return res.status(400).json({ message: "Search query is required" });
      }

      const books = await storage.searchBooks(query, limit, offset);
      res.json(books);
    } catch (error) {
      console.error("Error searching books:", error);
      res.status(500).json({ message: "Failed to search books" });
    }
  });

  app.get("/api/books/category/:category", async (req, res) => {
    try {
      const category = req.params.category;
      const limit = parseInt(req.query.limit as string) || 20;
      const offset = parseInt(req.query.offset as string) || 0;
      const books = await storage.getBooksByCategory(category, limit, offset);
      res.json(books);
    } catch (error) {
      console.error("Error fetching books by category:", error);
      res.status(500).json({ message: "Failed to fetch books by category" });
    }
  });

  app.get("/api/books/:id", async (req, res) => {
    try {
      const book = await storage.getBook(req.params.id);
      if (!book) {
        return res.status(404).json({ message: "Book not found" });
      }
      res.json(book);
    } catch (error) {
      console.error("Error fetching book:", error);
      res.status(500).json({ message: "Failed to fetch book" });
    }
  });

  // Route to create a new book (only authors can do this)
  app.post("/api/books", isAuthenticated, async (req: any, res) => {
    try {
      console.log("Someone is trying to create a book"); // Debug log

      // Get the user info from the request (who is logged in)
      const user = req.user;
      console.log("User creating book:", user.email);

      // Security check: only authors can add books
      if (!user.isAuthor) {
        console.log("User is not an author, rejecting request");
        return res.status(403).json({ message: "Only authors can add books" });
      }

      // Validate the book data using our schema (make sure it's correct)
      const bookData = createBookSchema.parse(req.body);
      console.log("Book data validated successfully:", bookData.title);

      // Create the book in the database
      // Important: we add the authorId so we know who created this book
      const book = await storage.createBook({
        ...bookData, // All the book info from the form
        authorId: req.user.id, // Connect this book to the logged-in user
      });

      console.log("Book created successfully with ID:", book.id);
      res.status(201).json(book); // Send back the created book
    } catch (error) {
      console.error("Error creating book:", error);
      res.status(500).json({ message: "Failed to create book" });
    }
  });

  // Route to get author statistics (how many books, sales, etc.)
  app.get("/api/author/stats", isAuthenticated, async (req: any, res) => {
    try {
      console.log("Getting stats for author portal");

      // Get the ID of the logged-in user
      const userId = req.user.id;
      console.log("Author ID:", userId);

      // Ask the database for this author's statistics
      const stats = await storage.getAuthorStats(userId);
      console.log("Stats retrieved:", stats);

      // Send the stats back to the frontend
      res.json(stats);
    } catch (error) {
      console.error("Error getting author stats:", error);
      res.status(500).json({ message: "Failed to get author stats" });
    }
  });

  // Route to get all books written by this author
  app.get("/api/author/books", isAuthenticated, async (req: any, res) => {
    try {
      console.log("Getting books for author portal");

      // Get the logged-in user's ID
      const userId = req.user.id;

      // Find all books created by this author
      const books = await storage.getBooksByAuthor(userId);
      console.log("Found", books.length, "books for author");

      // Send the books list back to the frontend
      res.json(books);
    } catch (error) {
      console.error("Error getting author books:", error);
      res.status(500).json({ message: "Failed to get author books" });
    }
  });

  // Route to get recent activity for the author (what happened recently)
  app.get("/api/author/activity", isAuthenticated, async (req: any, res) => {
    try {
      console.log("Getting recent activity for author");

      // Get the logged-in user's ID
      const userId = req.user.id;

      // Get recent activities (book publications, reviews, etc.)
      const activity = await storage.getAuthorActivity(userId);
      console.log("Found", activity.length, "recent activities");

      // Send the activity list back to the frontend
      res.json(activity);
    } catch (error) {
      console.error("Error getting author activity:", error);
      res.status(500).json({ message: "Failed to get author activity" });
    }
  });

  // Update a book (only by the author)
  app.put("/api/author/books/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const bookId = req.params.id;
      const book = await storage.getBook(bookId);
      if (!book || book.authorId !== userId) {
        return res
          .status(403)
          .json({ message: "Not allowed to edit this book" });
      }
      const updateData = req.body;
      const updatedBook = await storage.updateBook(bookId, updateData);
      res.json(updatedBook);
    } catch (error) {
      console.error("Error updating book:", error);
      res.status(500).json({ message: "Failed to update book" });
    }
  });

  // Delete a book (only by the author)
  app.delete(
    "/api/author/books/:id",
    isAuthenticated,
    async (req: any, res) => {
      try {
        const userId = req.user.id;
        const bookId = req.params.id;
        const book = await storage.getBook(bookId);
        if (!book || book.authorId !== userId) {
          return res
            .status(403)
            .json({ message: "Not allowed to delete this book" });
        }
        await storage.deleteBook(bookId);
        res.status(204).send();
      } catch (error) {
        console.error("Error deleting book:", error);
        res.status(500).json({ message: "Failed to delete book" });
      }
    }
  );

  // Category routes
  app.get("/api/categories", async (req, res) => {
    try {
      const categories = await storage.getCategories();
      res.json(categories);
    } catch (error) {
      console.error("Error fetching categories:", error);
      res.status(500).json({ message: "Failed to fetch categories" });
    }
  });

  app.post("/api/categories", isAuthenticated, async (req, res) => {
    try {
      const categoryData = insertCategorySchema.parse(req.body);
      const category = await storage.createCategory(categoryData);
      res.status(201).json(category);
    } catch (error) {
      console.error("Error creating category:", error);
      res.status(500).json({ message: "Failed to create category" });
    }
  });

  // Discussion routes
  app.get("/api/discussions", async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 20;
      const offset = parseInt(req.query.offset as string) || 0;
      const discussions = await storage.getDiscussions(limit, offset);
      res.json(discussions);
    } catch (error) {
      console.error("Error fetching discussions:", error);
      res.status(500).json({ message: "Failed to fetch discussions" });
    }
  });

  app.get("/api/discussions/:id", async (req, res) => {
    try {
      const discussion = await storage.getDiscussion(req.params.id);
      if (!discussion) {
        return res.status(404).json({ message: "Discussion not found" });
      }
      res.json(discussion);
    } catch (error) {
      console.error("Error fetching discussion:", error);
      res.status(500).json({ message: "Failed to fetch discussion" });
    }
  });

  app.post("/api/discussions/:id/view", async (req, res) => {
    try {
      await storage.incrementDiscussionViewCount(req.params.id);
      res.status(200).json({ message: "View count updated" });
    } catch (error) {
      console.error("Error updating view count:", error);
      res.status(500).json({ message: "Failed to update view count" });
    }
  });

  // Search API - comprehensive search across books, authors, and discussions
  app.get("/api/search", async (req, res) => {
    try {
      const query = req.query.q as string;
      const type = req.query.type as string; // 'books', 'authors', 'discussions', or 'all'

      if (!query || query.trim().length === 0) {
        return res.status(400).json({ message: "Search query is required" });
      }

      const results: any = {};

      // Search based on type parameter
      if (type === "books" || type === "all" || !type) {
        results.books = await storage.searchBooks(query.trim());
      }

      if (type === "authors" || type === "all" || !type) {
        results.authors = await storage.searchAuthors(query.trim());
      }

      if (type === "discussions" || type === "all" || !type) {
        results.discussions = await storage.searchDiscussions(query.trim());
      }

      res.json(results);
    } catch (error) {
      console.error("Error searching:", error);
      res.status(500).json({ message: "Failed to perform search" });
    }
  });

  app.post("/api/discussions", isAuthenticated, async (req: any, res) => {
    try {
      const discussionData = insertDiscussionSchema.parse({
        ...req.body,
        userId: req.user.id,
      });
      const discussion = await storage.createDiscussion(discussionData);
      res.status(201).json(discussion);
    } catch (error) {
      console.error("Error creating discussion:", error);
      res.status(500).json({ message: "Failed to create discussion" });
    }
  });

  app.get("/api/books/:id/discussions", async (req, res) => {
    try {
      const discussions = await storage.getDiscussionsByBook(req.params.id);
      res.json(discussions);
    } catch (error) {
      console.error("Error fetching book discussions:", error);
      res.status(500).json({ message: "Failed to fetch book discussions" });
    }
  });

  // Comment routes
  app.get("/api/discussions/:id/comments", async (req, res) => {
    try {
      const comments = await storage.getCommentsByDiscussion(req.params.id);
      res.json(comments);
    } catch (error) {
      console.error("Error fetching comments:", error);
      res.status(500).json({ message: "Failed to fetch comments" });
    }
  });

  app.post(
    "/api/discussions/:id/comments",
    isAuthenticated,
    async (req: any, res) => {
      try {
        const commentData = insertCommentSchema.parse({
          ...req.body,
          discussionId: req.params.id,
          userId: req.user.id,
        });
        const comment = await storage.createComment(commentData);
        res.status(201).json(comment);
      } catch (error) {
        console.error("Error creating comment:", error);
        res.status(500).json({ message: "Failed to create comment" });
      }
    }
  );

  // Wishlist routes
  app.get("/api/wishlist", isAuthenticated, async (req: any, res) => {
    try {
      const wishlist = await storage.getWishlist(req.user.id.toString());
      res.json(wishlist);
    } catch (error) {
      console.error("Error fetching wishlist:", error);
      res.status(500).json({ message: "Failed to fetch wishlist" });
    }
  });

  app.post("/api/wishlist", isAuthenticated, async (req: any, res) => {
    try {
      const wishlistData = insertWishlistSchema.parse({
        ...req.body,
        userId: req.user.id, // Pass as number
      });
      const item = await storage.addToWishlist(wishlistData);
      res.status(201).json(item);
    } catch (error) {
      console.error("Error adding to wishlist:", error);
      res.status(500).json({ message: "Failed to add to wishlist" });
    }
  });

  app.delete(
    "/api/wishlist/:bookId",
    isAuthenticated,
    async (req: any, res) => {
      try {
        await storage.removeFromWishlist(
          req.user.id.toString(),
          req.params.bookId
        );
        res.status(204).send();
      } catch (error) {
        console.error("Error removing from wishlist:", error);
        res.status(500).json({ message: "Failed to remove from wishlist" });
      }
    }
  );

  // Cart routes
  app.get("/api/cart", isAuthenticated, async (req: any, res) => {
    try {
      const cartItems = await storage.getCartItems(req.user.id.toString());
      res.json(cartItems);
    } catch (error) {
      console.error("Error fetching cart:", error);
      res.status(500).json({ message: "Failed to fetch cart" });
    }
  });

  app.post("/api/cart", isAuthenticated, async (req: any, res) => {
    try {
      const cartData = insertCartItemSchema.parse({
        ...req.body,
        userId: req.user.id, // Keep as number, not string
      });
      const item = await storage.addToCart(cartData);
      res.status(201).json(item);
    } catch (error) {
      console.error("Error adding to cart:", error);
      res.status(500).json({ message: "Failed to add to cart" });
    }
  });

  app.put("/api/cart/:id", isAuthenticated, async (req, res) => {
    try {
      const updateData = z
        .object({
          quantity: z.number().optional(),
          purchaseType: z.enum(["buy", "borrow"]).optional(),
          borrowDuration: z.string().optional(),
          isGiftWrap: z.boolean().optional(),
          giftMessage: z.string().optional(),
        })
        .parse(req.body);

      const item = await storage.updateCartItem(req.params.id, updateData);
      res.json(item);
    } catch (error) {
      console.error("Error updating cart item:", error);
      res.status(500).json({ message: "Failed to update cart item" });
    }
  });

  app.delete("/api/cart/:id", isAuthenticated, async (req, res) => {
    try {
      await storage.removeFromCart(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("Error removing from cart:", error);
      res.status(500).json({ message: "Failed to remove from cart" });
    }
  });

  app.delete("/api/cart", isAuthenticated, async (req: any, res) => {
    try {
      await storage.clearCart(req.user.id.toString());
      res.status(204).send();
    } catch (error) {
      console.error("Error clearing cart:", error);
      res.status(500).json({ message: "Failed to clear cart" });
    }
  });

  // Order routes
  app.post("/api/orders", isAuthenticated, async (req: any, res) => {
    try {
      const { totalAmount, paymentMethod, paymentTransactionId, items } =
        req.body;

      // Debug logging
      console.log("Order creation request:", {
        totalAmount,
        paymentMethod,
        paymentTransactionId,
        items: items?.length || 0,
      });

      if (!totalAmount || isNaN(parseFloat(totalAmount))) {
        return res.status(400).json({ message: "Invalid total amount" });
      }

      // Create order
      const order = await storage.createOrder({
        userId: req.user.id.toString(),
        total: totalAmount,
        status: "completed",
      });

      // Create order items
      for (const item of items) {
        await storage.addOrderItem({
          orderId: order.id,
          bookId: item.bookId,
          quantity: item.quantity,
          price: item.unitPrice,
          purchaseType: item.purchaseType || "buy",
          borrowDuration: item.borrowDuration,
          isGiftWrap: item.isGiftWrap || false,
          giftMessage: item.giftMessage,
        });

        // Create download record for electronic books
        if (item.purchaseType === "buy") {
          await storage.createDownload({
            userId: req.user.id.toString(),
            bookId: item.bookId,
            downloadType: "pdf",
            downloadUrl: `https://example.com/downloads/${item.bookId}.pdf`,
          });
        }
      }

      res.status(201).json(order);
    } catch (error) {
      console.error("Error creating order:", error);
      res.status(500).json({ message: "Failed to create order" });
    }
  });

  app.get("/api/orders", isAuthenticated, async (req: any, res) => {
    try {
      const orders = await storage.getOrders(req.user.id.toString());
      res.json(orders);
    } catch (error) {
      console.error("Error fetching orders:", error);
      res.status(500).json({ message: "Failed to fetch orders" });
    }
  });

  // Review routes
  app.get("/api/books/:id/reviews", async (req, res) => {
    try {
      const reviews = await storage.getBookReviews(req.params.id);
      res.json(reviews);
    } catch (error) {
      console.error("Error fetching reviews:", error);
      res.status(500).json({ message: "Failed to fetch reviews" });
    }
  });

  app.post("/api/books/:id/reviews", isAuthenticated, async (req: any, res) => {
    try {
      const reviewData = insertReviewSchema.parse({
        ...req.body,
        bookId: req.params.id,
        userId: req.user.id.toString(),
      });
      const review = await storage.createReview(reviewData);
      res.status(201).json(review);
    } catch (error) {
      console.error("Error creating review:", error);
      res.status(500).json({ message: "Failed to create review" });
    }
  });

  // Order routes
  app.get("/api/orders", isAuthenticated, async (req: any, res) => {
    try {
      const orders = await storage.getOrders(req.user.id.toString());
      res.json(orders);
    } catch (error) {
      console.error("Error fetching orders:", error);
      res.status(500).json({ message: "Failed to fetch orders" });
    }
  });

  app.post("/api/orders", isAuthenticated, async (req: any, res) => {
    try {
      const orderData = insertOrderSchema.parse({
        ...req.body,
        userId: req.user.id.toString(),
      });
      const order = await storage.createOrder(orderData);
      res.status(201).json(order);
    } catch (error) {
      console.error("Error creating order:", error);
      res.status(500).json({ message: "Failed to create order" });
    }
  });

  // Download routes
  app.get("/api/downloads", isAuthenticated, async (req: any, res) => {
    try {
      const downloads = await storage.getUserDownloads(req.user.id.toString());
      res.json(downloads);
    } catch (error) {
      console.error("Error fetching downloads:", error);
      res.status(500).json({ message: "Failed to fetch downloads" });
    }
  });

  app.post(
    "/api/downloads/:bookId/:type",
    isAuthenticated,
    async (req: any, res) => {
      try {
        const userId = req.user.id.toString();
        const { bookId, type } = req.params;

        // Check if book exists and has the requested file type
        const book = await storage.getBook(bookId);
        if (!book) {
          return res.status(404).json({ message: "Book not found" });
        }

        // SECURITY CHECK: Verify user has purchased this book before allowing PDF downloads
        // Samples are free for everyone, but PDF/audio files require purchase
        if (type === "pdf" || type === "audio") {
          console.log(
            "Checking purchase verification for protected content..."
          );
          const hasPurchased = await storage.hasUserPurchasedBook(
            userId,
            bookId
          );

          if (!hasPurchased) {
            console.log("Access denied - user hasn't purchased this book");
            return res.status(403).json({
              message:
                "You must purchase this book before downloading the full content. Only samples are available for preview.",
              requiresPurchase: true,
            });
          }
          console.log("Purchase verified - allowing download");
        }

        let downloadUrl = "";
        if (type === "pdf" && book.pdfUrl) {
          downloadUrl = book.pdfUrl;
        } else if (type === "audio" && book.audioUrl) {
          downloadUrl = book.audioUrl;
        } else if (type === "sample" && (book.sample_url || book.sampleUrl)) {
          downloadUrl = book.sample_url || book.sampleUrl;
        } else {
          return res
            .status(404)
            .json({ message: `${type} file not available for this book` });
        }

        // Check if user already has this download
        let download = await storage.getBookDownload(userId, bookId, type);

        if (download) {
          // Increment download count
          await storage.incrementDownloadCount(download.id);
        } else {
          // Create new download record
          download = await storage.createDownload({
            userId,
            bookId,
            downloadType: type,
            downloadUrl,
          });
        }

        res.json({ downloadUrl, download });
      } catch (error) {
        console.error("Error processing download:", error);
        res.status(500).json({ message: "Failed to process download" });
      }
    }
  );

  // Recommendation API routes - advanced algorithms for personalized book suggestions
  app.get("/api/recommendations", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const type = (req.query.type as string) || "hybrid";

      // Get cached recommendations or generate new ones
      let recommendations = await storage.getUserRecommendations(userId, type);

      if (!recommendations || recommendations.length === 0) {
        // Generate new recommendations if none exist
        await recommendationService.generateRecommendations(userId, type);
        recommendations = await storage.getUserRecommendations(userId, type);
      }

      // Get book details for each recommendation
      const detailedRecommendations = [];
      for (const rec of recommendations) {
        const book = await storage.getBook(rec.bookId);
        if (book) {
          detailedRecommendations.push({
            ...rec,
            book,
          });
        }
      }

      res.json(detailedRecommendations);
    } catch (error) {
      console.error("Error fetching recommendations:", error);
      res.status(500).json({ message: "Failed to fetch recommendations" });
    }
  });

  // Track user behavior for recommendation improvements
  app.post("/api/track-behavior", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const { bookId, actionType, timeSpent } = req.body;

      if (!bookId || !actionType) {
        return res
          .status(400)
          .json({ message: "bookId and actionType are required" });
      }

      // Track the user behavior
      await recommendationService.trackUserBehavior(
        userId,
        bookId,
        actionType,
        timeSpent
      );

      // Update user preferences based on new behavior
      await recommendationService.updateUserPreferences(userId);

      res.status(201).json({ message: "Behavior tracked successfully" });
    } catch (error) {
      console.error("Error tracking behavior:", error);
      res.status(500).json({ message: "Failed to track behavior" });
    }
  });

  // Get trending books
  app.get("/api/trending", async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 10;
      const trendingBooks = await recommendationService.getTrendingBooks(limit);
      res.json(trendingBooks);
    } catch (error) {
      console.error("Error fetching trending books:", error);
      res.status(500).json({ message: "Failed to fetch trending books" });
    }
  });

  // Get user preferences
  app.get("/api/preferences", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const preferences = await storage.getUserPreferences(userId);
      res.json(preferences || {});
    } catch (error) {
      console.error("Error fetching user preferences:", error);
      res.status(500).json({ message: "Failed to fetch preferences" });
    }
  });

  // Update user preferences
  app.post("/api/preferences", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const preferences = await storage.upsertUserPreferences({
        userId,
        ...req.body,
      });
      res.json(preferences);
    } catch (error) {
      console.error("Error updating preferences:", error);
      res.status(500).json({ message: "Failed to update preferences" });
    }
  });

  // Refresh recommendations for a user
  app.post(
    "/api/recommendations/refresh",
    isAuthenticated,
    async (req: any, res) => {
      try {
        const userId = req.user.id;
        const type = req.body.type || "hybrid";

        await recommendationService.generateRecommendations(userId, type);
        res.json({ message: "Recommendations refreshed successfully" });
      } catch (error) {
        console.error("Error refreshing recommendations:", error);
        res.status(500).json({ message: "Failed to refresh recommendations" });
      }
    }
  );

  // Get all comments for all discussions of books by the logged-in author
  app.get(
    "/api/author/reader-messages",
    isAuthenticated,
    async (req: any, res) => {
      try {
        const userId = req.user.id;
        const comments = await storage.getCommentsForAuthorBooks(userId);
        res.json(comments);
      } catch (error) {
        console.error("Error fetching reader messages:", error);
        res.status(500).json({ message: "Failed to fetch reader messages" });
      }
    }
  );

  // Delete a comment as an author (only if the comment is on a book by this author)
  app.delete(
    "/api/author/reader-messages/:commentId",
    isAuthenticated,
    async (req: any, res) => {
      try {
        const userId = req.user.id;
        const commentId = req.params.commentId;
        const success = await storage.deleteCommentAsAuthor(commentId, userId);
        if (!success) {
          return res
            .status(403)
            .json({ message: "Not allowed to delete this comment" });
        }
        res.status(204).send();
      } catch (error) {
        console.error("Error deleting comment:", error);
        res.status(500).json({ message: "Failed to delete comment" });
      }
    }
  );

  // Suggest users to follow (exclude self and already-followed)
  app.get("/api/users/suggestions", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const following = await storage.getFollowing(userId);
      const followingIds = following.map((u) => u.id);
      const users = await storage.getAllUsers();
      const suggestions = users.filter(
        (u) => u.id !== userId && !followingIds.includes(u.id)
      );
      res.json(suggestions);
    } catch (error) {
      res.status(500).json({ message: "Failed to get suggestions" });
    }
  });

  // Follow a user
  app.post("/api/follow/:userId", isAuthenticated, async (req: any, res) => {
    try {
      const followerId = req.user.id;
      const followingId = parseInt(req.params.userId);
      if (followerId === followingId)
        return res.status(400).json({ message: "Cannot follow yourself" });
      await storage.followUser({ followerId, followingId });
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to follow user" });
    }
  });

  // Unfollow a user
  app.delete("/api/follow/:userId", isAuthenticated, async (req: any, res) => {
    try {
      const followerId = req.user.id;
      const followingId = parseInt(req.params.userId);
      await storage.unfollowUser(followerId, followingId);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to unfollow user" });
    }
  });

  // List users you follow
  app.get("/api/following", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const following = await storage.getFollowing(userId);
      res.json(following);
    } catch (error) {
      res.status(500).json({ message: "Failed to get following" });
    }
  });

  // List your followers
  app.get("/api/followers", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const followers = await storage.getFollowers(userId);
      res.json(followers);
    } catch (error) {
      res.status(500).json({ message: "Failed to get followers" });
    }
  });

  // Activity feed from followed users (books published, reviews, etc.)
  app.get("/api/following/activity", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const following = await storage.getFollowing(userId);
      const followingIds = following.map((u) => u.id);
      const activities = await storage.getUsersActivity(followingIds);
      res.json(activities);
    } catch (error) {
      res.status(500).json({ message: "Failed to get activity feed" });
    }
  });

  // Get user profile
  app.get("/api/profile", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const user = await storage.getUserById(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      res.json(user);
    } catch (error) {
      console.error("Error getting profile:", error);
      res.status(500).json({ message: "Failed to get profile" });
    }
  });

  // Update user profile
  app.put("/api/profile", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const { firstName, lastName, username, bio, profileImageUrl } = req.body;

      const updatedUser = await storage.updateUser(userId, {
        firstName,
        lastName,
        username,
        bio,
        profileImageUrl,
      });

      res.json(updatedUser);
    } catch (error) {
      console.error("Error updating profile:", error);
      res.status(500).json({ message: "Failed to update profile" });
    }
  });

  // Get user settings
  app.get("/api/settings", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const settings = await storage.getUserSettings(userId);
      res.json(settings);
    } catch (error) {
      console.error("Error getting settings:", error);
      res.status(500).json({ message: "Failed to get settings" });
    }
  });

  // Update user settings
  app.put("/api/settings", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const settings = req.body;

      const updatedSettings = await storage.updateUserSettings(
        userId,
        settings
      );
      res.json(updatedSettings);
    } catch (error) {
      console.error("Error updating settings:", error);
      res.status(500).json({ message: "Failed to update settings" });
    }
  });

  // Upload profile image
  app.post(
    "/api/upload/profile-image",
    isAuthenticated,
    async (req: any, res) => {
      try {
        // For now, we'll return a mock image URL
        // In a real implementation, you would upload to a cloud storage service
        const imageUrl =
          "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face";

        res.json({ imageUrl });
      } catch (error) {
        console.error("Error uploading image:", error);
        res.status(500).json({ message: "Failed to upload image" });
      }
    }
  );

  const httpServer = createServer(app);
  return httpServer;
}
