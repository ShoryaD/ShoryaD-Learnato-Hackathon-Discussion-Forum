import express from "express";
import Post from "../models/Post.js";
import stringSimilarity from "string-similarity";

const router = express.Router();

router.post("/similar", async (req, res) => {
  try {
    const { postId } = req.body;
    const post = await Post.findById(postId);
    if (!post) return res.status(404).json({ error: "Post not found" });

    const allPosts = await Post.find({ _id: { $ne: post._id } });

    const currentText = (post.title + " " + post.content).toLowerCase();

    const scored = allPosts.map((p) => {
      const text = (p.title + " " + p.content).toLowerCase();
      const score = stringSimilarity.compareTwoStrings(currentText, text);
      return { post: p, score };
    });

    const suggestions = scored
      .filter((s) => s.score > 0.1)
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
      .map((s) => ({
        title: s.post.title,
        reason: `Similarity score: ${(s.score * 100).toFixed(1)}%`,
      }));

    res.json({ suggestions });
  } catch (err) {
    console.error("/ai/similar error:", err);
    res.status(500).json({ error: "Failed to find similar posts" });
  }
});

router.post("/summarize", async (req, res) => {
  try {
    const { postId } = req.body;
    const post = await Post.findById(postId);
    if (!post) return res.status(404).json({ error: "Post not found" });

    const replies = post.replies || [];
    let summary;
    if (replies.length > 0) {
      const combined = replies.map((r) => r.content).join(" ");
      summary =
        combined.length > 150 ? combined.slice(0, 150) + "..." : combined;
    } else {
      summary =
        post.content.length > 150
          ? post.content.slice(0, 150) + "..."
          : post.content;
    }

    const words = (post.title + " " + post.content)
      .toLowerCase()
      .replace(/[^\w\s]/g, "")
      .split(/\s+/)
      .filter((w) => w.length > 4);

    const freq = {};
    for (const word of words) freq[word] = (freq[word] || 0) + 1;

    const takeaways = Object.keys(freq)
      .sort((a, b) => freq[b] - freq[a])
      .slice(0, 3);

    res.json({
      summary,
      takeaways: takeaways.length ? takeaways : ["discussion", "question", "topic"],
    });
  } catch (err) {
    console.error("/ai/summarize error:", err);
    res.status(500).json({ error: "Failed to summarize post" });
  }
});

export default router;
