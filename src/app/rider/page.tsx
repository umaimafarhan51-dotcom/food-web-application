"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Bike,
  CheckCircle2,
  Clock,
  History,
  Loader2,
  MapPin,
  Navigation,
  Phone,
  Store,
  Banknote,
} from "lucide-react";
import { DashboardShell } from "@/components/DashboardShell";
import { OrderStatusBadge } from "@/components/StatusBadge";
import { useApp } from "@/components/Providers";
import { formatPrice } from "@/lib/constants";

interface RiderOrder {
  id: string;
  orderNumber: string;
  orderStatus: string;
  deliveryAddressSnapshot: string;
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: string;
  notes?: string | null;
  createdAt: string;
  restaurant: { name: string; address: string; phone?: string | null };
  customer: { fullName: string; phone?: string | null };
  items: { id: string; itemNameSnapshot: string; quantity: number }[];
}

export default function RiderDashboardPage() {
  const { user, authLoading, toast } = useApp();
  const [tab, setTab] = useState("active");
  const [orders, setOrders] = useState<RiderOrder[]>([]);
  const [loading, setLoading] = useState(true);

  const loadOrders = useCallback(async () => {
    try {
      const res = await fetch("/api/orders", { cache: "no-store" });
      const data = await res.json();
      setOrders(data.orders || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authLoading) return;
    if (!user || (user.role !== "RIDER" && user.role !== "ADMIN")) {
      setLoading(false);
      return;
    }
    loadOrders();
  }, [user, authLoading, loadOrders]);

  if (!authLoading && (!user || (user.role !== "RIDER" && user.role !== "ADMIN"))) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface-gray p-4">
        <div className="card max-w-md p-8 text-center">
          <Bike className="mx-auto h-10 w-10 text-charcoal" />
          <h1 className="mt-3 font-poppins text-2xl font-bold text-charcoal">
            Rider Access Required
          </h1>
          <p className="mt-1 text-sm text-muted">
            Sign in with the demo Rider account (<code>rider@zestora.app</code>) to view
            assigned deliveries.
          </p>
          <Link href="/login" className="btn-lime mt-6 w-full">
            Go to Login
          </Link>
        </div>
      </div>
    );
  }

  const updateStatus = async (orderId: string, nextStatus: string) => {
    const res = await fetch(`/api/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderStatus: nextStatus }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast(data.error || "Could not update status", "error");
      return;
    }
    toast(`Delivery updated to ${nextStatus.replace(/_/g, " ")}!`);
    loadOrders();
  };

  const activeDeliveries = orders.filter(
    (o) => !["DELIVERED", "CANCELLED", "REJECTED"].includes(o.orderStatus)
  );
  const completedDeliveries = orders.filter((o) => o.orderStatus === "DELIVERED");
  const codToCollect = activeDeliveries
    .filter((o) => o.paymentMethod === "COD")
    .reduce((sum, o) => sum + o.totalAmount, 0);

  return (
    <DashboardShell
      roleTitle="Rider Console"
      roleSubtitle="Pickups & doorstep drops"
      activeTab={tab}
      onSelectTab={setTab}
      navItems={[
        {
          id: "active",
          label: "Assigned Deliveries",
          icon: <Navigation className="h-4 w-4" />,
          badge: activeDeliveries.length,
        },
        { id: "history", label: "Delivery History", icon: <History className="h-4 w-4" /> },
      ]}
    >
      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-charcoal" />
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="card p-5">
              <div className="flex items-center justify-between text-muted">
                <span className="text-xs font-semibold">Active Deliveries</span>
                <Bike className="h-4 w-4 text-charcoal" />
              </div>
              <p className="mt-2 font-poppins text-2xl font-extrabold text-charcoal">
                {activeDeliveries.length}
              </p>
            </div>
            <div className="card p-5">
              <div className="flex items-center justify-between text-muted">
                <span className="text-xs font-semibold">Completed Trips</span>
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              </div>
              <p className="mt-2 font-poppins text-2xl font-extrabold text-charcoal">
                {completedDeliveries.length}
              </p>
            </div>
            <div className="card p-5">
              <div className="flex items-center justify-between text-muted">
                <span className="text-xs font-semibold">COD to Collect</span>
                <Banknote className="h-4 w-4 text-coral" />
              </div>
              <p className="mt-2 font-poppins text-2xl font-extrabold text-charcoal">
                {formatPrice(codToCollect)}
              </p>
            </div>
          </div>

          {tab === "active" ? (
            activeDeliveries.length === 0 ? (
              <div className="card py-16 text-center">
                <Clock className="mx-auto h-10 w-10 text-muted" />
                <h2 className="mt-3 font-poppins text-lg font-bold text-charcoal">
                  All caught up!
                </h2>
                <p className="mt-1 text-sm text-muted">
                  No active deliveries assigned right now.
                </p>
              </div>
            ) : (
              <div className="grid gap-5 lg:grid-cols-2">
                {activeDeliveries.map((o) => (
                  <div key={o.id} className="card flex flex-col gap-4 p-6">
                    <div className="flex items-center justify-between">
                      <span className="font-poppins text-base font-extrabold text-charcoal">
                        #{o.orderNumber}
                      </span>
                      <OrderStatusBadge status={o.orderStatus} />
                    </div>

                    <div className="space-y-3 rounded-2xl bg-surface-gray p-4 text-xs">
                      <div>
                        <p className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-muted">
                          <Store className="h-3.5 w-3.5 text-charcoal" /> Pickup
                        </p>
                        <p className="mt-0.5 font-poppins text-sm font-bold text-charcoal">
                          {o.restaurant.name}
                        </p>
                        <p className="text-muted">{o.restaurant.address}</p>
                      </div>
                      <div className="border-t border-border pt-3">
                        <p className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-muted">
                          <MapPin className="h-3.5 w-3.5 text-coral" /> Drop-off
                        </p>
                        <p className="mt-0.5 font-poppins text-sm font-bold text-charcoal">
                          {o.customer.fullName}
                        </p>
                        <p className="text-muted">{o.deliveryAddressSnapshot}</p>
                        {o.customer.phone && (
                          <p className="mt-1 inline-flex items-center gap-1 font-medium text-charcoal">
                            <Phone className="h-3 w-3" /> {o.customer.phone}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="text-xs text-muted">
                      <strong className="text-charcoal">Items:</strong>{" "}
                      {o.items
                        .map((i) => `${i.quantity}× ${i.itemNameSnapshot}`)
                        .join(", ")}
                    </div>

                    {o.notes && (
                      <p className="rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-800">
                        Customer note: {o.notes}
                      </p>
                    )}

                    <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
                      <div>
                        <p className="text-[11px] font-semibold uppercase text-muted">
                          {o.paymentMethod === "COD" ? "Collect Cash" : "Paid Online"}
                        </p>
                        <p className="font-inter text-lg font-extrabold text-charcoal">
                          {formatPrice(o.totalAmount)}
                        </p>
                      </div>

                      <div className="flex gap-2">
                        {o.orderStatus === "RIDER_ASSIGNED" && (
                          <button
                            type="button"
                            onClick={() => updateStatus(o.id, "PICKED_UP")}
                            className="btn-charcoal px-4 py-2 text-xs"
                          >
                            Mark Picked Up
                          </button>
                        )}
                        {o.orderStatus === "PICKED_UP" && (
                          <button
                            type="button"
                            onClick={() => updateStatus(o.id, "OUT_FOR_DELIVERY")}
                            className="btn-charcoal px-4 py-2 text-xs"
                          >
                            Out for Delivery
                          </button>
                        )}
                        {(o.orderStatus === "OUT_FOR_DELIVERY" ||
                          o.orderStatus === "PICKED_UP") && (
                          <button
                            type="button"
                            onClick={() => updateStatus(o.id, "DELIVERED")}
                            className="btn-lime px-4 py-2 text-xs"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Mark Delivered
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )
          ) : (
            <div className="card overflow-hidden p-6">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-border text-xs uppercase text-muted">
                    <tr>
                      <th className="py-2.5 pr-4">Order</th>
                      <th className="py-2.5 pr-4">Restaurant</th>
                      <th className="py-2.5 pr-4">Customer</th>
                      <th className="py-2.5 pr-4">Payment</th>
                      <th className="py-2.5 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/70">
                    {completedDeliveries.map((o) => (
                      <tr key={o.id}>
                        <td className="py-3 pr-4 font-poppins text-xs font-bold">
                          #{o.orderNumber}
                        </td>
                        <td className="py-3 pr-4 text-xs">{o.restaurant.name}</td>
                        <td className="py-3 pr-4 text-xs text-muted">
                          {o.customer.fullName}
                        </td>
                        <td className="py-3 pr-4 text-xs">
                          {o.paymentMethod} ({o.paymentStatus})
                        </td>
                        <td className="py-3 text-right font-semibold">
                          {formatPrice(o.totalAmount)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </DashboardShell>
  );
}
