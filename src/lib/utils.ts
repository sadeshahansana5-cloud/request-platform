import clsx, { ClassValue } from "clsx";
import { customAlphabet } from "nanoid";

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

// Short, URL-safe, unambiguous id for shareable request links.
const alphabet = "23456789abcdefghjkmnpqrstuvwxyz";
export const generateShortId = customAlphabet(alphabet, 8);

export const CATEGORIES = [
  "Software",
  "Games",
  "Movies & TV",
  "Music",
  "E-Books",
  "Mobile Apps",
  "Services",
  "General Query",
  "Other",
] as const;

export type Category = (typeof CATEGORIES)[number];

export const STATUSES = ["pending", "in_progress", "completed", "rejected"] as const;
export type RequestStatus = (typeof STATUSES)[number];

export const STATUS_LABELS: Record<RequestStatus, string> = {
  pending: "Pending",
  in_progress: "In Progress",
  completed: "Completed",
  rejected: "Rejected",
};

export const SORT_OPTIONS = [
  { value: "latest", label: "Latest" },
  { value: "popular", label: "Most Popular" },
  { value: "discussed", label: "Most Discussed" },
] as const;

export function timeAgo(date: string | Date): string {
  const d = typeof date === "string" ? new Date(date) : date;
  const seconds = Math.floor((Date.now() - d.getTime()) / 1000);

  const intervals: [number, string][] = [
    [31536000, "y"],
    [2592000, "mo"],
    [604800, "w"],
    [86400, "d"],
    [3600, "h"],
    [60, "m"],
  ];

  for (const [secs, label] of intervals) {
    const count = Math.floor(seconds / secs);
    if (count >= 1) return `${count}${label} ago`;
  }
  return "just now";
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}
