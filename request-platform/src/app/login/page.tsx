"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { Mail, Lock, ShieldCheck } from "lucide-react";
import { useAuth } from "@/components/Providers";

export default function LoginPage() {
  const router = useRouter();
  const { refresh } = useAuth();
  const [step, setStep] = useState<"form" | "otp">("form");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Login failed");
      setStep("otp");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/login-verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Verification failed");
      await refresh();
      router.push("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Verification failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md items-center px-4 sm:px-6">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass glow-ring w-full rounded-xl2 p-6 sm:p-8"
      >
        {step === "form" ? (
          <>
            <h1 className="mb-1 font-display text-2xl font-bold">Welcome back</h1>
            <p className="mb-6 text-sm text-white/50">Sign in to continue to RequestHub.</p>
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="relative">
                <Mail size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email address"
                  className="w-full rounded-xl border border-white/10 bg-white/5 py-3 pl-10 pr-4 text-sm outline-none placeholder:text-white/35 focus:border-brand-violet/60"
                />
              </div>
              <div className="relative">
                <Lock size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                  className="w-full rounded-xl border border-white/10 bg-white/5 py-3 pl-10 pr-4 text-sm outline-none placeholder:text-white/35 focus:border-brand-violet/60"
                />
              </div>
              {error && <p className="text-sm text-rose-400">{error}</p>}
              <button
                type="submit"
                disabled={loading}
                className="btn-tap w-full rounded-full bg-gradient-to-r from-brand-violet to-brand-indigo py-3 text-sm font-semibold shadow-glow disabled:opacity-50"
              >
                {loading ? "Sending code..." : "Continue"}
              </button>
            </form>
            <p className="mt-5 text-center text-sm text-white/50">
              Don&apos;t have an account?{" "}
              <Link href="/register" className="font-medium text-brand-cyan">
                Create one
              </Link>
            </p>
          </>
        ) : (
          <>
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-brand-cyan/15 text-brand-cyan">
              <ShieldCheck size={22} />
            </div>
            <h1 className="mb-1 font-display text-2xl font-bold">Enter your code</h1>
            <p className="mb-6 text-sm text-white/50">
              We sent a 6-digit code to <span className="text-white/80">{email}</span>
            </p>
            <form onSubmit={handleVerify} className="space-y-4">
              <input
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                placeholder="000000"
                inputMode="numeric"
                className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-center font-mono text-2xl tracking-[0.5em] outline-none focus:border-brand-violet/60"
              />
              {error && <p className="text-sm text-rose-400">{error}</p>}
              <button
                type="submit"
                disabled={loading || code.length !== 6}
                className="btn-tap w-full rounded-full bg-gradient-to-r from-brand-violet to-brand-indigo py-3 text-sm font-semibold shadow-glow disabled:opacity-50"
              >
                {loading ? "Verifying..." : "Sign in"}
              </button>
            </form>
          </>
        )}
      </motion.div>
    </div>
  );
}
