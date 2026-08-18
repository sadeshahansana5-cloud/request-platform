"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUp, MessageCircle, Pin } from "lucide-react";
import StatusBadge from "./StatusBadge";
import { cn, timeAgo, RequestStatus } from "@/lib/utils";

export type RequestCardData = {
  shortId: string;
  title: string;
  description: string;
  category: string;
  tags: string[];
  status: RequestStatus;
  isPinned?: boolean;
  upvoteCount: number;
  commentCount: number;
  authorName: string;
  createdAt: string;
};

export default function RequestCard({
  item,
  index = 0,
  upvoted,
  onUpvote,
}: {
  item: RequestCardData;
  index?: number;
  upvoted?: boolean;
  onUpvote?: (shortId: string) => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: Math.min(index * 0.04, 0.3) }}
      className="ticket-notch glass relative flex overflow-hidden rounded-xl2 shadow-glow/0"
    >
      {/* Upvote stub */}
      <button
        onClick={(e) => {
          e.preventDefault();
          onUpvote?.(item.shortId);
        }}
        className={cn(
          "btn-tap flex w-16 shrink-0 flex-col items-center justify-center gap-1 border-r border-dashed border-white/15 py-4 transition-colors sm:w-20",
          upvoted ? "bg-brand-violet/20 text-brand-violet" : "text-white/70 hover:bg-white/5"
        )}
        aria-label="Upvote"
      >
        <ArrowUp size={20} className={upvoted ? "fill-brand-violet" : ""} />
        <span className="font-mono text-sm font-semibold">{item.upvoteCount}</span>
      </button>

      <Link href={`/request/${item.shortId}`} className="flex-1 p-4 sm:p-5">
        <div className="mb-2 flex flex-wrap items-center gap-2">
          {item.isPinned && (
            <span className="inline-flex items-center gap-1 rounded-full bg-brand-amber/15 px-2 py-0.5 text-[11px] font-semibold text-brand-amber">
              <Pin size={10} /> Pinned
            </span>
          )}
          <StatusBadge status={item.status} />
          <span className="rounded-full bg-white/5 px-2.5 py-1 text-xs text-white/60">
            {item.category}
          </span>
        </div>

        <h3 className="mb-1.5 line-clamp-2 font-display text-base font-semibold leading-snug sm:text-lg">
          {item.title}
        </h3>
        <p className="mb-3 line-clamp-2 text-sm text-white/60">{item.description}</p>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-white/45">
          <span>by {item.authorName}</span>
          <span>·</span>
          <span>{timeAgo(item.createdAt)}</span>
          <span className="ml-auto flex items-center gap-1">
            <MessageCircle size={13} /> {item.commentCount}
          </span>
        </div>

        {item.tags.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {item.tags.slice(0, 4).map((tag) => (
              <span key={tag} className="rounded-md bg-white/5 px-2 py-0.5 text-[11px] text-white/50">
                #{tag}
              </span>
            ))}
          </div>
        )}
      </Link>
    </motion.div>
  );
}
