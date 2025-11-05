import mongoose from "mongoose";

const ReplySchema = new mongoose.Schema(
  {
    content: { type: String, required: true },
    author: { type: String, default: "Anonymous" },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const PostSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  content: { type: String, required: true, trim: true },
  author: { type: String, default: "Anonymous" },
  votes: { type: Number, default: 0 },
  replies: { type: [ReplySchema], default: [] },
  answered: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
});

PostSchema.index({ title: "text", content: "text" });

export default mongoose.model("Post", PostSchema);
