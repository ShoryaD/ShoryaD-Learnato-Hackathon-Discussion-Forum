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

const io = new IOServer(server, {
  cors: {
    origin: [
      "http://localhost:5173",
      "https://learnato-discussion-forum-rouge.vercel.app"
    ],
    methods: ["GET", "POST", "PUT", "PATCH"],
    credentials: true,
  },
});
app.set("io", io);

app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "https://learnato-discussion-forum-rouge.vercel.app"
    ],
    credentials: true,
  })
);

app.use(express.json());
app.use(morgan("dev"));
app.use(
  session({
    secret: process.env.SESSION_SECRET || "learnato_secret",
    resave: false,
    saveUninitialized: false,
  })
);
app.use(passport.initialize());
app.use(passport.session());

const FRONTEND_URL =
  process.env.FRONTEND_URL ||
  "http://localhost:5173";

app.get("/", (req, res) =>
  res.json({ ok: true, service: "learnato-forum-backend" })
);

app.get(
  "/auth/google",
  passport.authenticate("google", { scope: ["profile", "email"] })
);

app.get(
  "/auth/google/callback",
  passport.authenticate("google", { failureRedirect: "/" }),
  (req, res) => {
    console.log("Google login successful:", req.user);
    res.redirect(FRONTEND_URL);
  }
);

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

app.get("/auth/logout", (req, res, next) => {
  req.logout((err) => {
    if (err) return next(err);
    res.json({ message: "Logged out successfully" });
  });
});

app.get("/auth/user", (req, res) => res.json(req.user || null));

app.use("/posts", postsRouter);
app.use("/ai", aiRouter);

io.on("connection", (socket) => {
  console.log("🔌 Client connected:", socket.id);
  socket.on("disconnect", () => {
    console.log("Client disconnected:", socket.id);
  });
});

const PORT = process.env.PORT || 5000;
const MONGO = process.env.MONGO_URI || "mongodb://mongo:27017/learnato_forum";

mongoose
  .connect(MONGO)
  .then(() => {
    console.log("✅ Connected to MongoDB");
    server.listen(PORT, () =>
      console.log(`Server running on port ${PORT}`)
    );
  })
  .catch((err) => {
    console.error("MongoDB connection error:", err);
    process.exit(1);
  });
