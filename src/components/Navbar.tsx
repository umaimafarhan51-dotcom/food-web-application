"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  MapPin,
  ShoppingBag,
  User,
  LogOut,
  ChevronDown,
  Package,
  LayoutDashboard,
  UtensilsCrossed,
  Menu,
  X,
} from "lucide-react";
import { ZestoraLogo } from "./ZestoraLogo";
import { useApp } from "./Providers";
import { CartDrawer } from "./CartDrawer";
import { getRoleDashboardPath } from "@/lib/constants";

const PRESET_LOCATIONS = [
  "421 Greenline Residency, Metro City",
  "78 Innovation Hub, North Wing, Metro City",
  "245 Neon Avenue, Downtown",
  "19 Harbor Walk, Bayside",
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const {
    user,
    logout,
    cartCount,
    setCartOpen,
    selectedLocation,
    setSelectedLocation,
  } = useApp();
  const [locOpen, setLocOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [customLoc, setCustomLoc] = useState("");

  const handleLogout = async () => {
    await logout();
    setMenuOpen(false);
    router.push("/");
  };

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-border/80 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          {/* Left: Logo + Location */}
          <div className="flex items-center gap-5">
            <Link href="/" className="shrink-0">
              <ZestoraLogo size="sm" />
            </Link>

            <div className="relative hidden md:block">
              <button
                type="button"
                onClick={() => setLocOpen((o) => !o)}
                className="flex max-w-[230px] items-center gap-2 rounded-full border border-border bg-surface-gray px-3.5 py-1.5 text-left text-xs font-medium text-charcoal transition hover:border-charcoal/40"
              >
                <MapPin className="h-3.5 w-3.5 shrink-0 text-charcoal" />
                <span className="truncate">{selectedLocation}</span>
                <ChevronDown className="h-3.5 w-3.5 shrink-0 text-muted" />
              </button>

              {locOpen && (
                <div className="absolute left-0 mt-2 w-80 rounded-2xl border border-border bg-white p-3 shadow-card-hover">
                  <p className="mb-2 px-1 font-poppins text-xs font-semibold text-charcoal">
                    Choose delivery location
                  </p>
                  <div className="space-y-1">
                    {PRESET_LOCATIONS.map((loc) => (
                      <button
                        key={loc}
                        type="button"
                        onClick={() => {
                          setSelectedLocation(loc);
                          setLocOpen(false);
                        }}
                        className={`flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-left text-xs transition ${
                          selectedLocation === loc
                            ? "bg-lime-soft font-semibold text-charcoal"
                            : "text-muted hover:bg-surface-gray hover:text-charcoal"
                        }`}
                      >
                        <MapPin className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">{loc}</span>
                      </button>
                    ))}
                  </div>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (customLoc.trim()) {
                        setSelectedLocation(customLoc.trim());
                        setCustomLoc("");
                        setLocOpen(false);
                      }
                    }}
                    className="mt-2.5 flex gap-2 border-t border-border pt-2.5"
                  >
                    <input
                      value={customLoc}
                      onChange={(e) => setCustomLoc(e.target.value)}
                      placeholder="Enter custom address..."
                      className="input-field py-1.5 text-xs"
                    />
                    <button type="submit" className="btn-charcoal px-3 py-1.5 text-xs">
                      Set
                    </button>
                  </form>
                </div>
              )}
            </div>
          </div>

          {/* Center Nav */}
          <nav className="hidden items-center gap-1 lg:flex">
            <Link
              href="/restaurants"
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
                pathname.startsWith("/restaurants")
                  ? "bg-lime-soft text-charcoal"
                  : "text-muted hover:bg-surface-gray hover:text-charcoal"
              }`}
            >
              Restaurants
            </Link>
            <Link
              href="/orders"
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
                pathname.startsWith("/orders")
                  ? "bg-lime-soft text-charcoal"
                  : "text-muted hover:bg-surface-gray hover:text-charcoal"
              }`}
            >
              My Orders
            </Link>
            {user && user.role !== "CUSTOMER" && (
              <Link
                href={getRoleDashboardPath(user.role)}
                className="inline-flex items-center gap-1.5 rounded-full bg-charcoal px-4 py-1.5 text-sm font-semibold text-lime-zest transition hover:bg-charcoal-soft"
              >
                <LayoutDashboard className="h-3.5 w-3.5" />
                {user.role === "ADMIN"
                  ? "Admin Panel"
                  : user.role === "RESTAURANT"
                  ? "Partner Hub"
                  : "Rider Hub"}
              </Link>
            )}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="relative inline-flex items-center gap-2 rounded-full border border-border bg-white px-3.5 py-2 text-sm font-semibold text-charcoal transition hover:border-charcoal"
              aria-label="Open cart"
            >
              <ShoppingBag className="h-4 w-4" />
              <span className="hidden sm:inline">Cart</span>
              {cartCount > 0 && (
                <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-lime-zest px-1.5 text-xs font-bold text-charcoal">
                  {cartCount}
                </span>
              )}
            </button>

            {user ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setMenuOpen((o) => !o)}
                  className="inline-flex items-center gap-2 rounded-full bg-charcoal px-3 py-1.5 text-sm font-medium text-white transition hover:bg-charcoal-soft"
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-lime-zest text-xs font-bold text-charcoal">
                    {user.fullName.charAt(0).toUpperCase()}
                  </span>
                  <span className="hidden max-w-[110px] truncate sm:inline">
                    {user.fullName.split(" ")[0]}
                  </span>
                  <ChevronDown className="h-3.5 w-3.5 text-white/70" />
                </button>

                {menuOpen && (
                  <div className="absolute right-0 mt-2 w-60 rounded-2xl border border-border bg-white p-2 shadow-card-hover">
                    <div className="mb-1 border-b border-border px-3 py-2">
                      <p className="truncate font-poppins text-sm font-semibold text-charcoal">
                        {user.fullName}
                      </p>
                      <p className="truncate text-xs text-muted">{user.email}</p>
                      <span className="mt-1 inline-block rounded-full bg-lime-soft px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-charcoal">
                        {user.role}
                      </span>
                    </div>

                    {user.role !== "CUSTOMER" && (
                      <Link
                        href={getRoleDashboardPath(user.role)}
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-charcoal hover:bg-lime-soft"
                      >
                        <LayoutDashboard className="h-4 w-4" />
                        Open Dashboard
                      </Link>
                    )}

                    <Link
                      href="/profile"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-charcoal hover:bg-surface-gray"
                    >
                      <User className="h-4 w-4 text-muted" />
                      Profile & Addresses
                    </Link>
                    <Link
                      href="/orders"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-charcoal hover:bg-surface-gray"
                    >
                      <Package className="h-4 w-4 text-muted" />
                      Order History
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="mt-1 flex w-full items-center gap-2.5 rounded-xl border-t border-border px-3 py-2 text-sm font-medium text-rose-600 hover:bg-rose-50"
                    >
                      <LogOut className="h-4 w-4" />
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="hidden items-center gap-2 sm:flex">
                <Link href="/login" className="btn-outline px-4 py-2 text-xs">
                  Log in
                </Link>
                <Link href="/signup" className="btn-lime px-4 py-2 text-xs">
                  Sign up
                </Link>
              </div>
            )}

            <button
              type="button"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border lg:hidden"
              onClick={() => setMobileOpen((o) => !o)}
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Nav Drawer */}
        {mobileOpen && (
          <div className="border-t border-border bg-white px-4 pb-4 pt-3 lg:hidden">
            <div className="flex flex-col gap-1.5">
              <Link
                href="/restaurants"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium hover:bg-surface-gray"
              >
                <UtensilsCrossed className="h-4 w-4 text-muted" />
                Browse Restaurants
              </Link>
              <Link
                href="/orders"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium hover:bg-surface-gray"
              >
                <Package className="h-4 w-4 text-muted" />
                My Orders
              </Link>
              {user && user.role !== "CUSTOMER" && (
                <Link
                  href={getRoleDashboardPath(user.role)}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2 rounded-xl bg-charcoal px-3 py-2 text-sm font-semibold text-lime-zest"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  Open {user.role} Dashboard
                </Link>
              )}
              {!user && (
                <div className="mt-2 flex gap-2">
                  <Link
                    href="/login"
                    onClick={() => setMobileOpen(false)}
                    className="btn-outline flex-1"
                  >
                    Log in
                  </Link>
                  <Link
                    href="/signup"
                    onClick={() => setMobileOpen(false)}
                    className="btn-lime flex-1"
                  >
                    Sign up
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      <CartDrawer />
    </>
  );
}
