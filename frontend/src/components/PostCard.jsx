import axios from "axios";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:5000";

export default function PostCard({ post, onSelect, onRefresh, highlight, query }) {
  const handleUpvote = async (e) => {
    e.stopPropagation();
    await axios.post(`${API_BASE}/posts/${post._id}/upvote`);
    onRefresh && onRefresh();
  };

  return (
    <div
      className="bg-white p-4 rounded-lg shadow hover:shadow-md cursor-pointer transition"
      onClick={() => onSelect(post._id)}
    >
      <div className="flex justify-between items-center mb-2">
        <h2 className="text-lg font-semibold">
          {highlight(post.title, query)}
        </h2>
        <button
          onClick={handleUpvote}
          className="text-sm bg-emerald-50 hover:bg-emerald-100 px-3 py-1 rounded-md"
        >
          upvote {post.votes}
        </button>
      </div>

      <p className="text-gray-600 mb-2 text-sm">
        {highlight(post.content.slice(0, 120), query)}...
      </p>

      <div className="text-xs text-gray-500">
        By {highlight(post.author, query)} • {post.repliesCount || post.replies?.length || 0} replies
      </div>

      {post.answered && (
        <span className="inline-block mt-2 px-2 py-1 text-xs bg-green-100 text-green-700 rounded">
          Answered
        </span>
      )}
    </div>
  );
}
