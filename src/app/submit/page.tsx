"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { X, Plus } from "lucide-react";
import { useAuth } from "@/components/Providers";
import { CATEGORIES } from "@/lib/utils";

export default function SubmitPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<string>(CATEGORIES[0]);
  const [tagInput, setTagInput] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [linkInput, setLinkInput] = useState("");
  const [links, setLinks] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const addTag = () => {
    const t = tagInput.trim().toLowerCase().replace(/\s+/g, "-");
    if (t && !tags.includes(t) && tags.length < 10) setTags([...tags, t]);
    setTagInput("");
  };

  const addLink = () => {
    const l = linkInput.trim();
    if (l && !links.includes(l) && links.length < 5) setLinks([...links, l]);
    setLinkInput("");
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description, category, tags, mediaLinks: links }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to submit request");
      router.push(`/request/${data.request.shortId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to submit request");
    } finally {
      setLoading(false);
    }
  };

  if (!authLoading && !user) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <p className="mb-4 text-white/60">You need to sign in to submit a request.</p>
        <a
          href="/login"
          className="btn-tap inline-block rounded-full bg-gradient-to-r from-brand-violet to-brand-indigo px-6 py-3 text-sm font-semibold shadow-glow"
        >
          Sign in
        </a>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 sm:px-6">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="glass rounded-xl2 p-5 sm:p-8">
        <h1 className="mb-1 font-display text-2xl font-bold">Submit a request</h1>
        <p className="mb-6 text-sm text-white/50">
          Ask for anything — software, games, movies, services, or a general query.
        </p>

        <form onSubmit={submit} className="space-y-5">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-white/50">Title</label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Looking for a modern habit-tracker app"
              maxLength={150}
              className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm outline-none placeholder:text-white/35 focus:border-brand-violet/60"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-white/50">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm outline-none focus:border-brand-violet/60"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-white/50">Description</label>
            <textarea
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe exactly what you're looking for, any specifications, and why it matters..."
              maxLength={5000}
              rows={6}
              className="w-full resize-none rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm outline-none placeholder:text-white/35 focus:border-brand-violet/60"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-white/50">Tags (optional)</label>
            <div className="flex gap-2">
              <input
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => (e.key === "Enter" ? (e.preventDefault(), addTag()) : null)}
                placeholder="Add a tag and press enter"
                className="flex-1 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm outline-none placeholder:text-white/35 focus:border-brand-violet/60"
              />
              <button type="button" onClick={addTag} className="btn-tap rounded-xl bg-white/10 px-4">
                <Plus size={16} />
              </button>
            </div>
            {tags.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {tags.map((t) => (
                  <span key={t} className="flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-xs">
                    #{t}
                    <button type="button" onClick={() => setTags(tags.filter((x) => x !== t))}>
                      <X size={11} />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-white/50">Media links (optional)</label>
            <div className="flex gap-2">
              <input
                value={linkInput}
                onChange={(e) => setLinkInput(e.target.value)}
                onKeyDown={(e) => (e.key === "Enter" ? (e.preventDefault(), addLink()) : null)}
                placeholder="https://..."
                className="flex-1 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm outline-none placeholder:text-white/35 focus:border-brand-violet/60"
              />
              <button type="button" onClick={addLink} className="btn-tap rounded-xl bg-white/10 px-4">
                <Plus size={16} />
              </button>
            </div>
            {links.length > 0 && (
              <div className="mt-2 space-y-1">
                {links.map((l) => (
                  <div key={l} className="flex items-center justify-between rounded-lg bg-white/5 px-3 py-1.5 text-xs text-white/60">
                    <span className="truncate">{l}</span>
                    <button type="button" onClick={() => setLinks(links.filter((x) => x !== l))}>
                      <X size={12} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {error && <p className="text-sm text-rose-400">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="btn-tap w-full rounded-full bg-gradient-to-r from-brand-violet to-brand-cyan py-3.5 text-sm font-semibold text-black shadow-glow disabled:opacity-50"
          >
            {loading ? "Submitting..." : "Post request"}
          </button>
        </form>
      </motion.div>
    </div>
  );
}
