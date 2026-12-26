"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2, Sparkles } from "lucide-react";
import { ZestoraLogo } from "@/components/ZestoraLogo";
import { useApp } from "@/components/Providers";
import { DEMO_ACCOUNTS, getRoleDashboardPath } from "@/lib/constants";

export default function LoginPage() {
  const router = useRouter();
  const { refreshUser, toast } = useApp();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const performLogin = async (loginEmail: string, loginPass: string) => {
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail, password: loginPass }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid credentials");
        return;
      }
      await refreshUser();
      toast(`Welcome back, ${data.user.fullName}!`);
      router.push(getRoleDashboardPath(data.user.role));
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    performLogin(email, password);
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Left Brand Showcase */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-charcoal p-12 text-white lg:flex">
        <img
          src="/images/hero-feast.jpg"
          alt="ZESTORA spread"
          className="absolute inset-0 h-full w-full object-cover opacity-25"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-charcoal via-charcoal/80 to-charcoal/60" />

        <div className="relative z-10">
          <Link href="/">
            <ZestoraLogo variant="dark" size="lg" showTagline />
          </Link>
        </div>

        <div className="relative z-10 max-w-md">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-lime-zest/20 px-3 py-1 text-xs font-semibold text-lime-zest">
            <Sparkles className="h-3.5 w-3.5" />
            MVP v1.0 Academic Demo
          </span>
          <h2 className="mt-4 font-poppins text-4xl font-extrabold leading-tight">
            One login for every craving & dashboard.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-white/70">
            Customers, restaurant partners, delivery riders, and platform admins all operate
            in real time on a single integrated ZESTORA platform.
          </p>
        </div>
      </div>

      {/* Right Login Form */}
      <div className="flex flex-col items-center justify-center bg-surface-gray px-4 py-12 sm:px-8">
        <div className="w-full max-w-md">
          <div className="mb-8 flex justify-center lg:hidden">
            <Link href="/">
              <ZestoraLogo size="md" showTagline />
            </Link>
          </div>

          <div className="card p-7 sm:p-8">
            <h1 className="font-poppins text-2xl font-extrabold text-charcoal">
              Welcome back
            </h1>
            <p className="mt-1 text-sm text-muted">
              Sign in to continue to ZESTORA
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700">
                  {error}
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-charcoal">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="input-field"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-charcoal">
                  Password
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="input-field"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-lime w-full py-3"
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    Sign In
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>

            {/* Quick Demo Account Buttons */}
            <div className="mt-6 border-t border-border pt-5">
              <p className="mb-3 text-center text-[11px] font-bold uppercase tracking-wider text-muted">
                Instant Demo Login (password: password123)
              </p>
              <div className="grid grid-cols-2 gap-2">
                {DEMO_ACCOUNTS.map((acc) => (
                  <button
                    key={acc.email}
                    type="button"
                    disabled={loading}
                    onClick={() => {
                      setEmail(acc.email);
                      setPassword(acc.password);
                      performLogin(acc.email, acc.password);
                    }}
                    className="rounded-xl border border-border bg-surface-gray px-3 py-2 text-left transition hover:border-charcoal hover:bg-lime-soft"
                  >
                    <p className="font-poppins text-xs font-bold text-charcoal">
                      {acc.label}
                    </p>
                    <p className="truncate text-[10px] text-muted">{acc.hint}</p>
                  </button>
                ))}
              </div>
            </div>

            <p className="mt-6 text-center text-xs text-muted">
              New to ZESTORA?{" "}
              <Link
                href="/signup"
                className="font-semibold text-charcoal underline decoration-lime-zest decoration-2"
              >
                Create an account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
