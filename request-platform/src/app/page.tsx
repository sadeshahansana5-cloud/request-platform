"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Sparkles, ChevronLeft, ChevronRight } from "lucide-react";
import RequestCard, { RequestCardData } from "@/components/RequestCard";
import SearchFilterBar, { Filters } from "@/components/SearchFilterBar";
import AdBanner from "@/components/AdBanner";
import { useAuth } from "@/components/Providers";

export default function HomePage() {
  const { user } = useAuth();
  const [filters, setFilters] = useState<Filters>({ q: "", category: "all", status: "all", sort: "latest" });
  const [items, setItems] = useState<RequestCardData[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [upvotedIds, setUpvotedIds] = useState<Set<string>>(new Set());

  const load = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({
      q: filters.q,
      category: filters.category,
      status: filters.status,
      sort: filters.sort,
      page: String(page),
      limit: "10",
    });
    const res = await fetch(`/api/requests?${params.toString()}`, { cache: "no-store" });
    const data = await res.json();
    setItems(data.items || []);
    setTotalPages(data.totalPages || 1);
    setLoading(false);
  }, [filters, page]);

  useEffect(() => {
    setPage(1);
  }, [filters.q, filters.category, filters.status, filters.sort]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!user) {
      setUpvotedIds(new Set());
      return;
    }
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => {
        const ids = (d.upvotedRequests || []).map((r: { shortId: string }) => r.shortId);
        setUpvotedIds(new Set(ids));
      })
      .catch(() => {});
  }, [user]);

  const handleUpvote = async (shortId: string) => {
    if (!user) {
      window.location.href = "/login";
      return;
    }
    const res = await fetch(`/api/requests/${shortId}/upvote`, { method: "POST" });
    const data = await res.json();
    if (!res.ok) return;

    setItems((prev) =>
      prev.map((it) => (it.shortId === shortId ? { ...it, upvoteCount: data.upvoteCount } : it))
    );
    setUpvotedIds((prev) => {
      const next = new Set(prev);
      if (data.upvoted) next.add(shortId);
      else next.delete(shortId);
      return next;
    });
  };

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6">
      {/* Hero */}
      <motion.section
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass glow-ring relative mb-6 overflow-hidden rounded-xl2 px-5 py-8 text-center sm:px-8"
      >
        <span className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-brand-violet/15 px-3 py-1 text-xs font-medium text-brand-violet">
          <Sparkles size={12} /> Ask the crowd for anything
        </span>
        <h1 className="mb-2 font-display text-2xl font-bold leading-tight sm:text-4xl">
          Request it. <span className="gradient-text">Track it.</span> Get it done.
        </h1>
        <p className="mx-auto mb-5 max-w-md text-sm text-white/60 sm:text-base">
          Software, games, movies, services — post a request, rally upvotes, and follow it to completion.
        </p>
        <Link
          href="/submit"
          className="btn-tap inline-flex items-center justify-center rounded-full bg-gradient-to-r from-brand-violet to-brand-cyan px-6 py-3 text-sm font-semibold text-black shadow-glow"
        >
          Submit a request
        </Link>
      </motion.section>

      <AdBanner placement="banner_top" />
      <div className="h-4" />

      <SearchFilterBar filters={filters} onChange={setFilters} />

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 animate-pulse rounded-xl2 bg-white/5" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="glass rounded-xl2 py-16 text-center">
          <p className="text-white/50">No requests found. Be the first to ask.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item, i) => {
            if (i === 4) {
              return (
                <div key={item.shortId + "-with-ad"} className="space-y-3">
                  <AdBanner placement="banner_feed" />
                  <RequestCard
                    item={item}
                    index={i}
                    upvoted={upvotedIds.has(item.shortId)}
                    onUpvote={handleUpvote}
                  />
                </div>
              );
            }
            return (
              <RequestCard
                key={item.shortId}
                item={item}
                index={i}
                upvoted={upvotedIds.has(item.shortId)}
                onUpvote={handleUpvote}
              />
            );
          })}
        </div>
      )}

      {totalPages > 1 && (
        <div className="mt-6 flex items-center justify-center gap-3">
          <button
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="btn-tap flex h-10 w-10 items-center justify-center rounded-full glass disabled:opacity-30"
          >
            <ChevronLeft size={18} />
          </button>
          <span className="font-mono text-sm text-white/60">
            {page} / {totalPages}
          </span>
          <button
            disabled={page >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="btn-tap flex h-10 w-10 items-center justify-center rounded-full glass disabled:opacity-30"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      )}
    </div>
  );
}
