import express from "express";
import Post from "../models/Post.js";

const router = express.Router();

router.post("/", async (req, res) => {
  try {
    const { title, content, author } = req.body;
    if (!title || !content) return res.status(400).json({ msg: "Title and content required" });

    const post = new Post({ title, content, author });
    await post.save();

    const io = req.app.get("io");
    if (io) io.emit("postCreated", post);

    res.status(201).json(post);
  } catch (err) {
    console.error("Create post error:", err);
    res.status(500).json({ msg: "Server error" });
  }
});

router.get("/", async (req, res) => {
  try {
    const { sort, q } = req.query;
    const sortOpt = sort === "votes" ? { votes: -1, createdAt: -1 } : { createdAt: -1 };

    let filter = {};
    if (q) filter = { $text: { $search: q } };

    const posts = await Post.find(filter).sort(sortOpt).lean();

    const compact = posts.map((p) => ({
      _id: p._id,
      title: p.title,
      content: p.content,
      author: p.author,
      votes: p.votes,
      repliesCount: (p.replies && p.replies.length) || 0,
      answered: p.answered,
      createdAt: p.createdAt,
    }));

    res.json(compact);
  } catch (err) {
    console.error("List posts error:", err);
    res.status(500).json({ msg: "Server error" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ msg: "Post not found" });
    res.json(post);
  } catch (err) {
    console.error("Get post error:", err);
    res.status(500).json({ msg: "Server error" });
  }
});

router.post("/:id/reply", async (req, res) => {
  try {
    const { content, author } = req.body;
    if (!content || !content.trim()) return res.status(400).json({ msg: "Reply content required" });

    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ msg: "Post not found" });

    post.replies.push({ content, author: author || "Anonymous" });
    await post.save();

    const io = req.app.get("io");
    if (io) io.emit("replyAdded", { postId: post._id, reply: post.replies[post.replies.length - 1] });

    res.json(post);
  } catch (err) {
    console.error("Add reply error:", err);
    res.status(500).json({ msg: "Server error" });
  }
});

router.post("/:id/upvote", async (req, res) => {
  try {
    const post = await Post.findByIdAndUpdate(req.params.id, { $inc: { votes: 1 } }, { new: true });
    if (!post) return res.status(404).json({ msg: "Post not found" });

    const io = req.app.get("io");
    if (io) io.emit("postUpvoted", { postId: post._id, votes: post.votes });

    res.json({ votes: post.votes, postId: post._id });
  } catch (err) {
    console.error("Upvote error:", err);
    res.status(500).json({ msg: "Server error" });
  }
});

router.post("/:id/mark", async (req, res) => {
  try {
    const { answered } = req.body;
    const post = await Post.findByIdAndUpdate(req.params.id, { answered: !!answered }, { new: true });
    if (!post) return res.status(404).json({ msg: "Post not found" });

    const io = req.app.get("io");
    if (io) io.emit("postMarked", { postId: post._id, answered: post.answered });

    res.json({ answered: post.answered });
  } catch (err) {
    console.error("Mark answered error:", err);
    res.status(500).json({ msg: "Server error" });
  }
});

export default router;
