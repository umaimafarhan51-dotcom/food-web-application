"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Bike,
  CheckCircle2,
  Clock,
  Loader2,
  MapPin,
  Phone,
  RefreshCw,
  Star,
  Store,
  XCircle,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { OrderStatusBadge } from "@/components/StatusBadge";
import { useApp } from "@/components/Providers";
import {
  ORDER_LIFECYCLE_STEPS,
  ORDER_STATUS_META,
  type OrderStatus,
  formatPrice,
} from "@/lib/constants";

interface OrderDetail {
  id: string;
  orderNumber: string;
  orderStatus: OrderStatus;
  deliveryAddressSnapshot: string;
  subtotal: number;
  deliveryFee: number;
  discount: number;
  totalAmount: number;
  couponCode?: string | null;
  paymentMethod: string;
  paymentStatus: string;
  notes?: string | null;
  createdAt: string;
  restaurant: {
    id: string;
    name: string;
    slug: string;
    address: string;
    phone?: string | null;
    imageUrl: string;
  };
  rider?: { fullName: string; phone?: string | null } | null;
  items: {
    id: string;
    itemNameSnapshot: string;
    itemImageSnapshot: string;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
  }[];
  payments: { transactionReference: string; cardLast4?: string | null; paymentStatus: string }[];
  review?: { rating: number; comment?: string | null } | null;
}

export default function OrderTrackingPage() {
  const { id } = useParams<{ id: string }>();
  const { user, toast } = useApp();
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  const loadOrder = useCallback(async () => {
    try {
      const res = await fetch(`/api/orders/${id}`, { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to load order.");
        return;
      }
      setOrder(data.order);
      setError("");
    } catch {
      setError("Network error.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadOrder();
    const timer = setInterval(loadOrder, 6000);
    return () => clearInterval(timer);
  }, [loadOrder]);

  const handleCancel = async () => {
    if (!order) return;
    const res = await fetch(`/api/orders/${order.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderStatus: "CANCELLED" }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast(data.error || "Could not cancel order.", "error");
      return;
    }
    setOrder(data.order);
    toast("Order cancelled.", "info");
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!order) return;
    setSubmittingReview(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId: order.id, rating, comment }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || "Could not submit review.", "error");
        return;
      }
      toast("Thank you for rating your order!");
      loadOrder();
    } finally {
      setSubmittingReview(false);
    }
  };

  const meta = order ? ORDER_STATUS_META[order.orderStatus] : null;
  const activeStep = meta ? meta.stepIndex : -1;
  const isTerminalFail =
    order?.orderStatus === "CANCELLED" || order?.orderStatus === "REJECTED";

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-center justify-between">
          <Link
            href="/orders"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-charcoal"
          >
            <ArrowLeft className="h-4 w-4" />
            All Orders
          </Link>
          <button
            type="button"
            onClick={loadOrder}
            className="btn-outline px-3.5 py-1.5 text-xs"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh Status
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-charcoal" />
          </div>
        ) : error || !order ? (
          <div className="card p-10 text-center">
            <XCircle className="mx-auto h-10 w-10 text-rose-500" />
            <h1 className="mt-3 font-poppins text-xl font-bold text-charcoal">
              {error || "Order not found"}
            </h1>
            {!user && (
              <Link href="/login" className="btn-lime mt-5">
                Sign In to Track Order
              </Link>
            )}
          </div>
        ) : (
          <div className="space-y-6">
            {/* Hero Status Card */}
            <section className="overflow-hidden rounded-3xl bg-charcoal p-6 text-white shadow-card-hover sm:p-8">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-lime-zest">
                    Live Order Tracker • #{order.orderNumber}
                  </p>
                  <h1 className="mt-2 font-poppins text-2xl font-extrabold sm:text-3xl">
                    {meta?.label || order.orderStatus}
                  </h1>
                  <p className="mt-1 text-sm text-white/75">{meta?.description}</p>
                </div>
                <OrderStatusBadge status={order.orderStatus} />
              </div>

              {/* 8-Step Order Lifecycle Bar */}
              {!isTerminalFail && (
                <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
                  {ORDER_LIFECYCLE_STEPS.map((step, idx) => {
                    const completed = idx <= activeStep;
                    const current = idx === activeStep;
                    return (
                      <div key={step} className="flex flex-col items-start gap-2">
                        <div
                          className={`h-2 w-full rounded-full transition-all ${
                            completed ? "bg-lime-zest" : "bg-white/15"
                          }`}
                        />
                        <div className="flex items-center gap-1">
                          {completed ? (
                            <CheckCircle2
                              className={`h-3.5 w-3.5 shrink-0 ${
                                current ? "text-lime-zest" : "text-lime-zest/75"
                              }`}
                            />
                          ) : (
                            <Clock className="h-3.5 w-3.5 shrink-0 text-white/35" />
                          )}
                          <span
                            className={`text-[10px] font-semibold leading-tight ${
                              completed ? "text-white" : "text-white/40"
                            }`}
                          >
                            {ORDER_STATUS_META[step].label}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {order.orderStatus === "PENDING" && user?.role === "CUSTOMER" && (
                <div className="mt-6 border-t border-white/10 pt-4">
                  <button
                    type="button"
                    onClick={handleCancel}
                    className="rounded-full border border-rose-400/50 px-4 py-1.5 text-xs font-semibold text-rose-300 transition hover:bg-rose-500/20"
                  >
                    Cancel Pending Order
                  </button>
                </div>
              )}
            </section>

            <div className="grid gap-6 lg:grid-cols-12">
              {/* Details */}
              <div className="space-y-6 lg:col-span-7">
                {/* Restaurant & Rider */}
                <div className="card grid gap-4 p-6 sm:grid-cols-2">
                  <div>
                    <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-muted">
                      <Store className="h-3.5 w-3.5" /> Restaurant
                    </p>
                    <Link
                      href={`/restaurants/${order.restaurant.slug}`}
                      className="mt-1 block font-poppins text-base font-bold text-charcoal hover:underline"
                    >
                      {order.restaurant.name}
                    </Link>
                    <p className="text-xs text-muted">{order.restaurant.address}</p>
                    {order.restaurant.phone && (
                      <p className="mt-1 inline-flex items-center gap-1 text-xs text-charcoal">
                        <Phone className="h-3 w-3" /> {order.restaurant.phone}
                      </p>
                    )}
                  </div>

                  <div>
                    <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-muted">
                      <Bike className="h-3.5 w-3.5" /> Delivery Rider
                    </p>
                    {order.rider ? (
                      <>
                        <p className="mt-1 font-poppins text-base font-bold text-charcoal">
                          {order.rider.fullName}
                        </p>
                        <p className="text-xs text-muted">
                          {order.rider.phone || "On the way with your meal"}
                        </p>
                      </>
                    ) : (
                      <p className="mt-1 text-xs text-muted">
                        Waiting for admin to assign a nearby rider.
                      </p>
                    )}
                  </div>

                  <div className="border-t border-border pt-4 sm:col-span-2">
                    <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-muted">
                      <MapPin className="h-3.5 w-3.5" /> Drop-off Address
                    </p>
                    <p className="mt-1 text-sm font-medium text-charcoal">
                      {order.deliveryAddressSnapshot}
                    </p>
                    {order.notes && (
                      <p className="mt-1 rounded-xl bg-surface-gray px-3 py-1.5 text-xs text-muted">
                        Note: {order.notes}
                      </p>
                    )}
                  </div>
                </div>

                {/* Review Form (when Delivered) */}
                {order.orderStatus === "DELIVERED" && (
                  <div className="card p-6">
                    <h2 className="font-poppins text-lg font-bold text-charcoal">
                      {order.review ? "Your Review" : "Rate Your Experience"}
                    </h2>
                    {order.review ? (
                      <div className="mt-3">
                        <div className="flex gap-1">
                          {[1, 2, 3, 4, 5].map((n) => (
                            <Star
                              key={n}
                              className={`h-5 w-5 ${
                                n <= order.review!.rating
                                  ? "fill-lime-zest text-charcoal"
                                  : "text-border"
                              }`}
                            />
                          ))}
                        </div>
                        {order.review.comment && (
                          <p className="mt-2 text-sm text-charcoal/85">
                            {order.review.comment}
                          </p>
                        )}
                      </div>
                    ) : (
                      <form onSubmit={handleReviewSubmit} className="mt-3 space-y-3">
                        <div className="flex gap-2">
                          {[1, 2, 3, 4, 5].map((n) => (
                            <button
                              key={n}
                              type="button"
                              onClick={() => setRating(n)}
                              className="rounded-xl border border-border p-2 transition hover:border-charcoal"
                            >
                              <Star
                                className={`h-5 w-5 ${
                                  n <= rating
                                    ? "fill-lime-zest text-charcoal"
                                    : "text-muted-light"
                                }`}
                              />
                            </button>
                          ))}
                        </div>
                        <textarea
                          rows={2}
                          value={comment}
                          onChange={(e) => setComment(e.target.value)}
                          placeholder="How was the food & delivery speed?"
                          className="input-field resize-none"
                        />
                        <button
                          type="submit"
                          disabled={submittingReview}
                          className="btn-lime"
                        >
                          {submittingReview ? "Submitting..." : "Submit Review"}
                        </button>
                      </form>
                    )}
                  </div>
                )}
              </div>

              {/* Receipt */}
              <div className="lg:col-span-5">
                <div className="card p-6">
                  <h2 className="font-poppins text-lg font-bold text-charcoal">
                    Order Receipt
                  </h2>
                  <div className="mt-4 space-y-3">
                    {order.items.map((item) => (
                      <div key={item.id} className="flex items-center gap-3 text-sm">
                        <img
                          src={item.itemImageSnapshot}
                          alt={item.itemNameSnapshot}
                          className="h-11 w-11 rounded-xl object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-medium text-charcoal">
                            {item.quantity}× {item.itemNameSnapshot}
                          </p>
                          <p className="text-xs text-muted">
                            {formatPrice(item.unitPrice)} each
                          </p>
                        </div>
                        <span className="font-semibold text-charcoal">
                          {formatPrice(item.totalPrice)}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="mt-5 space-y-2 border-t border-border pt-4 text-sm">
                    <div className="flex justify-between text-muted">
                      <span>Subtotal</span>
                      <span>{formatPrice(order.subtotal)}</span>
                    </div>
                    <div className="flex justify-between text-muted">
                      <span>Delivery Fee</span>
                      <span>
                        {order.deliveryFee === 0
                          ? "FREE"
                          : formatPrice(order.deliveryFee)}
                      </span>
                    </div>
                    {order.discount > 0 && (
                      <div className="flex justify-between text-emerald-700">
                        <span>Discount ({order.couponCode})</span>
                        <span>-{formatPrice(order.discount)}</span>
                      </div>
                    )}
                    <div className="flex justify-between border-t border-border pt-2.5 font-poppins text-lg font-extrabold text-charcoal">
                      <span>Total</span>
                      <span>{formatPrice(order.totalAmount)}</span>
                    </div>
                  </div>

                  <div className="mt-4 rounded-xl bg-surface-gray p-3 text-xs text-muted">
                    <p>
                      Payment:{" "}
                      <strong className="text-charcoal">
                        {order.paymentMethod === "CARD"
                          ? `Card (•••• ${order.payments[0]?.cardLast4 || "4242"})`
                          : "Cash on Delivery"}
                      </strong>
                    </p>
                    <p className="mt-0.5">
                      Status:{" "}
                      <strong className="text-charcoal">{order.paymentStatus}</strong>
                    </p>
                    {order.payments[0] && (
                      <p className="mt-0.5 truncate">
                        Ref: {order.payments[0].transactionReference}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
