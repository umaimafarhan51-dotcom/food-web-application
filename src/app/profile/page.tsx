"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { MapPin, Plus, Trash2, User, MessageSquareWarning, CheckCircle2 } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { useApp } from "@/components/Providers";

export default function ProfilePage() {
  const { user, authLoading, refreshUser, toast } = useApp();
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);

  const [label, setLabel] = useState("Home");
  const [fullAddress, setFullAddress] = useState("");
  const [city, setCity] = useState("Metro City");
  const [instructions, setInstructions] = useState("");

  const [subject, setSubject] = useState("");
  const [orderNumber, setOrderNumber] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (user) {
      setFullName(user.fullName);
      setPhone(user.phone || "");
    }
  }, [user]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, phone }),
      });
      if (res.ok) {
        await refreshUser();
        toast("Profile updated!");
      }
    } finally {
      setSavingProfile(false);
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/addresses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        label,
        fullAddress,
        city,
        instructions,
        isDefault: !user?.addresses?.length,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast(data.error || "Failed to add address", "error");
      return;
    }
    setFullAddress("");
    setInstructions("");
    await refreshUser();
    toast("Address saved!");
  };

  const handleDeleteAddress = async (id: string) => {
    await fetch(`/api/addresses/${id}`, { method: "DELETE" });
    await refreshUser();
    toast("Address removed", "info");
  };

  const handleSetDefault = async (id: string) => {
    await fetch(`/api/addresses/${id}`, { method: "PATCH" });
    await refreshUser();
    toast("Default address updated!");
  };

  const handleComplaint = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/complaints", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ subject, orderNumber, message }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast(data.error || "Failed to submit", "error");
      return;
    }
    setSubject("");
    setOrderNumber("");
    setMessage("");
    toast("Support ticket sent! Our team will review it shortly.");
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <h1 className="font-poppins text-3xl font-extrabold text-charcoal">
          Profile & Addresses
        </h1>
        <p className="mt-1 text-sm text-muted">
          Manage your personal details, saved delivery spots, and support requests.
        </p>

        {!authLoading && !user ? (
          <div className="card mt-8 p-12 text-center">
            <h2 className="font-poppins text-xl font-bold text-charcoal">
              Please sign in first
            </h2>
            <Link href="/login" className="btn-lime mt-5">
              Sign In
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid gap-6 lg:grid-cols-2">
            {/* Personal Details */}
            <section className="card p-6">
              <div className="mb-4 flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-charcoal text-lime-zest">
                  <User className="h-4 w-4" />
                </span>
                <h2 className="font-poppins text-lg font-bold text-charcoal">
                  Account Details
                </h2>
              </div>
              <form onSubmit={handleSaveProfile} className="space-y-4">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-charcoal">
                    Full Name
                  </label>
                  <input
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-charcoal">
                    Email
                  </label>
                  <input
                    value={user?.email || ""}
                    disabled
                    className="input-field bg-surface-gray opacity-70"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-charcoal">
                    Phone
                  </label>
                  <input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="input-field"
                  />
                </div>
                <button
                  type="submit"
                  disabled={savingProfile}
                  className="btn-lime"
                >
                  {savingProfile ? "Saving..." : "Save Changes"}
                </button>
              </form>
            </section>

            {/* Support / Complaint Form */}
            <section className="card p-6">
              <div className="mb-4 flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-coral text-white">
                  <MessageSquareWarning className="h-4 w-4" />
                </span>
                <h2 className="font-poppins text-lg font-bold text-charcoal">
                  Need Help With an Order?
                </h2>
              </div>
              <form onSubmit={handleComplaint} className="space-y-3">
                <input
                  value={orderNumber}
                  onChange={(e) => setOrderNumber(e.target.value)}
                  placeholder="Order Number (optional, e.g. ZST-10022)"
                  className="input-field"
                />
                <input
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Subject"
                  className="input-field"
                />
                <textarea
                  required
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Describe the issue or feedback..."
                  className="input-field resize-none"
                />
                <button type="submit" className="btn-charcoal">
                  Submit Support Request
                </button>
              </form>
            </section>

            {/* Address Book */}
            <section className="card p-6 lg:col-span-2">
              <div className="mb-4 flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-lime-zest text-charcoal">
                  <MapPin className="h-4 w-4" />
                </span>
                <h2 className="font-poppins text-lg font-bold text-charcoal">
                  Saved Delivery Addresses
                </h2>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {user?.addresses?.map((addr) => (
                  <div
                    key={addr.id}
                    className={`rounded-2xl border p-4 ${
                      addr.isDefault
                        ? "border-charcoal bg-lime-soft/60"
                        : "border-border bg-white"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-poppins text-sm font-bold text-charcoal">
                        {addr.label}
                      </span>
                      {addr.isDefault && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-charcoal px-2 py-0.5 text-[10px] font-bold text-lime-zest">
                          <CheckCircle2 className="h-3 w-3" /> Default
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-charcoal/80">
                      {addr.fullAddress}, {addr.city}
                    </p>
                    {addr.instructions && (
                      <p className="mt-1 text-[11px] text-muted">{addr.instructions}</p>
                    )}
                    <div className="mt-3 flex items-center gap-3 text-xs">
                      {!addr.isDefault && (
                        <button
                          type="button"
                          onClick={() => handleSetDefault(addr.id)}
                          className="font-semibold text-charcoal underline"
                        >
                          Set Default
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleDeleteAddress(addr.id)}
                        className="ml-auto inline-flex items-center gap-1 text-rose-600 hover:underline"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <form
                onSubmit={handleAddAddress}
                className="mt-6 grid gap-3 border-t border-border pt-5 sm:grid-cols-2 lg:grid-cols-4"
              >
                <input
                  required
                  value={label}
                  onChange={(e) => setLabel(e.target.value)}
                  placeholder="Label (Home, Work)"
                  className="input-field"
                />
                <input
                  required
                  value={fullAddress}
                  onChange={(e) => setFullAddress(e.target.value)}
                  placeholder="Street address & apartment"
                  className="input-field lg:col-span-2"
                />
                <input
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="City"
                  className="input-field"
                />
                <input
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  placeholder="Drop-off note (optional)"
                  className="input-field sm:col-span-2 lg:col-span-3"
                />
                <button type="submit" className="btn-lime">
                  <Plus className="h-4 w-4" />
                  Add Address
                </button>
              </form>
            </section>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
