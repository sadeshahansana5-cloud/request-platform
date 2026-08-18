"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Users,
  FileText,
  CheckCircle2,
  Megaphone,
  Pin,
  Trash2,
  LogOut,
  Plus,
  ToggleLeft,
  ToggleRight,
} from "lucide-react";
import StatusBadge from "@/components/StatusBadge";
import { STATUS_LABELS, STATUSES, RequestStatus, timeAgo } from "@/lib/utils";

type Stats = {
  totalUsers: number;
  totalRequests: number;
  pendingCount: number;
  inProgressCount: number;
  completedCount: number;
  rejectedCount: number;
  activeAds: number;
  totalComments: number;
};

type AdminRequest = {
  _id: string;
  shortId: string;
  title: string;
  authorName: string;
  status: RequestStatus;
  isPinned: boolean;
  isApproved: boolean;
  upvoteCount: number;
  commentCount: number;
  createdAt: string;
};

type Ad = {
  _id: string;
  title: string;
  imageUrl: string;
  targetUrl: string;
  placement: string;
  isActive: boolean;
  impressions: number;
  clicks: number;
};

export default function AdminDashboardPage() {
  const router = useRouter();
  const [tab, setTab] = useState<"overview" | "requests" | "ads">("overview");
  const [authChecked, setAuthChecked] = useState(false);
  const [stats, setStats] = useState<Stats | null>(null);
  const [requests, setRequests] = useState<AdminRequest[]>([]);
  const [ads, setAds] = useState<Ad[]>([]);
  const [adForm, setAdForm] = useState({ title: "", imageUrl: "", targetUrl: "", placement: "banner_feed" });
  const [showAdForm, setShowAdForm] = useState(false);

  const loadAll = useCallback(async () => {
    const [statsRes, reqRes, adsRes] = await Promise.all([
      fetch("/api/admin/stats"),
      fetch("/api/admin/requests?limit=50"),
      fetch("/api/admin/ads"),
    ]);

    if (statsRes.status === 401) {
      router.push("/admin/login");
      return;
    }

    setStats(await statsRes.json());
    const reqData = await reqRes.json();
    setRequests(reqData.items || []);
    const adsData = await adsRes.json();
    setAds(adsData.ads || []);
    setAuthChecked(true);
  }, [router]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const updateRequest = async (shortId: string, patch: Record<string, unknown>) => {
    const res = await fetch(`/api/admin/requests/${shortId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      const data = await res.json();
      setRequests((prev) => prev.map((r) => (r.shortId === shortId ? { ...r, ...data.request } : r)));
    }
  };

  const deleteRequest = async (shortId: string) => {
    if (!confirm("Delete this request permanently?")) return;
    const res = await fetch(`/api/admin/requests/${shortId}`, { method: "DELETE" });
    if (res.ok) setRequests((prev) => prev.filter((r) => r.shortId !== shortId));
  };

  const createAd = async () => {
    if (!adForm.title || !adForm.imageUrl || !adForm.targetUrl) return;
    const res = await fetch("/api/admin/ads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(adForm),
    });
    if (res.ok) {
      const data = await res.json();
      setAds((prev) => [data.ad, ...prev]);
      setAdForm({ title: "", imageUrl: "", targetUrl: "", placement: "banner_feed" });
      setShowAdForm(false);
    }
  };

  const toggleAd = async (id: string, isActive: boolean) => {
    const res = await fetch(`/api/admin/ads/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !isActive }),
    });
    if (res.ok) setAds((prev) => prev.map((a) => (a._id === id ? { ...a, isActive: !isActive } : a)));
  };

  const deleteAd = async (id: string) => {
    if (!confirm("Delete this ad?")) return;
    const res = await fetch(`/api/admin/ads/${id}`, { method: "DELETE" });
    if (res.ok) setAds((prev) => prev.filter((a) => a._id !== id));
  };

  const logout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
  };

  if (!authChecked) {
    return <div className="mx-auto max-w-5xl px-4 py-16 text-center text-white/40">Loading admin dashboard...</div>;
  }

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6">
      <div className="mb-5 flex items-center justify-between">
        <h1 className="font-display text-2xl font-bold">Admin Dashboard</h1>
        <button
          onClick={logout}
          className="btn-tap flex items-center gap-1.5 rounded-full bg-white/5 px-4 py-2 text-sm text-white/60 hover:bg-white/10"
        >
          <LogOut size={14} /> Sign out
        </button>
      </div>

      <div className="mb-5 flex gap-2 overflow-x-auto">
        {(["overview", "requests", "ads"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`btn-tap shrink-0 rounded-full px-4 py-2 text-sm font-medium capitalize ${
              tab === t ? "bg-white/10 text-white" : "bg-white/5 text-white/50"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === "overview" && stats && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <StatCard icon={<Users size={18} />} label="Total Users" value={stats.totalUsers} color="text-brand-cyan" />
          <StatCard icon={<FileText size={18} />} label="Total Requests" value={stats.totalRequests} color="text-brand-violet" />
          <StatCard icon={<CheckCircle2 size={18} />} label="Completed" value={stats.completedCount} color="text-emerald-400" />
          <StatCard icon={<Megaphone size={18} />} label="Active Ads" value={stats.activeAds} color="text-brand-amber" />
          <StatCard icon={<FileText size={18} />} label="Pending" value={stats.pendingCount} color="text-amber-300" />
          <StatCard icon={<FileText size={18} />} label="In Progress" value={stats.inProgressCount} color="text-brand-cyan" />
          <StatCard icon={<FileText size={18} />} label="Rejected" value={stats.rejectedCount} color="text-rose-400" />
          <StatCard icon={<FileText size={18} />} label="Comments" value={stats.totalComments} color="text-white" />
        </motion.div>
      )}

      {tab === "requests" && (
        <div className="space-y-2.5">
          {requests.map((r) => (
            <div key={r._id} className="glass rounded-xl p-3.5">
              <div className="mb-2 flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{r.title}</p>
                  <p className="text-xs text-white/40">
                    by {r.authorName} · {timeAgo(r.createdAt)} · ▲{r.upvoteCount} · 💬{r.commentCount}
                  </p>
                </div>
                <StatusBadge status={r.status} />
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={r.status}
                  onChange={(e) => updateRequest(r.shortId, { status: e.target.value })}
                  className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs outline-none"
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {STATUS_LABELS[s]}
                    </option>
                  ))}
                </select>
                <button
                  onClick={() => updateRequest(r.shortId, { isPinned: !r.isPinned })}
                  className={`btn-tap flex items-center gap-1 rounded-full px-3 py-1.5 text-xs ${
                    r.isPinned ? "bg-brand-amber/20 text-brand-amber" : "bg-white/5 text-white/50"
                  }`}
                >
                  <Pin size={12} /> {r.isPinned ? "Pinned" : "Pin"}
                </button>
                <a
                  href={`/request/${r.shortId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-tap rounded-full bg-white/5 px-3 py-1.5 text-xs text-white/50"
                >
                  View
                </a>
                <button
                  onClick={() => deleteRequest(r.shortId)}
                  className="btn-tap ml-auto flex items-center gap-1 rounded-full bg-rose-500/15 px-3 py-1.5 text-xs text-rose-400"
                >
                  <Trash2 size={12} /> Delete
                </button>
              </div>
            </div>
          ))}
          {requests.length === 0 && (
            <p className="py-10 text-center text-sm text-white/40">No requests yet.</p>
          )}
        </div>
      )}

      {tab === "ads" && (
        <div>
          <button
            onClick={() => setShowAdForm((s) => !s)}
            className="btn-tap mb-4 flex items-center gap-1.5 rounded-full bg-gradient-to-r from-brand-violet to-brand-cyan px-4 py-2.5 text-sm font-semibold text-black shadow-glow"
          >
            <Plus size={15} /> New ad
          </button>

          {showAdForm && (
            <div className="glass mb-4 space-y-3 rounded-xl2 p-4">
              <input
                value={adForm.title}
                onChange={(e) => setAdForm({ ...adForm, title: e.target.value })}
                placeholder="Ad title"
                className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm outline-none"
              />
              <input
                value={adForm.imageUrl}
                onChange={(e) => setAdForm({ ...adForm, imageUrl: e.target.value })}
                placeholder="Image URL"
                className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm outline-none"
              />
              <input
                value={adForm.targetUrl}
                onChange={(e) => setAdForm({ ...adForm, targetUrl: e.target.value })}
                placeholder="Target link URL"
                className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm outline-none"
              />
              <select
                value={adForm.placement}
                onChange={(e) => setAdForm({ ...adForm, placement: e.target.value })}
                className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm outline-none"
              >
                <option value="banner_top">Top banner</option>
                <option value="banner_feed">In-feed banner</option>
                <option value="sidebar">Sidebar / request page</option>
              </select>
              <button
                onClick={createAd}
                className="btn-tap w-full rounded-full bg-white/10 py-2.5 text-sm font-semibold"
              >
                Create ad
              </button>
            </div>
          )}

          <div className="space-y-2.5">
            {ads.map((ad) => (
              <div key={ad._id} className="glass flex items-center gap-3 rounded-xl p-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={ad.imageUrl} alt={ad.title} className="h-14 w-20 shrink-0 rounded-lg object-cover" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{ad.title}</p>
                  <p className="text-xs text-white/40">
                    {ad.placement} · {ad.impressions} views · {ad.clicks} clicks
                  </p>
                </div>
                <button onClick={() => toggleAd(ad._id, ad.isActive)} className="btn-tap shrink-0">
                  {ad.isActive ? (
                    <ToggleRight size={26} className="text-emerald-400" />
                  ) : (
                    <ToggleLeft size={26} className="text-white/30" />
                  )}
                </button>
                <button
                  onClick={() => deleteAd(ad._id)}
                  className="btn-tap shrink-0 rounded-full bg-rose-500/15 p-2 text-rose-400"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
            {ads.length === 0 && <p className="py-10 text-center text-sm text-white/40">No ads created yet.</p>}
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  color,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  color: string;
}) {
  return (
    <div className="glass rounded-xl2 p-4">
      <div className={`mb-2 ${color}`}>{icon}</div>
      <p className="font-display text-2xl font-bold">{value}</p>
      <p className="text-xs text-white/45">{label}</p>
    </div>
  );
}
