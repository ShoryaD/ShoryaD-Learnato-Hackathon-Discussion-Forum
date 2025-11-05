import { useEffect, useState } from "react";
import axios from "axios";
import ReplyBox from "./ReplyBox";

export default function PostDetail({ post, user, onBack, onRefresh }) {
  const [localPost, setLocalPost] = useState(post);
  const [replyOpen, setReplyOpen] = useState(false);
  const [voting, setVoting] = useState(false);

  const [aiSummary, setAiSummary] = useState(null);
  const [aiSimilar, setAiSimilar] = useState([]);
  const [loadingAI, setLoadingAI] = useState(false);

  useEffect(() => {
    setLocalPost(post);
    if (post?._id) fetchAIData(post._id);
  }, [post]);

  const fetchAIData = async (id) => {
    setLoadingAI(true);
    try {
      const [summaryRes, similarRes] = await Promise.all([
        axios.post(`/ai/summarize`, { postId: id }),
        axios.post(`/ai/similar`, { postId: id }),
      ]);
      setAiSummary(summaryRes.data);
      setAiSimilar(similarRes.data.suggestions || []);
    } catch (err) {
      console.error("AI Assistant error:", err);
    } finally {
      setLoadingAI(false);
    }
  };

  const upvote = async () => {
    if (voting) return;
    setVoting(true);
    try {
      await axios.post(`/posts/${localPost._id}/upvote`);
      const r = await axios.get(`/posts/${localPost._id}`);
      setLocalPost(r.data);
      onRefresh && onRefresh();
    } catch (err) {
      console.error("Upvote failed", err);
    } finally {
      setVoting(false);
    }
  };

  const toggleMark = async () => {
    try {
      await axios.post(`/posts/${localPost._id}/mark`, {
        answered: !localPost.answered,
      });
      const r = await axios.get(`/posts/${localPost._id}`);
      setLocalPost(r.data);
      onRefresh && onRefresh();
    } catch (err) {
      console.error("Mark failed", err);
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      <button
        onClick={onBack}
        className="text-sm text-emerald-600 mb-4 hover:underline"
      >
        ← Back to list
      </button>

      <div className="bg-white rounded-xl shadow p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <h2 className="text-2xl font-bold">{localPost.title}</h2>
            <p className="text-gray-700 mt-2">{localPost.content}</p>
            <div className="text-xs text-gray-500 mt-3">
              By {localPost.author || "Anonymous"}
            </div>
          </div>

          <div className="flex flex-col items-end gap-3">
            <button
              onClick={upvote}
              className="bg-emerald-50 text-emerald-700 px-3 py-1 rounded-md"
            >
              upvote{localPost.votes ?? 0}
            </button>

            <button
              onClick={toggleMark}
              className={`px-3 py-1 rounded-md text-sm ${
                localPost.answered
                  ? "bg-yellow-100 text-yellow-800"
                  : "bg-green-50 text-green-700"
              }`}
            >
              {localPost.answered ? "Unmark Answered" : "Mark as Answered"}
            </button>
          </div>
        </div>

        <section className="mt-6 border-t pt-4">
          <h3 className="text-lg font-semibold mb-2">Replies</h3>
          {Array.isArray(localPost.replies) && localPost.replies.length > 0 ? (
            <div className="space-y-3">
              {localPost.replies.map((r, idx) => (
                <div
                  key={r._id ?? idx}
                  className="bg-slate-50 p-3 rounded-md border border-gray-100"
                >
                  <p className="text-gray-700">{r.content}</p>
                  <div className="text-xs text-gray-500 mt-1">
                    — {r.author || "Anonymous"}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500">
              No replies yet — be the first to reply.
            </p>
          )}

          {replyOpen ? (
            <div className="mt-4">
              <ReplyBox
                postId={localPost._id}
                user={user}
                onClose={() => setReplyOpen(false)}
                onRefresh={async () => {
                  const r = await axios.get(`/posts/${localPost._id}`);
                  if (r.data) setLocalPost(r.data);
                  onRefresh && onRefresh();
                  fetchAIData(localPost._id);
                }}
              />
            </div>
          ) : (
            <div className="mt-4">
              <button
                onClick={() => setReplyOpen(true)}
                className="bg-emerald-600 text-white px-4 py-2 rounded-md"
              >
                Add Reply
              </button>
            </div>
          )}
        </section>

        <section className="mt-8 border-t pt-5">
          <h3 className="text-lg font-semibold text-emerald-700 mb-3">
            Discussion Summary
          </h3>

          {loadingAI ? (
            <p className="text-sm text-gray-500">Analyzing discussion...</p>
          ) : (
            <>
              <div className="mt-2">
                <h4 className="font-medium text-gray-800">Summary:</h4>
                <p className="text-gray-700 text-sm mt-1">
                  {aiSummary?.summary || "No summary available yet."}
                </p>
              </div>

              {aiSummary?.takeaways?.length > 0 && (
                <div className="mt-3">
                  <h4 className="font-medium text-gray-800">Key Takeaways:</h4>
                  <ul className="list-disc ml-6 text-sm text-gray-700 mt-1">
                    {aiSummary.takeaways.map((t, i) => (
                      <li key={i}>{t}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="mt-4">
                <h4 className="font-medium text-gray-800">Similar Posts:</h4>
                {aiSimilar.length > 0 ? (
                  <ul className="list-disc ml-6 text-sm text-gray-700 mt-1">
                    {aiSimilar.map((s, i) => (
                      <li key={i}>
                        {s.title}{" "}
                        <span className="text-xs text-gray-400">
                          — {s.reason}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-gray-500">
                    No similar discussions found.
                  </p>
                )}
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
