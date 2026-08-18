"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Send, CornerDownRight } from "lucide-react";
import { useAuth } from "./Providers";
import { timeAgo } from "@/lib/utils";

type Comment = {
  _id: string;
  authorName: string;
  content: string;
  parentComment: string | null;
  createdAt: string;
};

export default function CommentSection({ requestId }: { requestId: string }) {
  const { user } = useAuth();
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [text, setText] = useState("");
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    const res = await fetch(`/api/requests/${requestId}/comments`, { cache: "no-store" });
    const data = await res.json();
    setComments(data.comments || []);
    setLoading(false);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [requestId]);

  const tree = useMemo(() => {
    const roots = comments.filter((c) => !c.parentComment);
    const childrenOf = (id: string) => comments.filter((c) => c.parentComment === id);
    return { roots, childrenOf };
  }, [comments]);

  const submit = async () => {
    if (!text.trim()) return;
    if (!user) {
      setError("Sign in to comment.");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      const res = await fetch(`/api/requests/${requestId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: text.trim(), parentComment: replyTo }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to post comment");
      setText("");
      setReplyTo(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to post comment");
    } finally {
      setSubmitting(false);
    }
  };

  const renderComment = (c: Comment, depth = 0) => (
    <div key={c._id} className={depth > 0 ? "ml-6 border-l border-white/10 pl-4 sm:ml-9" : ""}>
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass rounded-xl p-3.5"
      >
        <div className="mb-1 flex items-center gap-2 text-xs text-white/45">
          <span className="font-semibold text-white/80">{c.authorName}</span>
          <span>·</span>
          <span>{timeAgo(c.createdAt)}</span>
        </div>
        <p className="whitespace-pre-wrap text-sm text-white/85">{c.content}</p>
        <button
          onClick={() => setReplyTo(c._id)}
          className="btn-tap mt-2 flex items-center gap-1 text-xs font-medium text-brand-cyan/80 hover:text-brand-cyan"
        >
          <CornerDownRight size={12} /> Reply
        </button>
      </motion.div>
      <div className="mt-2 space-y-2">
        {tree.childrenOf(c._id).map((child) => renderComment(child, depth + 1))}
      </div>
    </div>
  );

  return (
    <div className="space-y-4">
      <h2 className="font-display text-lg font-semibold">Discussion ({comments.length})</h2>

      <div className="glass rounded-xl2 p-3.5">
        {replyTo && (
          <div className="mb-2 flex items-center justify-between rounded-lg bg-white/5 px-3 py-1.5 text-xs text-white/60">
            Replying to a comment
            <button onClick={() => setReplyTo(null)} className="text-white/40 hover:text-white">
              Cancel
            </button>
          </div>
        )}
        <div className="flex items-end gap-2">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={user ? "Share your thoughts..." : "Sign in to join the discussion"}
            disabled={!user}
            rows={2}
            className="flex-1 resize-none rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm outline-none placeholder:text-white/35 focus:border-brand-violet/60 disabled:opacity-50"
          />
          <button
            onClick={submit}
            disabled={submitting || !text.trim()}
            className="btn-tap flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-violet to-brand-indigo shadow-glow disabled:opacity-40"
            aria-label="Post comment"
          >
            <Send size={17} />
          </button>
        </div>
        {error && <p className="mt-2 text-xs text-rose-400">{error}</p>}
      </div>

      {loading ? (
        <div className="animate-pulse space-y-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-16 rounded-xl bg-white/5" />
          ))}
        </div>
      ) : tree.roots.length === 0 ? (
        <p className="py-8 text-center text-sm text-white/40">
          No comments yet. Be the first to say something.
        </p>
      ) : (
        <div className="space-y-3">{tree.roots.map((c) => renderComment(c))}</div>
      )}
    </div>
  );
}
