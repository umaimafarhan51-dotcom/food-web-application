"use client";

import React from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { X, Plus, Minus, Trash2, ShoppingBag, ArrowRight, Truck } from "lucide-react";
import { useApp } from "./Providers";
import { formatPrice } from "@/lib/constants";

const FREE_DELIVERY_THRESHOLD = 35;

export function CartDrawer() {
  const {
    cart,
    cartOpen,
    setCartOpen,
    updateQuantity,
    removeFromCart,
    clearCart,
    cartSubtotal,
  } = useApp();

  const freeDeliveryLeft = Math.max(0, FREE_DELIVERY_THRESHOLD - cartSubtotal);
  const progress = Math.min(100, (cartSubtotal / FREE_DELIVERY_THRESHOLD) * 100);
  const effectiveDeliveryFee =
    cart.items.length === 0 || freeDeliveryLeft === 0 ? 0 : cart.deliveryFee;

  return (
    <AnimatePresence>
      {cartOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCartOpen(false)}
            className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs"
          />
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 300 }}
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col bg-white shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-border px-5 py-4">
              <div>
                <h2 className="font-poppins text-lg font-bold text-charcoal">
                  Your Cravings Cart
                </h2>
                {cart.restaurantName && (
                  <p className="text-xs text-muted">
                    Ordering from{" "}
                    <Link
                      href={`/restaurants/${cart.restaurantSlug || cart.restaurantId}`}
                      onClick={() => setCartOpen(false)}
                      className="font-semibold text-charcoal underline decoration-lime-zest decoration-2"
                    >
                      {cart.restaurantName}
                    </Link>
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-border text-charcoal transition hover:bg-surface-gray"
                aria-label="Close cart"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Free Delivery Meter */}
            {cart.items.length > 0 && (
              <div className="border-b border-border bg-surface-gray px-5 py-3">
                <div className="mb-1.5 flex items-center gap-2 text-xs font-medium text-charcoal">
                  <Truck className="h-3.5 w-3.5 text-charcoal" />
                  {freeDeliveryLeft === 0 ? (
                    <span>
                      You unlocked <strong className="text-emerald-700">FREE delivery</strong>!
                    </span>
                  ) : (
                    <span>
                      Add <strong>{formatPrice(freeDeliveryLeft)}</strong> more for free delivery
                    </span>
                  )}
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-border">
                  <div
                    className="h-full rounded-full bg-lime-zest transition-all duration-300"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            )}

            {/* Items */}
            <div className="flex-1 overflow-y-auto px-5 py-4">
              {cart.items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-lime-soft">
                    <ShoppingBag className="h-8 w-8 text-charcoal" />
                  </div>
                  <h3 className="font-poppins text-base font-semibold text-charcoal">
                    Your cart is empty
                  </h3>
                  <p className="mt-1 max-w-[230px] text-xs text-muted">
                    Explore top restaurants and add sizzling dishes to get started.
                  </p>
                  <Link
                    href="/restaurants"
                    onClick={() => setCartOpen(false)}
                    className="btn-lime mt-5"
                  >
                    Browse Restaurants
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {cart.items.map((item) => (
                    <div
                      key={item.itemId}
                      className="flex items-center gap-3 rounded-2xl border border-border p-3"
                    >
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        className="h-16 w-16 shrink-0 rounded-xl object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-poppins text-sm font-semibold text-charcoal">
                          {item.name}
                        </p>
                        <p className="text-sm font-bold text-charcoal">
                          {formatPrice(item.price * item.quantity)}
                        </p>
                        <div className="mt-1.5 flex items-center gap-2">
                          <div className="inline-flex items-center rounded-full border border-border bg-surface-gray">
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.itemId, -1)}
                              className="p-1 text-charcoal hover:text-black"
                              aria-label="Decrease quantity"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="min-w-6 text-center text-xs font-bold">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.itemId, 1)}
                              className="p-1 text-charcoal hover:text-black"
                              aria-label="Increase quantity"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeFromCart(item.itemId)}
                            className="ml-auto text-muted hover:text-rose-600"
                            aria-label="Remove item"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}

                  <button
                    type="button"
                    onClick={clearCart}
                    className="mt-2 text-xs font-medium text-muted underline hover:text-rose-600"
                  >
                    Clear cart
                  </button>
                </div>
              )}
            </div>

            {/* Footer Totals */}
            {cart.items.length > 0 && (
              <div className="border-t border-border bg-white p-5">
                <div className="mb-3 space-y-1.5 text-sm">
                  <div className="flex justify-between text-muted">
                    <span>Subtotal</span>
                    <span className="font-semibold text-charcoal">
                      {formatPrice(cartSubtotal)}
                    </span>
                  </div>
                  <div className="flex justify-between text-muted">
                    <span>Delivery Fee</span>
                    <span className="font-semibold text-charcoal">
                      {effectiveDeliveryFee === 0 ? (
                        <span className="text-emerald-600">FREE</span>
                      ) : (
                        formatPrice(effectiveDeliveryFee)
                      )}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-border pt-2 font-poppins text-base font-bold text-charcoal">
                    <span>Total</span>
                    <span>{formatPrice(cartSubtotal + effectiveDeliveryFee)}</span>
                  </div>
                </div>

                <Link
                  href="/checkout"
                  onClick={() => setCartOpen(false)}
                  className="btn-lime w-full py-3"
                >
                  Proceed to Checkout
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
