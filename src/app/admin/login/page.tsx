"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Lock } from "lucide-react";
import { MaxDailyLogo } from "@/components/branding/MaxDailyLogo";
import { CornerOrnaments } from "@/components/branding/CornerOrnaments";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") || "/admin";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Sign-in failed.");
        setSubmitting(false);
        return;
      }
      router.replace(nextPath);
      router.refresh();
    } catch {
      setError("Network error while signing in.");
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-dvh flex flex-col items-center justify-center px-4 py-10">
      <div className="w-full max-w-md relative rounded-[28px] bg-[#FAF6EE] border border-[#B5854B]/45 p-7 sm:p-8 shadow-[var(--shadow-pedestal)]">
        <CornerOrnaments />

        <div className="text-center pb-5 border-b border-[#B5854B]/30">
          <MaxDailyLogo className="w-28 h-auto mx-auto" />
          <p className="mt-2.5 text-[10px] font-bold uppercase tracking-[0.26em] text-[#77583C]">
            MANAGEMENT STUDIO
          </p>
          <h1 className="mt-1 font-editorial italic text-3xl font-semibold text-[#141312]">
            Admin Sign In
          </h1>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {error && (
            <div
              role="alert"
              className="rounded-xl bg-[#FBEAEA] border border-[#9B2C2C]/35 px-4 py-3 text-xs font-medium text-[#9B2C2C]"
            >
              {error}
            </div>
          )}

          <div>
            <label htmlFor="admin-email" className="block text-xs font-bold uppercase tracking-[0.16em] text-[#262422] mb-1.5">
              Admin Email
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@maxdaily.cafe"
              className="w-full min-h-12 px-4 rounded-xl bg-[#F5EFE2] border border-[#B5854B]/40 text-sm text-[#141312] focus:outline-none focus:border-[#141312]"
            />
          </div>

          <div>
            <label htmlFor="admin-password" className="block text-xs font-bold uppercase tracking-[0.16em] text-[#262422] mb-1.5">
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="w-full min-h-12 px-4 rounded-xl bg-[#F5EFE2] border border-[#B5854B]/40 text-sm text-[#141312] focus:outline-none focus:border-[#141312]"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full min-h-12 rounded-full bg-[#141312] text-[#FAF6EE] text-xs font-bold uppercase tracking-[0.2em] flex items-center justify-center gap-2 hover:bg-[#262422] disabled:opacity-50 transition cursor-pointer"
          >
            <Lock className="w-3.5 h-3.5 text-[#B5854B]" />
            <span>{submitting ? "Verifying..." : "Enter Admin Studio"}</span>
          </button>
        </form>

        <div className="mt-5 pt-4 border-t border-[#D4CFC7]/60 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#77583C] hover:text-[#141312]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to Café Website</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center text-sm">Loading...</div>}>
      <LoginForm />
    </Suspense>
  );
}
