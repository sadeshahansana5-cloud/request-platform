"use client";

import { Search } from "lucide-react";
import { CATEGORIES, SORT_OPTIONS, STATUSES, STATUS_LABELS } from "@/lib/utils";

export type Filters = {
  q: string;
  category: string;
  status: string;
  sort: string;
};

export default function SearchFilterBar({
  filters,
  onChange,
}: {
  filters: Filters;
  onChange: (next: Filters) => void;
}) {
  return (
    <div className="glass sticky top-16 z-20 -mx-4 mb-5 space-y-3 rounded-b-2xl px-4 py-3 sm:mx-0 sm:rounded-xl2">
      <div className="relative">
        <Search size={18} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-white/40" />
        <input
          value={filters.q}
          onChange={(e) => onChange({ ...filters, q: e.target.value })}
          placeholder="Search requests, tags, keywords..."
          className="w-full rounded-full border border-white/10 bg-white/5 py-2.5 pl-10 pr-4 text-sm outline-none placeholder:text-white/35 focus:border-brand-violet/60"
        />
      </div>

      <div className="scrollbar-none flex gap-2 overflow-x-auto pb-1">
        <select
          value={filters.category}
          onChange={(e) => onChange({ ...filters, category: e.target.value })}
          className="shrink-0 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs outline-none"
        >
          <option value="all">All categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <select
          value={filters.status}
          onChange={(e) => onChange({ ...filters, status: e.target.value })}
          className="shrink-0 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs outline-none"
        >
          <option value="all">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {STATUS_LABELS[s]}
            </option>
          ))}
        </select>

        <select
          value={filters.sort}
          onChange={(e) => onChange({ ...filters, sort: e.target.value })}
          className="shrink-0 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs outline-none"
        >
          {SORT_OPTIONS.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
