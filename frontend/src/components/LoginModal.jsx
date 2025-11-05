import { useState } from "react";

export default function LoginModal({ onLogin }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  // 👇 Detect environment automatically
  const API_BASE =
    import.meta.env.VITE_API_BASE ||
    (window.location.hostname === "localhost"
      ? "http://localhost:5000"
      : "https://learnato-forum-api.onrender.com");

  const handleLogin = () => {
    if (!name.trim()) return alert("Please enter your name");
    const user = { name, email };
    localStorage.setItem("user", JSON.stringify(user));
    onLogin(user);
  };

  const handleOAuth = (provider) => {
    window.location.href = `${API_BASE}/auth/${provider}`;
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center px-4">
      <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-sm">
        <h2 className="text-xl font-bold text-center mb-4 text-emerald-700">
          Welcome to Learnato Forum
        </h2>
        <p className="text-sm text-gray-600 mb-4 text-center">
          Sign in to start posting and replying
        </p>

        <button
          onClick={() => handleOAuth("google")}
          className="w-full border border-gray-300 rounded-md px-4 py-2 flex items-center justify-center gap-2 mb-3 hover:bg-gray-100"
        >
          <img
            src="https://developers.google.com/identity/images/g-logo.png"
            alt="Google"
            className="w-4 h-4"
          />
          Continue with Google
        </button>

        <button
          onClick={() => handleOAuth("github")}
          className="bg-gray-800 hover:bg-gray-900 text-white w-full py-2 rounded-md font-medium flex items-center justify-center gap-2 mb-3"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="currentColor"
            className="w-5 h-5"
          >
            <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.09 3.29 9.41 7.86 10.94.58.1.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.69-3.88-1.54-3.88-1.54-.53-1.35-1.3-1.71-1.3-1.71-1.06-.73.08-.72.08-.72 1.17.08 1.78 1.21 1.78 1.21 1.04 1.78 2.73 1.26 3.4.96.1-.75.41-1.26.75-1.55-2.55-.29-5.23-1.27-5.23-5.64 0-1.25.45-2.26 1.19-3.06-.12-.29-.52-1.46.11-3.04 0 0 .97-.31 3.18 1.17a11.03 11.03 0 0 1 5.8 0c2.2-1.48 3.17-1.17 3.17-1.17.64 1.58.24 2.75.12 3.04.74.8 1.18 1.81 1.18 3.06 0 4.38-2.68 5.35-5.24 5.63.42.36.8 1.08.8 2.19 0 1.58-.02 2.86-.02 3.25 0 .31.21.67.8.55A10.98 10.98 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z" />
          </svg>
          Continue with GitHub
        </button>

        <div className="flex items-center my-3">
          <hr className="flex-1 border-gray-300" />
          <span className="px-2 text-xs text-gray-400">or</span>
          <hr className="flex-1 border-gray-300" />
        </div>

        <div className="space-y-3">
          <input
            type="text"
            className="border rounded w-full p-2 text-sm"
            placeholder="Your Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <input
            type="email"
            className="border rounded w-full p-2 text-sm"
            placeholder="Email (optional)"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <button
            onClick={handleLogin}
            className="bg-emerald-600 hover:bg-emerald-700 text-white w-full py-2 rounded-md font-medium"
          >
            Continue
          </button>
        </div>

        <p className="text-xs text-gray-400 mt-3 text-center">
          By continuing, you agree to our community guidelines.
        </p>
      </div>
    </div>
  );
}
