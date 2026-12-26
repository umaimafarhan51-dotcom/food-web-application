"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  MapPin,
  CreditCard,
  Banknote,
  Tag,
  ShieldCheck,
  Loader2,
  ShoppingBag,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { useApp } from "@/components/Providers";
import { formatPrice } from "@/lib/constants";

const FREE_DELIVERY_THRESHOLD = 35;

export default function CheckoutPage() {
  const router = useRouter();
  const { user, authLoading, cart, cartSubtotal, clearCart, selectedLocation, toast } =
    useApp();

  const [selectedAddressId, setSelectedAddressId] = useState<string>("");
  const [customAddress, setCustomAddress] = useState(selectedLocation);
  const [notes, setNotes] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"COD" | "CARD">("COD");
  const [cardNumber, setCardNumber] = useState("4242 •••• •••• 4242");
  const [cardExpiry, setCardExpiry] = useState("12/28");
  const [cardCvc, setCardCvc] = useState("842");
  const [cardHolder, setCardHolder] = useState("");

  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    description: string;
    discount: number;
  } | null>(null);
  const [couponError, setCouponError] = useState("");
  const [applyingCoupon, setApplyingCoupon] = useState(false);
  const [placing, setPlacing] = useState(false);

  useEffect(() => {
    if (user?.fullName && !cardHolder) setCardHolder(user.fullName);
    if (user?.addresses?.length && !selectedAddressId) {
      const def =
        user.addresses.find((a) => a.isDefault) || user.addresses[0];
      setSelectedAddressId(def.id);
      setCustomAddress(`${def.fullAddress}, ${def.city}`);
    }
  }, [user, cardHolder, selectedAddressId]);

  const effectiveDeliveryFee =
    cart.items.length === 0 || cartSubtotal >= FREE_DELIVERY_THRESHOLD
      ? 0
      : cart.deliveryFee;
  const discount = appliedCoupon ? appliedCoupon.discount : 0;
  const finalTotal = Math.max(0, cartSubtotal + effectiveDeliveryFee - discount);

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    setApplyingCoupon(true);
    setCouponError("");
    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: couponInput.trim(), subtotal: cartSubtotal }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAppliedCoupon(null);
        setCouponError(data.error || "Invalid coupon");
        return;
      }
      setAppliedCoupon({
        code: data.coupon.code,
        description: data.coupon.description,
        discount: data.discount,
      });
      toast(`Coupon ${data.coupon.code} applied! Saved ${formatPrice(data.discount)}.`);
    } catch {
      setCouponError("Unable to validate coupon.");
    } finally {
      setApplyingCoupon(false);
    }
  };

  const handlePlaceOrder = async () => {
    if (!user) {
      toast("Please sign in to place your order.", "info");
      router.push("/login");
      return;
    }
    if (!customAddress.trim() || customAddress.trim().length < 5) {
      toast("Please enter a valid delivery address.", "error");
      return;
    }
    if (!cart.restaurantId || cart.items.length === 0) return;

    const digits = cardNumber.replace(/\D/g, "");
    const cardLast4 = digits.length >= 4 ? digits.slice(-4) : "4242";

    setPlacing(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          restaurantId: cart.restaurantId,
          addressId: selectedAddressId || undefined,
          deliveryAddress: customAddress.trim(),
          paymentMethod,
          couponCode: appliedCoupon?.code || null,
          notes: notes.trim() || null,
          cardLast4: paymentMethod === "CARD" ? cardLast4 : null,
          items: cart.items.map((i) => ({ itemId: i.itemId, quantity: i.quantity })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || "Could not place order.", "error");
        return;
      }
      clearCart();
      toast(`Order ${data.order.orderNumber} placed successfully!`);
      router.push(`/orders/${data.order.orderNumber}`);
    } catch {
      toast("Network error while placing order.", "error");
    } finally {
      setPlacing(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <h1 className="font-poppins text-3xl font-extrabold text-charcoal">
          Checkout
        </h1>
        <p className="mt-1 text-sm text-muted">
          Confirm your delivery address, payment method, and order summary.
        </p>

        {cart.items.length === 0 ? (
          <div className="card mt-8 flex flex-col items-center justify-center py-20 text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-lime-soft">
              <ShoppingBag className="h-8 w-8 text-charcoal" />
            </div>
            <h2 className="font-poppins text-xl font-bold text-charcoal">
              Your cart is empty
            </h2>
            <p className="mt-1 text-sm text-muted">
              Add your favorite dishes before checking out.
            </p>
            <Link href="/restaurants" className="btn-lime mt-6">
              Browse Restaurants
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid gap-8 lg:grid-cols-12">
            {/* Left Form */}
            <div className="space-y-6 lg:col-span-7">
              {!authLoading && !user && (
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-lime-zest bg-lime-soft p-5">
                  <div>
                    <p className="font-poppins text-sm font-bold text-charcoal">
                      Sign in required to place your order
                    </p>
                    <p className="text-xs text-charcoal/75">
                      Use a quick demo login on the sign-in screen to test checkout instantly.
                    </p>
                  </div>
                  <Link href="/login" className="btn-charcoal px-5 py-2 text-xs">
                    Sign In
                  </Link>
                </div>
              )}

              {/* 1. Delivery Address */}
              <section className="card p-6">
                <div className="mb-4 flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-charcoal text-lime-zest">
                    <MapPin className="h-4 w-4" />
                  </span>
                  <h2 className="font-poppins text-lg font-bold text-charcoal">
                    Delivery Address
                  </h2>
                </div>

                {user?.addresses && user.addresses.length > 0 && (
                  <div className="mb-4 grid gap-2.5 sm:grid-cols-2">
                    {user.addresses.map((addr) => {
                      const active = selectedAddressId === addr.id;
                      return (
                        <button
                          key={addr.id}
                          type="button"
                          onClick={() => {
                            setSelectedAddressId(addr.id);
                            setCustomAddress(`${addr.fullAddress}, ${addr.city}`);
                          }}
                          className={`rounded-2xl border p-3.5 text-left transition ${
                            active
                              ? "border-charcoal bg-lime-soft/70"
                              : "border-border hover:border-charcoal/40"
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-poppins text-xs font-bold text-charcoal">
                              {addr.label}
                            </span>
                            {active && (
                              <CheckCircle2 className="h-4 w-4 text-charcoal" />
                            )}
                          </div>
                          <p className="mt-1 text-xs text-muted">
                            {addr.fullAddress}, {addr.city}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                )}

                <label className="mb-1.5 block text-xs font-semibold text-charcoal">
                  Full Delivery Address
                </label>
                <input
                  value={customAddress}
                  onChange={(e) => {
                    setCustomAddress(e.target.value);
                    setSelectedAddressId("");
                  }}
                  placeholder="Street address, apartment, city..."
                  className="input-field"
                />

                <label className="mb-1.5 mt-4 block text-xs font-semibold text-charcoal">
                  Delivery / Kitchen Notes (optional)
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Ring doorbell twice, extra napkins, no onions..."
                  className="input-field resize-none"
                />
              </section>

              {/* 2. Payment Method */}
              <section className="card p-6">
                <div className="mb-4 flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-charcoal text-lime-zest">
                    <CreditCard className="h-4 w-4" />
                  </span>
                  <h2 className="font-poppins text-lg font-bold text-charcoal">
                    Payment Method
                  </h2>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("COD")}
                    className={`flex items-center gap-3 rounded-2xl border p-4 text-left transition ${
                      paymentMethod === "COD"
                        ? "border-charcoal bg-lime-soft"
                        : "border-border hover:border-charcoal/40"
                    }`}
                  >
                    <Banknote className="h-5 w-5 shrink-0 text-charcoal" />
                    <div>
                      <p className="font-poppins text-sm font-bold text-charcoal">
                        Cash on Delivery
                      </p>
                      <p className="text-[11px] text-muted">
                        Pay rider when food arrives
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod("CARD")}
                    className={`flex items-center gap-3 rounded-2xl border p-4 text-left transition ${
                      paymentMethod === "CARD"
                        ? "border-charcoal bg-lime-soft"
                        : "border-border hover:border-charcoal/40"
                    }`}
                  >
                    <CreditCard className="h-5 w-5 shrink-0 text-charcoal" />
                    <div>
                      <p className="font-poppins text-sm font-bold text-charcoal">
                        Online Card (Demo)
                      </p>
                      <p className="text-[11px] text-muted">
                        Simulated instant payment
                      </p>
                    </div>
                  </button>
                </div>

                {paymentMethod === "CARD" && (
                  <div className="mt-4 rounded-2xl border border-border bg-surface-gray p-4">
                    <p className="mb-3 flex items-center gap-1.5 text-[11px] font-semibold text-charcoal">
                      <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                      Simulated MVP Payment — only the last 4 digits are stored.
                    </p>
                    <div className="space-y-3">
                      <input
                        value={cardHolder}
                        onChange={(e) => setCardHolder(e.target.value)}
                        placeholder="Cardholder Name"
                        className="input-field"
                      />
                      <input
                        value={cardNumber}
                        onChange={(e) => setCardNumber(e.target.value)}
                        placeholder="4242 4242 4242 4242"
                        className="input-field"
                      />
                      <div className="grid grid-cols-2 gap-3">
                        <input
                          value={cardExpiry}
                          onChange={(e) => setCardExpiry(e.target.value)}
                          placeholder="MM/YY"
                          className="input-field"
                        />
                        <input
                          value={cardCvc}
                          onChange={(e) => setCardCvc(e.target.value)}
                          placeholder="CVC"
                          className="input-field"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </section>
            </div>

            {/* Right Summary */}
            <div className="lg:col-span-5">
              <div className="card sticky top-24 p-6">
                <h2 className="font-poppins text-lg font-bold text-charcoal">
                  Order Summary
                </h2>
                <p className="text-xs text-muted">
                  From{" "}
                  <strong className="text-charcoal">{cart.restaurantName}</strong>
                </p>

                <div className="mt-4 max-h-60 space-y-3 overflow-y-auto pr-1">
                  {cart.items.map((item) => (
                    <div
                      key={item.itemId}
                      className="flex items-center gap-3 text-sm"
                    >
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        className="h-12 w-12 rounded-xl object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium text-charcoal">
                          {item.quantity}× {item.name}
                        </p>
                        <p className="text-xs text-muted">
                          {formatPrice(item.price)} each
                        </p>
                      </div>
                      <span className="font-semibold text-charcoal">
                        {formatPrice(item.price * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Coupon Form */}
                <form
                  onSubmit={handleApplyCoupon}
                  className="mt-5 flex gap-2 border-t border-border pt-4"
                >
                  <div className="relative flex-1">
                    <Tag className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                    <input
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      placeholder="Promo code (e.g. ZEST20)"
                      className="input-field py-2 pl-9 text-xs uppercase"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={applyingCoupon}
                    className="btn-charcoal px-4 py-2 text-xs"
                  >
                    {applyingCoupon ? "..." : "Apply"}
                  </button>
                </form>
                {couponError && (
                  <p className="mt-1.5 text-xs text-rose-600">{couponError}</p>
                )}
                {appliedCoupon && (
                  <div className="mt-2 flex items-center justify-between rounded-xl bg-lime-soft px-3 py-2 text-xs font-semibold text-charcoal">
                    <span>
                      {appliedCoupon.code} applied (-{formatPrice(appliedCoupon.discount)})
                    </span>
                    <button
                      type="button"
                      onClick={() => setAppliedCoupon(null)}
                      className="underline"
                    >
                      Remove
                    </button>
                  </div>
                )}

                {/* Totals */}
                <div className="mt-5 space-y-2 border-t border-border pt-4 text-sm">
                  <div className="flex justify-between text-muted">
                    <span>Subtotal</span>
                    <span className="font-medium text-charcoal">
                      {formatPrice(cartSubtotal)}
                    </span>
                  </div>
                  <div className="flex justify-between text-muted">
                    <span>Delivery Fee</span>
                    <span className="font-medium text-charcoal">
                      {effectiveDeliveryFee === 0 ? (
                        <span className="font-semibold text-emerald-600">FREE</span>
                      ) : (
                        formatPrice(effectiveDeliveryFee)
                      )}
                    </span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-emerald-700">
                      <span>Discount</span>
                      <span className="font-semibold">-{formatPrice(discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between border-t border-border pt-3 font-poppins text-lg font-extrabold text-charcoal">
                    <span>Total</span>
                    <span>{formatPrice(finalTotal)}</span>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={placing}
                  onClick={handlePlaceOrder}
                  className="btn-lime mt-6 w-full py-3.5 text-base"
                >
                  {placing ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : (
                    <>
                      Place Order • {formatPrice(finalTotal)}
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
