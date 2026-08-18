"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowUp, Link2, Send, MessageCircleMore, ExternalLink, Check } from "lucide-react";
import StatusBadge from "@/components/StatusBadge";
import CommentSection from "@/components/CommentSection";
import AdBanner from "@/components/AdBanner";
import { useAuth } from "@/components/Providers";
import { timeAgo, RequestStatus } from "@/lib/utils";

type RequestDetail = {
  _id: string;
  shortId: string;
  title: string;
  description: string;
  category: string;
  tags: string[];
  mediaLinks: string[];
  status: RequestStatus;
  upvotes: string[];
  upvoteCount: number;
  commentCount: number;
  authorName: string;
  createdAt: string;
};

export default function RequestDetailPage() {
  const params = useParams<{ id: string }>();
  const { user } = useAuth();
  const [item, setItem] = useState<RequestDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const res = await fetch(`/api/requests/${params.id}`, { cache: "no-store" });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Request not found.");
    } else {
      setItem(data.request);
    }
    setLoading(false);
  }, [params.id]);

  useEffect(() => {
    load();
  }, [load]);

  const shareUrl =
    typeof window !== "undefined" ? `${window.location.origin}/request/${params.id}` : "";

  const handleUpvote = async () => {
    if (!user) {
      window.location.href = "/login";
      return;
    }
    const res = await fetch(`/api/requests/${params.id}/upvote`, { method: "POST" });
    const data = await res.json();
    if (!res.ok || !item) return;
    setItem({ ...item, upvoteCount: data.upvoteCount });
  };

  const copyLink = async () => {
    await navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const upvoted = !!(user && item?.upvotes?.includes(user.id));

  if (loading) {
    return (
      <div className="mx-auto max-w-2xl animate-pulse space-y-4 px-4 py-8">
        <div className="h-40 rounded-xl2 bg-white/5" />
        <div className="h-24 rounded-xl2 bg-white/5" />
      </div>
    );
  }

  if (error || !item) {
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center">
        <p className="text-white/50">{error || "Request not found."}</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 pb-4 sm:px-6">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="glass glow-ring rounded-xl2 p-5 sm:p-7">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <StatusBadge status={item.status} />
          <span className="rounded-full bg-white/5 px-2.5 py-1 text-xs text-white/60">{item.category}</span>
        </div>

        <h1 className="mb-2 font-display text-2xl font-bold leading-tight sm:text-3xl">{item.title}</h1>

        <div className="mb-5 flex items-center gap-2 text-sm text-white/45">
          <span>by {item.authorName}</span>
          <span>·</span>
          <span>{timeAgo(item.createdAt)}</span>
        </div>

        <p className="mb-5 whitespace-pre-wrap text-sm leading-relaxed text-white/80 sm:text-[15px]">
          {item.description}
        </p>

        {item.tags.length > 0 && (
          <div className="mb-5 flex flex-wrap gap-1.5">
            {item.tags.map((t) => (
              <span key={t} className="rounded-md bg-white/5 px-2.5 py-1 text-xs text-white/50">
                #{t}
              </span>
            ))}
          </div>
        )}

        {item.mediaLinks.length > 0 && (
          <div className="mb-6 space-y-2">
            {item.mediaLinks.map((l) => (
              <a
                key={l}
                href={l}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 rounded-lg bg-white/5 px-3 py-2 text-xs text-brand-cyan hover:bg-white/10"
              >
                <ExternalLink size={13} className="shrink-0" />
                <span className="truncate">{l}</span>
              </a>
            ))}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleUpvote}
            className={`btn-tap flex items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-semibold ${
              upvoted
                ? "border-brand-violet/40 bg-brand-violet/20 text-brand-violet"
                : "border-white/10 bg-white/5 text-white/80 hover:bg-white/10"
            }`}
          >
            <ArrowUp size={16} /> {item.upvoteCount} Upvote{item.upvoteCount === 1 ? "" : "s"}
          </button>

          <div className="flex items-center gap-2 text-white/40">
            <MessageCircleMore size={16} /> {item.commentCount}
          </div>

          <div className="ml-auto flex items-center gap-2">
            <a
              href={`https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(item.title)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-tap flex h-10 w-10 items-center justify-center rounded-full bg-[#26A5E4]/15 text-[#26A5E4]"
              aria-label="Share on Telegram"
            >
              <Send size={16} />
            </a>
            <a
              href={`https://wa.me/?text=${encodeURIComponent(`${item.title} — ${shareUrl}`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-tap flex h-10 w-10 items-center justify-center rounded-full bg-[#25D366]/15 text-[#25D366]"
              aria-label="Share on WhatsApp"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21h.01c5.46 0 9.91-4.45 9.91-9.91C21.96 6.45 17.51 2 12.04 2zm5.8 14.05c-.24.68-1.4 1.3-1.93 1.38-.5.08-1.12.11-1.8-.11-.42-.14-.96-.31-1.65-.61-2.9-1.25-4.8-4.17-4.94-4.36-.14-.19-1.18-1.57-1.18-3 0-1.42.75-2.12 1.01-2.41.27-.29.58-.36.78-.36.19 0 .39 0 .56.01.18.01.42-.07.65.5.24.58.82 2 .89 2.15.07.15.12.32.02.51-.09.19-.14.31-.28.48-.14.16-.29.36-.42.49-.14.13-.28.28-.12.55.16.27.71 1.18 1.53 1.91 1.05.94 1.94 1.24 2.21 1.38.27.13.43.11.59-.07.16-.18.68-.79.86-1.06.18-.27.36-.22.6-.13.24.09 1.54.73 1.8.86.27.14.44.2.51.32.07.11.07.68-.17 1.35z" />
              </svg>
            </a>
            <button
              onClick={copyLink}
              className="btn-tap flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white/70"
              aria-label="Copy link"
            >
              {copied ? <Check size={16} /> : <Link2 size={16} />}
            </button>
          </div>
        </div>
      </motion.div>

      <div className="my-5">
        <AdBanner placement="sidebar" />
      </div>

      <CommentSection requestId={params.id} />
    </div>
  );
}
