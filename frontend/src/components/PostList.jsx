import { useState, useMemo } from "react";
import PostCard from "./PostCard";

function highlight(text, query) {
  if (!query) return text;
  const parts = text.split(new RegExp(`(${query})`, "gi"));
  return parts.map((part, i) =>
    part.toLowerCase() === query.toLowerCase() ? <mark key={i} className="bg-yellow-200 text-slate-800">{part}</mark> : part
  );
}

export default function PostList({ posts, onSelect, onRefresh, loading }) {
  const [query, setQuery] = useState("");

  const filteredPosts = useMemo(() => {
    if (!query.trim()) return posts;
    const q = query.toLowerCase();
    return posts.filter(
      (p) =>
        p.title?.toLowerCase().includes(q) ||
        p.content?.toLowerCase().includes(q) ||
        p.author?.toLowerCase().includes(q)
    );
  }, [query, posts]);

  if (loading) return <div className="text-center text-gray-500 mt-10 animate-pulse">Loading posts...</div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-slate-800">Recent Posts</h2>
        <button onClick={onRefresh} className="text-sm bg-gray-100 hover:bg-gray-200 px-3 py-1 rounded-md">Refresh</button>
      </div>

      <div className="mb-6 relative">
        <input type="text" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search posts..." className="w-full border border-gray-300 rounded-md px-4 py-2 text-sm focus:ring-2 focus:ring-emerald-400" />
        {query && <button onClick={() => setQuery("")} className="absolute right-3 top-2 text-gray-400 hover:text-gray-600 text-lg">×</button>}
      </div>

      {filteredPosts.length === 0 ? (
        <div className="text-center text-gray-500 italic">No posts found matching “{query}”</div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {filteredPosts.map((p) => (
            <PostCard key={p._id} post={p} onSelect={onSelect} onRefresh={onRefresh} highlight={highlight} query={query} />
          ))}
        </div>
      )}
    </div>
  );
}
