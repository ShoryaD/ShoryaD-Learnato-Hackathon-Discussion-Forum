import express from "express";
import http from "http";
import { Server as IOServer } from "socket.io";
import mongoose from "mongoose";
import cors from "cors";
import morgan from "morgan";
import dotenv from "dotenv";
import session from "express-session";
import passport from "passport";
import path from "path";
import { fileURLToPath } from "url";

import postsRouter from "./routes/posts.js";
import aiRouter from "./routes/ai.js";
import "./auth/google.js";
import "./auth/github.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, "../.env") });

const app = express();
const server = http.createServer(app);

const isProd = process.env.NODE_ENV === "production";

const FRONTEND_URL = isProd
  ? "https://learnato-discussion-forum-rouge.vercel.app"
  : "http://localhost:5173";

// -----------------------------
// ✅ Socket.io Configuration
// -----------------------------
const io = new IOServer(server, {
  cors: {
    origin: [FRONTEND_URL],
    methods: ["GET", "POST", "PUT", "PATCH"],
    credentials: true,
  },
});
app.set("io", io);

// -----------------------------
// ✅ Middleware
// -----------------------------
app.use(
  cors({
    origin: [FRONTEND_URL],
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH"],
  })
);

app.use(express.json());
app.use(morgan("dev"));
app.set("trust proxy", 1); // ✅ Required for Render or any proxy

// -----------------------------
// ✅ Session Configuration (Fixed for cross-domain)
// -----------------------------
app.use(
  session({
    secret: process.env.SESSION_SECRET || "learnato_secret",
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: isProd, // only use secure cookies in production (HTTPS)
      sameSite: isProd ? "none" : "lax", // cross-site cookies
      maxAge: 1000 * 60 * 60 * 24 * 7, // 7 days
    },
  })
);

app.use(passport.initialize());
app.use(passport.session());

// -----------------------------
// ✅ Routes
// -----------------------------
app.get("/", (req, res) =>
  res.json({ ok: true, service: "learnato-forum-backend" })
);

// ----- GOOGLE AUTH -----
app.get(
  "/auth/google",
  passport.authenticate("google", { scope: ["profile", "email"] })
);

app.get(
  "/auth/google/callback",
  passport.authenticate("google", { failureRedirect: "/" }),
  (req, res) => {
    console.log("✅ Google login successful:", req.user);
    res.redirect(FRONTEND_URL);
  }
);

// ----- GITHUB AUTH -----
app.get(
  "/auth/github",
  passport.authenticate("github", { scope: ["user:email"] })
);

app.get(
  "/auth/github/callback",
  passport.authenticate("github", { failureRedirect: "/" }),
  (req, res) => {
    console.log("✅ GitHub login successful:", req.user);
    res.redirect(FRONTEND_URL);
  }
);

// ----- LOGOUT -----
app.get("/auth/logout", (req, res, next) => {
  req.logout((err) => {
    if (err) return next(err);
    res.json({ message: "Logged out successfully" });
  });
});

// ----- FETCH CURRENT USER -----
app.get("/auth/user", (req, res) => res.json(req.user || null));

// ----- Other Routes -----
app.use("/posts", postsRouter);
app.use("/ai", aiRouter);

// -----------------------------
// ✅ Socket.io Events
// -----------------------------
io.on("connection", (socket) => {
  console.log("🔌 Client connected:", socket.id);
  socket.on("disconnect", () => {
    console.log("Client disconnected:", socket.id);
  });
});

// -----------------------------
// ✅ MongoDB + Server Start
// -----------------------------
const PORT = process.env.PORT || 5000;
const MONGO = process.env.MONGO_URI || "mongodb://mongo:27017/learnato_forum";

mongoose
  .connect(MONGO)
  .then(() => {
    console.log("✅ Connected to MongoDB");
    server.listen(PORT, () =>
      console.log(
        `🚀 Server running on port ${PORT} (${isProd ? "production" : "development"})`
      )
    );
  })
  .catch((err) => {
    console.error("❌ MongoDB connection error:", err);
    process.exit(1);
  });

// -----------------------------
// 🧩 Optional Debug Route (for testing session persistence)
// -----------------------------
app.get("/debug/session", (req, res) => {
  res.json({
    user: req.user || null,
    session: req.session || {},
  });
});
