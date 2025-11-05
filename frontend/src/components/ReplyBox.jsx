import { useState } from "react";
import axios from "axios";

export default function ReplyBox({ postId, user, onClose, onRefresh }) {
  const [content, setContent] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content.trim()) return;

    setSubmitting(true);
    try {
      await axios.post(`/posts/${postId}/reply`, {
        author: user?.name || "Anonymous",
        content,
      });
      setContent("");
      onRefresh && (await onRefresh());
      onClose && onClose();
    } catch (err) {
      console.error("Failed to post reply:", err);
      alert("Failed to post reply — check console");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mt-3 space-y-3 bg-gray-50 p-4 rounded-md border">
      <p className="text-sm text-gray-600">Replying as <span className="font-semibold">{user?.name}</span></p>
      <textarea value={content} onChange={(e) => setContent(e.target.value)} placeholder="Write your reply..." className="w-full border rounded-md px-3 py-2 text-sm" rows={4} required />
      <div className="flex gap-2 justify-end">
        <button type="button" onClick={onClose} className="bg-gray-100 hover:bg-gray-200 px-3 py-1 rounded-md text-sm">Cancel</button>
        <button type="submit" className="bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1 rounded-md text-sm" disabled={submitting}>
          {submitting ? "Posting…" : "Post Reply"}
        </button>
      </div>
    </form>
  );
}
