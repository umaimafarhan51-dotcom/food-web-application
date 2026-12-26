"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, LogOut, Menu, X } from "lucide-react";
import { ZestoraLogo } from "./ZestoraLogo";
import { useApp } from "./Providers";

export interface NavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  badge?: number;
}

interface DashboardShellProps {
  roleTitle: string;
  roleSubtitle: string;
  navItems: NavItem[];
  activeTab: string;
  onSelectTab: (id: string) => void;
  children: React.ReactNode;
}

export function DashboardShell({
  roleTitle,
  roleSubtitle,
  navItems,
  activeTab,
  onSelectTab,
  children,
}: DashboardShellProps) {
  const { user, logout } = useApp();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    router.push("/login");
  };

  return (
    <div className="flex min-h-screen bg-surface-gray">
      {/* Desktop Charcoal Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col bg-charcoal text-white lg:flex">
        <div className="border-b border-white/10 px-6 py-5">
          <Link href="/">
            <ZestoraLogo variant="dark" size="sm" />
          </Link>
          <p className="mt-3 text-[11px] font-bold uppercase tracking-[0.18em] text-lime-zest">
            {roleTitle}
          </p>
          <p className="text-xs text-white/55">{roleSubtitle}</p>
        </div>

        <nav className="flex-1 space-y-1 p-4">
          {navItems.map((item) => {
            const active = item.id === activeTab;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                  active
                    ? "bg-lime-zest font-semibold text-charcoal shadow-glow"
                    : "text-white/75 hover:bg-white/10 hover:text-white"
                }`}
              >
                <span className="flex items-center gap-3">
                  {item.icon}
                  {item.label}
                </span>
                {item.badge !== undefined && item.badge > 0 && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                      active
                        ? "bg-charcoal text-lime-zest"
                        : "bg-coral text-white"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-4">
          <Link
            href="/"
            className="mb-2 flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-medium text-white/70 transition hover:bg-white/10 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Customer Store
          </Link>
          {user && (
            <div className="rounded-xl bg-white/5 p-3">
              <p className="truncate font-poppins text-xs font-semibold text-white">
                {user.fullName}
              </p>
              <p className="truncate text-[11px] text-white/55">{user.email}</p>
              <button
                type="button"
                onClick={handleLogout}
                className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-lime-zest hover:underline"
              >
                <LogOut className="h-3 w-3" />
                Sign Out
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative flex w-72 flex-col bg-charcoal text-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
              <ZestoraLogo variant="dark" size="sm" />
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="rounded-full p-1 text-white/70 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 space-y-1 p-4">
              {navItems.map((item) => {
                const active = item.id === activeTab;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onSelectTab(item.id);
                      setSidebarOpen(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                      active
                        ? "bg-lime-zest font-semibold text-charcoal"
                        : "text-white/75 hover:bg-white/10"
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      {item.icon}
                      {item.label}
                    </span>
                    {item.badge !== undefined && item.badge > 0 && (
                      <span className="rounded-full bg-coral px-2 py-0.5 text-[11px] font-bold text-white">
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-white px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-xl border border-border p-2 lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div>
              <h1 className="font-poppins text-base font-bold text-charcoal sm:text-lg">
                {navItems.find((n) => n.id === activeTab)?.label || roleTitle}
              </h1>
            </div>
          </div>

          <Link
            href="/"
            className="btn-outline hidden px-4 py-1.5 text-xs sm:inline-flex"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Customer Site
          </Link>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
