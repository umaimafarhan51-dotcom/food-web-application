"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2 } from "lucide-react";
import { ZestoraLogo } from "@/components/ZestoraLogo";
import { useApp } from "@/components/Providers";
import { getRoleDashboardPath } from "@/lib/constants";

export default function SignupPage() {
  const router = useRouter();
  const { refreshUser, toast } = useApp();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"CUSTOMER" | "RESTAURANT" | "RIDER">("CUSTOMER");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, email, phone, password, role }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to register");
        return;
      }
      await refreshUser();
      toast("Account created! Welcome to ZESTORA.");
      router.push(getRoleDashboardPath(data.user.role));
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-surface-gray px-4 py-12">
      <div className="mb-8">
        <Link href="/">
          <ZestoraLogo size="md" showTagline />
        </Link>
      </div>

      <div className="card w-full max-w-md p-7 sm:p-8">
        <h1 className="font-poppins text-2xl font-extrabold text-charcoal">
          Create your account
        </h1>
        <p className="mt-1 text-sm text-muted">
          Join ZESTORA to order food, partner your kitchen, or deliver.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700">
              {error}
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-charcoal">
              I am joining as
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: "CUSTOMER", label: "Customer" },
                { id: "RESTAURANT", label: "Restaurant" },
                { id: "RIDER", label: "Rider" },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() =>
                    setRole(opt.id as "CUSTOMER" | "RESTAURANT" | "RIDER")
                  }
                  className={`rounded-xl border py-2 text-xs font-semibold transition ${
                    role === opt.id
                      ? "border-charcoal bg-charcoal text-lime-zest"
                      : "border-border bg-white text-charcoal hover:border-charcoal"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-charcoal">
              Full Name
            </label>
            <input
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Ayesha Rahman"
              className="input-field"
            />
          </div>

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
              Phone Number
            </label>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+1 555-0123"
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
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              className="input-field"
            />
          </div>

          <button type="submit" disabled={loading} className="btn-lime w-full py-3">
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <>
                Create Account
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-muted">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-semibold text-charcoal underline decoration-lime-zest decoration-2"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
