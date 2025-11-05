import { useState } from "react";
import axios from "axios";

export default function NewPostForm({ onClose, onPostCreated, user }) {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    setSubmitting(true);
    try {
      await axios.post("/posts", { title, content, author: user?.name || "Anonymous" });
      onPostCreated && onPostCreated();
    } catch (err) {
      console.error("Create post failed", err);
      alert("Failed to create post");
    } finally {
      setSubmitting(false);
      onClose && onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
      <div className="absolute inset-0 bg-black/40" onClick={() => !submitting && onClose && onClose()} />
      <div className="relative bg-white rounded-lg shadow-lg w-full max-w-xl p-6 z-10">
        <h3 className="text-lg font-semibold text-slate-800 mb-3">Create a new post</h3>
        <form onSubmit={handleSubmit} className="space-y-3">
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Title" required className="w-full border px-3 py-2 rounded-md text-sm" />
          <textarea value={content} onChange={(e) => setContent(e.target.value)} placeholder="Content" required rows={5} className="w-full border px-3 py-2 rounded-md text-sm" />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => onClose && onClose()} className="bg-gray-100 px-3 py-1 rounded-md" disabled={submitting}>Cancel</button>
            <button type="submit" className="bg-emerald-600 text-white px-3 py-1 rounded-md" disabled={submitting}>{submitting ? "Posting…" : "Post"}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
