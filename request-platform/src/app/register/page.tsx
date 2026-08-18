"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { Mail, Lock, User as UserIcon, ShieldCheck } from "lucide-react";
import { useAuth } from "@/components/Providers";

export default function RegisterPage() {
  const router = useRouter();
  const { refresh } = useAuth();
  const [step, setStep] = useState<"form" | "otp">("form");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Registration failed");
      setStep("otp");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/verify-otp", {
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
            <h1 className="mb-1 font-display text-2xl font-bold">Create your account</h1>
            <p className="mb-6 text-sm text-white/50">Join the community and start requesting.</p>
            <form onSubmit={handleRegister} className="space-y-4">
              <Field icon={<UserIcon size={16} />} type="text" placeholder="Full name" value={name} onChange={setName} />
              <Field icon={<Mail size={16} />} type="email" placeholder="Email address" value={email} onChange={setEmail} />
              <Field icon={<Lock size={16} />} type="password" placeholder="Password" value={password} onChange={setPassword} />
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
              Already have an account?{" "}
              <Link href="/login" className="font-medium text-brand-cyan">
                Sign in
              </Link>
            </p>
          </>
        ) : (
          <>
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-brand-cyan/15 text-brand-cyan">
              <ShieldCheck size={22} />
            </div>
            <h1 className="mb-1 font-display text-2xl font-bold">Verify your email</h1>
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
                {loading ? "Verifying..." : "Verify & continue"}
              </button>
            </form>
          </>
        )}
      </motion.div>
    </div>
  );
}

function Field({
  icon,
  type,
  placeholder,
  value,
  onChange,
}: {
  icon: React.ReactNode;
  type: string;
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="relative">
      <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40">{icon}</span>
      <input
        type={type}
        required
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-xl border border-white/10 bg-white/5 py-3 pl-10 pr-4 text-sm outline-none placeholder:text-white/35 focus:border-brand-violet/60"
      />
    </div>
  );
}
