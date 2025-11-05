import { useEffect, useState } from "react";
import axios from "axios";
import { io } from "socket.io-client";
import PostList from "./components/PostList";
import PostDetail from "./components/PostDetail";
import NewPostForm from "./components/NewPostForm";
import LoginModal from "./components/LoginModal";

const API_BASE =
  import.meta.env.VITE_API_BASE ||
  (window.location.hostname === "localhost"
    ? "http://localhost:5000"
    : "https://learnato-forum-api.onrender.com");

axios.defaults.baseURL = API_BASE;
axios.defaults.withCredentials = true;

export default function App() {
  const [user, setUser] = useState(null);
  const [checkingUser, setCheckingUser] = useState(true);
  const [posts, setPosts] = useState([]);
  const [selectedPost, setSelectedPost] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const saved = localStorage.getItem("user");
    if (saved) setUser(JSON.parse(saved));

    axios
      .get("/auth/user")
      .then((r) => {
        if (r.data) {
          setUser(r.data);
          localStorage.setItem("user", JSON.stringify(r.data));
        }
      })
      .catch(() => {})
      .finally(() => setCheckingUser(false));
  }, []);

  const startProgress = () => {
    setProgress(0);
    let value = 0;
    const t = setInterval(() => {
      value += Math.random() * 20;
      if (value >= 95) {
        clearInterval(t);
        value = 95;
      }
      setProgress(value);
    }, 120);
    return t;
  };
  const finishProgress = () => {
    setProgress(100);
    setTimeout(() => setProgress(0), 350);
  };

  const fetchPosts = async () => {
    const timer = startProgress();
    try {
      setLoading(true);
      const res = await axios.get("/posts?sort=votes");
      setPosts(res.data || []);
    } catch (err) {
      console.error("Failed to fetch posts", err);
    } finally {
      clearInterval(timer);
      setLoading(false);
      finishProgress();
    }
  };

  useEffect(() => {
    fetchPosts();
    const socket = io(API_BASE, { transports: ["websocket", "polling"] });

    socket.on("postCreated", fetchPosts);
    socket.on("replyAdded", fetchPosts);
    socket.on("postUpvoted", fetchPosts);
    socket.on("postMarked", fetchPosts);

    return () => {
      socket.disconnect();
    };
  }, []);

  const fetchPostDetail = async (id) => {
    try {
      const res = await axios.get(`/posts/${id}`);
      return res.data;
    } catch (err) {
      console.error("Failed to fetch detail", err);
      return null;
    }
  };

  const openPost = async (id) => {
    const post = await fetchPostDetail(id);
    if (post) {
      setSelectedPost(post);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const backToList = () => {
    setSelectedPost(null);
    fetchPosts();
  };

  const handleLogout = () => {
    axios.get("/auth/logout").catch(() => {}).finally(() => {
      localStorage.removeItem("user");
      setUser(null);
    });
  };

  if (checkingUser) return null;

  if (!user) {
    return <LoginModal onLogin={(u) => { setUser(u); localStorage.setItem("user", JSON.stringify(u)); }} />;
  }

  return (
    <div className="min-h-screen bg-gray-50 relative overflow-x-hidden">
      <div
        className={`fixed top-0 left-0 h-[3px] bg-emerald-600 z-50 transition-all`}
        style={{ width: `${progress}%`, opacity: progress > 0 ? 1 : 0 }}
      />
      <div className="max-w-5xl mx-auto p-4 sm:p-6">
        <header className="flex flex-wrap items-center justify-between mb-6 gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-emerald-700">Learnato Discussion Forum</h1>
            <p className="text-sm text-gray-500 mt-1">Empower learning through conversation.</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-600">Hi, <strong>{user.name}</strong></span>
            <button onClick={() => setShowForm(true)} className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-2 rounded-md text-sm">
              + New Post
            </button>
            <button onClick={handleLogout} className="text-sm text-gray-500 hover:text-gray-700 underline">Logout</button>
          </div>
        </header>

        {showForm && (
          <NewPostForm user={user} onClose={() => setShowForm(false)} onPostCreated={() => { setShowForm(false); fetchPosts(); }} />
        )}

        <main>
          {!selectedPost ? (
            <PostList posts={posts} onSelect={openPost} onRefresh={fetchPosts} loading={loading} />
          ) : (
            <PostDetail
              post={selectedPost}
              user={user}
              onBack={backToList}
              onRefresh={async () => {
                const updated = await fetchPostDetail(selectedPost._id);
                if (updated) setSelectedPost(updated);
                fetchPosts();
              }}
            />
          )}
        </main>
      </div>
    </div>
  );
}
