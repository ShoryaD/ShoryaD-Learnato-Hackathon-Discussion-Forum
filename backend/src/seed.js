import mongoose from "mongoose";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import Post from "./models/Post.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, "../.env") });

const MONGO = process.env.MONGO_URI || "mongodb://localhost:27017/learnato_forum";

async function seed() {
  try {
    console.log("Connecting to MongoDB...");
    await mongoose.connect(MONGO);
    console.log("Connected to MongoDB");

    await Post.deleteMany({});
    console.log("Cleared old posts");

    const posts = [
      {
        title: "How to deploy Node.js on Cloud Run?",
        content: "What are the steps to deploy Node.js on Google Cloud Run?",
        author: "Rohan",
        votes: 5,
        replies: [
          { content: "Use gcloud CLI and enable Cloud Build.", author: "Amit" },
          { content: "Make sure Dockerfile exposes correct port.", author: "Priya" },
        ],
      },
      {
        title: "Best way to structure React components?",
        content: "Looking for best folder structure for a medium sized React app.",
        author: "Kavita",
        votes: 3,
        replies: [
          { content: "Group components by feature, not type.", author: "Ravi" },
          { content: "Use index.js in folders for cleaner imports.", author: "Anita" },
        ],
      },
      {
        title: "Socket.io or plain WebSocket?",
        content: "Which one is simpler for implementing live updates in a chat app?",
        author: "Dev",
        votes: 2,
        replies: [
          { content: "Socket.io has more built-in features and reconnection logic.", author: "Meena" },
        ],
      },
      {
        title: "How to secure Express API routes?",
        content: "What’s the best way to handle authentication in Node.js?",
        author: "Suresh",
        votes: 4,
      },
      {
        title: "Understanding useEffect dependencies",
        content: "Can someone explain how dependency arrays work in React’s useEffect hook?",
        author: "Anjali",
        votes: 3,
      },
    ];

    await Post.insertMany(posts);
    console.log(`Seeded ${posts.length} posts successfully.`);
    process.exit(0);
  } catch (err) {
    console.error("Seeding failed:", err);
    process.exit(1);
  }
}

seed();
