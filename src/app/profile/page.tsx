"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { LogOut, FileText, ArrowUpCircle } from "lucide-react";
import RequestCard, { RequestCardData } from "@/components/RequestCard";
import { useAuth } from "@/components/Providers";

export default function ProfilePage() {
  const router = useRouter();
  const { user, loading: authLoading, logout } = useAuth();
  const [tab, setTab] = useState<"mine" | "upvoted">("mine");
  const [myRequests, setMyRequests] = useState<RequestCardData[]>([]);
  const [upvoted, setUpvoted] = useState<RequestCardData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.push("/login");
      return;
    }
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => {
        setMyRequests(d.myRequests || []);
        setUpvoted(d.upvotedRequests || []);
      })
      .finally(() => setLoading(false));
  }, [user, authLoading, router]);

  if (authLoading || !user) return null;

  const list = tab === "mine" ? myRequests : upvoted;

  return (
    <div className="mx-auto max-w-2xl px-4 sm:px-6">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="glass rounded-xl2 p-5 sm:p-7">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-violet to-brand-cyan font-display text-lg font-bold text-black">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="truncate font-display text-lg font-bold">{user.name}</h1>
            <p className="truncate text-sm text-white/50">{user.email}</p>
          </div>
          <button
            onClick={async () => {
              await logout();
              router.push("/");
            }}
            className="btn-tap flex h-10 w-10 items-center justify-center rounded-full bg-white/5 text-white/60 hover:bg-white/10"
            aria-label="Sign out"
          >
            <LogOut size={16} />
          </button>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <div className="rounded-xl bg-white/5 p-3 text-center">
            <p className="font-display text-xl font-bold">{myRequests.length}</p>
            <p className="text-xs text-white/45">Requests posted</p>
          </div>
          <div className="rounded-xl bg-white/5 p-3 text-center">
            <p className="font-display text-xl font-bold">{upvoted.length}</p>
            <p className="text-xs text-white/45">Upvoted</p>
          </div>
        </div>
      </motion.div>

      <div className="my-5 flex gap-2">
        <button
          onClick={() => setTab("mine")}
          className={`btn-tap flex flex-1 items-center justify-center gap-1.5 rounded-full py-2.5 text-sm font-medium ${
            tab === "mine" ? "bg-white/10 text-white" : "bg-white/5 text-white/50"
          }`}
        >
          <FileText size={14} /> My requests
        </button>
        <button
          onClick={() => setTab("upvoted")}
          className={`btn-tap flex flex-1 items-center justify-center gap-1.5 rounded-full py-2.5 text-sm font-medium ${
            tab === "upvoted" ? "bg-white/10 text-white" : "bg-white/5 text-white/50"
          }`}
        >
          <ArrowUpCircle size={14} /> Upvoted
        </button>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2].map((i) => (
            <div key={i} className="h-28 animate-pulse rounded-xl2 bg-white/5" />
          ))}
        </div>
      ) : list.length === 0 ? (
        <div className="glass rounded-xl2 py-14 text-center text-sm text-white/40">
          {tab === "mine" ? "You haven't posted any requests yet." : "You haven't upvoted anything yet."}
        </div>
      ) : (
        <div className="space-y-3 pb-6">
          {list.map((item, i) => (
            <RequestCard key={item.shortId} item={item} index={i} />
          ))}
        </div>
      )}
    </div>
  );
}
