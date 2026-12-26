"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Package, ArrowRight, Clock, Star, Loader2 } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { OrderStatusBadge } from "@/components/StatusBadge";
import { useApp } from "@/components/Providers";
import { formatPrice } from "@/lib/constants";

interface OrderListItem {
  id: string;
  orderNumber: string;
  orderStatus: string;
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: string;
  createdAt: string;
  restaurant: { name: string; slug: string; imageUrl: string };
  items: { id: string; itemNameSnapshot: string; quantity: number }[];
  review?: { id: string; rating: number } | null;
}

export default function OrdersPage() {
  const { user, authLoading } = useApp();
  const [orders, setOrders] = useState<OrderListItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      setLoading(false);
      return;
    }
    fetch("/api/orders?scope=customer", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => setOrders(d.orders || []))
      .finally(() => setLoading(false));
  }, [user, authLoading]);

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <h1 className="font-poppins text-3xl font-extrabold text-charcoal">
              My Orders
            </h1>
            <p className="mt-1 text-sm text-muted">
              Track live deliveries, view receipts, and rate your meals.
            </p>
          </div>
          <Link href="/restaurants" className="btn-lime px-4 py-2 text-xs">
            Order Again
          </Link>
        </div>

        {loading || authLoading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-charcoal" />
          </div>
        ) : !user ? (
          <div className="card py-16 text-center">
            <Package className="mx-auto h-10 w-10 text-muted" />
            <h2 className="mt-3 font-poppins text-xl font-bold text-charcoal">
              Sign in to view your orders
            </h2>
            <p className="mt-1 text-sm text-muted">
              Track active deliveries and review past favorites.
            </p>
            <Link href="/login" className="btn-lime mt-6">
              Log in
            </Link>
          </div>
        ) : orders.length === 0 ? (
          <div className="card py-16 text-center">
            <Package className="mx-auto h-10 w-10 text-muted" />
            <h2 className="mt-3 font-poppins text-xl font-bold text-charcoal">
              No orders yet
            </h2>
            <p className="mt-1 text-sm text-muted">
              Your delicious history starts with your first tap.
            </p>
            <Link href="/restaurants" className="btn-lime mt-6">
              Explore Restaurants
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <Link
                key={order.id}
                href={`/orders/${order.orderNumber}`}
                className="card flex flex-col gap-4 p-5 transition hover:-translate-y-0.5 hover:shadow-card-hover sm:flex-row sm:items-center"
              >
                <img
                  src={order.restaurant.imageUrl}
                  alt={order.restaurant.name}
                  className="h-20 w-20 shrink-0 rounded-2xl object-cover"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-poppins text-xs font-bold text-muted">
                      #{order.orderNumber}
                    </span>
                    <OrderStatusBadge status={order.orderStatus} />
                    {order.review && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-lime-soft px-2 py-0.5 text-[11px] font-bold text-charcoal">
                        <Star className="h-3 w-3 fill-charcoal" />
                        Rated {order.review.rating}/5
                      </span>
                    )}
                  </div>
                  <h2 className="mt-1 font-poppins text-lg font-bold text-charcoal">
                    {order.restaurant.name}
                  </h2>
                  <p className="truncate text-xs text-muted">
                    {order.items
                      .map((i) => `${i.quantity}× ${i.itemNameSnapshot}`)
                      .join(", ")}
                  </p>
                  <p className="mt-1 inline-flex items-center gap-1 text-[11px] text-muted">
                    <Clock className="h-3 w-3" />
                    {new Date(order.createdAt).toLocaleString()} •{" "}
                    {order.paymentMethod} ({order.paymentStatus})
                  </p>
                </div>

                <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                  <p className="font-inter text-lg font-extrabold text-charcoal">
                    {formatPrice(order.totalAmount)}
                  </p>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-charcoal">
                    Track / Details <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
