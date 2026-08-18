"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { Home, PlusCircle, User, Moon, Sun, ShieldCheck } from "lucide-react";
import { useAuth, useTheme } from "./Providers";
import { cn } from "@/lib/utils";

export default function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const { user } = useAuth();
  const pathname = usePathname();

  const navItems = [
    { href: "/", label: "Feed", icon: Home },
    { href: "/submit", label: "Ask", icon: PlusCircle },
    { href: user ? "/profile" : "/login", label: "Profile", icon: User },
  ];

  return (
    <>
      {/* Top bar */}
      <header className="sticky top-0 z-40 glass border-b border-white/10">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-brand-violet to-brand-cyan shadow-glow text-sm font-bold text-white font-display">
              R
            </span>
            <span className="font-display text-lg font-semibold tracking-tight gradient-text">
              RequestHub
            </span>
          </Link>

          <div className="hidden items-center gap-1 sm:flex">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "rounded-full px-4 py-2 text-sm font-medium transition-colors btn-tap",
                  pathname === item.href
                    ? "bg-white/10 text-white"
                    : "text-white/60 hover:text-white hover:bg-white/5"
                )}
              >
                {item.label}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="btn-tap flex h-10 w-10 items-center justify-center rounded-full glass"
            >
              {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            {!user && (
              <Link
                href="/login"
                className="btn-tap hidden rounded-full bg-gradient-to-r from-brand-violet to-brand-indigo px-4 py-2 text-sm font-semibold shadow-glow sm:block"
              >
                Sign in
              </Link>
            )}
            <Link
              href="/admin/login"
              aria-label="Admin"
              className="btn-tap hidden h-10 w-10 items-center justify-center rounded-full glass sm:flex"
            >
              <ShieldCheck size={18} />
            </Link>
          </div>
        </div>
      </header>

      {/* Mobile bottom tab bar */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 glass border-t border-white/10 sm:hidden">
        <div className="mx-auto flex max-w-6xl items-stretch justify-around px-2 pb-[env(safe-area-inset-bottom)]">
          {navItems.map((item) => {
            const active = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="btn-tap relative flex flex-1 flex-col items-center gap-1 py-2.5 text-xs"
              >
                {active && (
                  <motion.span
                    layoutId="tab-glow"
                    className="absolute -top-px h-0.5 w-8 rounded-full bg-gradient-to-r from-brand-violet to-brand-cyan"
                  />
                )}
                <Icon size={20} className={active ? "text-brand-cyan" : "text-white/50"} />
                <span className={active ? "text-white" : "text-white/50"}>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
