import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import { Express } from "express";
import session from "express-session";
import { scrypt, randomBytes, timingSafeEqual } from "crypto";
import { promisify } from "util";
import { storage } from "./storage";
import { User } from "@shared/schema";
import connectPg from "connect-pg-simple";

declare global {
  namespace Express {
    interface User extends User {}
  }
}

// Make scrypt work with async/await instead of callbacks
const scryptAsync = promisify(scrypt);

// Hash password using scrypt - this makes passwords secure
async function hashPassword(password: string): Promise<string> {
  // Create random salt for this password
  const salt = randomBytes(16).toString("hex");
  // Hash the password with the salt
  const buf = (await scryptAsync(password, salt, 64)) as Buffer;
  // Return hash and salt combined
  return `${buf.toString("hex")}.${salt}`;
}

// Check if entered password matches the stored hash
async function comparePasswords(supplied: string, stored: string): Promise<boolean> {
  // Split stored password back into hash and salt
  const [hashed, salt] = stored.split(".");
  const hashedBuf = Buffer.from(hashed, "hex");
  // Hash the supplied password with same salt
  const suppliedBuf = (await scryptAsync(supplied, salt, 64)) as Buffer;
  // Compare the hashes securely
  return timingSafeEqual(hashedBuf, suppliedBuf);
}

export function setupAuth(app: Express) {
  // Session configuration
  const sessionTtl = 7 * 24 * 60 * 60 * 1000; // 1 week
  const pgStore = connectPg(session);
  const sessionStore = new pgStore({
    conString: process.env.DATABASE_URL,
    createTableIfMissing: false,
    ttl: sessionTtl,
    tableName: "sessions",
  });

  const sessionSettings: session.SessionOptions = {
    secret: process.env.SESSION_SECRET || "your-secret-key-here",
    resave: false,
    saveUninitialized: false,
    store: sessionStore,
    cookie: {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: sessionTtl,
    },
  };

  app.set("trust proxy", 1);
  app.use(session(sessionSettings));
  app.use(passport.initialize());
  app.use(passport.session());

  // Set up passport to use email/password login
  passport.use(
    new LocalStrategy(
      {
        usernameField: "email", // Use email instead of username
        passwordField: "password",
      },
      async (email, password, done) => {
        try {
          console.log("Login attempt for email:", email); // Debug: see who's trying to log in
          
          // Find user by email
          const user = await storage.getUserByEmail(email);
          if (!user) {
            console.log("No user found with email:", email); // Debug: user doesn't exist
            return done(null, false, { message: "Invalid email or password" });
          }
          
          console.log("Found user, checking password..."); // Debug: user exists
          
          // Check if password is correct
          const passwordMatch = await comparePasswords(password, user.password);
          if (!passwordMatch) {
            console.log("Password doesn't match for user:", email); // Debug: wrong password
            return done(null, false, { message: "Invalid email or password" });
          }
          
          console.log("Login successful for user:", email); // Debug: success!
          // User is valid, return user
          return done(null, user);
        } catch (error) {
          console.error("Login error:", error); // Debug: catch any errors
          return done(error);
        }
      }
    )
  );

  // Save user ID to session
  passport.serializeUser((user, done) => done(null, user.id));
  
  // Load user from session
  passport.deserializeUser(async (id: number, done) => {
    try {
      const user = await storage.getUser(id);
      done(null, user);
    } catch (error) {
      done(error);
    }
  });

  // Register route
  app.post("/api/register", async (req, res, next) => {
    try {
      const { email, password, firstName, lastName, username, isAuthor } = req.body;
      
      // Check if user already exists
      const existingUser = await storage.getUserByEmail(email);
      if (existingUser) {
        return res.status(400).json({ message: "User already exists" });
      }

      // Create user with hashed password
      const hashedPassword = await hashPassword(password);
      const user = await storage.createUser({
        email,
        password: hashedPassword,
        firstName,
        lastName,
        username,
        isAuthor: isAuthor || false,
      });

      // Log the user in
      req.login(user, (err) => {
        if (err) return next(err);
        res.status(201).json({ 
          id: user.id, 
          email: user.email, 
          firstName: user.firstName,
          lastName: user.lastName,
          username: user.username,
          isAuthor: user.isAuthor
        });
      });
    } catch (error) {
      console.error("Registration error:", error);
      res.status(500).json({ message: "Registration failed" });
    }
  });

  // Login route with better error handling
  app.post("/api/login", (req, res, next) => {
    console.log("Login request received for:", req.body.email); // Debug: see login attempts
    
    passport.authenticate("local", (err, user, info) => {
      if (err) {
        console.error("Passport error during login:", err); // Debug: catch passport errors
        return res.status(500).json({ message: "Login system error" });
      }
      
      if (!user) {
        console.log("Login failed:", info?.message || "Invalid credentials"); // Debug: login failure
        return res.status(401).json({ message: info?.message || "Invalid email or password" });
      }
      
      // User found, log them in
      req.logIn(user, (loginErr) => {
        if (loginErr) {
          console.error("Session login error:", loginErr); // Debug: session errors
          return res.status(500).json({ message: "Failed to establish session" });
        }
        
        console.log("Login successful for user:", user.email); // Debug: success
        res.json({ 
          id: user.id, 
          email: user.email, 
          firstName: user.firstName,
          lastName: user.lastName,
          username: user.username,
          isAuthor: user.isAuthor
        });
      });
    })(req, res, next);
  });

  // Logout routes (both GET and POST)
  app.get("/api/logout", (req, res, next) => {
    req.logout((err) => {
      if (err) return next(err);
      res.redirect("/auth");
    });
  });

  app.post("/api/logout", (req, res, next) => {
    req.logout((err) => {
      if (err) return next(err);
      res.sendStatus(200);
    });
  });

  // Get current user
  app.get("/api/user", (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    const user = req.user as User;
    res.json({ 
      id: user.id, 
      email: user.email, 
      firstName: user.firstName,
      lastName: user.lastName,
      username: user.username,
      isAuthor: user.isAuthor
    });
  });
}

// Authentication middleware
export const isAuthenticated = (req: any, res: any, next: any) => {
  if (req.isAuthenticated()) {
    return next();
  }
  res.status(401).json({ message: "Unauthorized" });
};