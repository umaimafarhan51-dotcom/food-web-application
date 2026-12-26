"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  Star,
  Clock,
  Bike,
  MapPin,
  Plus,
  Flame,
  X,
  ShoppingBag,
  MessageSquare,
} from "lucide-react";
import { useApp } from "./Providers";
import { formatPrice } from "@/lib/constants";

interface MenuItemData {
  id: string;
  name: string;
  description: string;
  price: number;
  originalPrice?: number | null;
  imageUrl: string;
  isAvailable: boolean;
  isPopular: boolean;
  prepTime?: string | null;
  calories?: number | null;
  category: { id: string; name: string; slug: string };
}

interface ReviewData {
  id: string;
  rating: number;
  comment?: string | null;
  createdAt: string;
  customer: { fullName: string };
}

interface RestaurantDetailData {
  id: string;
  name: string;
  slug: string;
  description: string;
  cuisine: string;
  address: string;
  phone?: string | null;
  imageUrl: string;
  rating: number;
  reviewCount: number;
  deliveryTime: string;
  deliveryFee: number;
  minOrder: number;
  isOpen: boolean;
  promoTag?: string | null;
  menuItems: MenuItemData[];
  reviews: ReviewData[];
}

export function RestaurantDetailClient({
  restaurant,
}: {
  restaurant: RestaurantDetailData;
}) {
  const { addToCart, cart, cartCount, cartSubtotal, setCartOpen } = useApp();
  const [tab, setTab] = useState<"menu" | "reviews">("menu");
  const [selectedItem, setSelectedItem] = useState<MenuItemData | null>(null);

  const groupedMenu = useMemo(() => {
    const groups: Record<string, MenuItemData[]> = {};
    for (const item of restaurant.menuItems) {
      const key = item.category.name;
      if (!groups[key]) groups[key] = [];
      groups[key].push(item);
    }
    return groups;
  }, [restaurant.menuItems]);

  const handleAdd = (item: MenuItemData) => {
    addToCart(
      {
        id: restaurant.id,
        name: restaurant.name,
        slug: restaurant.slug,
        deliveryFee: restaurant.deliveryFee,
        minOrder: restaurant.minOrder,
      },
      {
        itemId: item.id,
        name: item.name,
        price: item.price,
        imageUrl: item.imageUrl,
      }
    );
  };

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        href="/restaurants"
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-charcoal"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to restaurants
      </Link>

      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-charcoal text-white shadow-card-hover">
        <div className="grid md:grid-cols-12">
          <div className="flex flex-col justify-center p-6 sm:p-8 md:col-span-7 lg:p-10">
            <div className="flex flex-wrap items-center gap-2">
              {restaurant.promoTag && (
                <span className="rounded-full bg-coral px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-white">
                  {restaurant.promoTag}
                </span>
              )}
              <span
                className={`rounded-full px-3 py-1 text-[11px] font-bold uppercase ${
                  restaurant.isOpen
                    ? "bg-lime-zest text-charcoal"
                    : "bg-white/20 text-white"
                }`}
              >
                {restaurant.isOpen ? "Open Now" : "Closed"}
              </span>
            </div>

            <h1 className="mt-4 font-poppins text-3xl font-extrabold sm:text-4xl">
              {restaurant.name}
            </h1>
            <p className="mt-1 text-sm font-medium text-lime-zest">
              {restaurant.cuisine}
            </p>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/75">
              {restaurant.description}
            </p>

            <div className="mt-6 flex flex-wrap gap-3 text-xs font-medium">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5">
                <Star className="h-3.5 w-3.5 fill-lime-zest text-lime-zest" />
                {restaurant.rating.toFixed(1)} ({restaurant.reviewCount} reviews)
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5">
                <Clock className="h-3.5 w-3.5 text-lime-zest" />
                {restaurant.deliveryTime}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5">
                <Bike className="h-3.5 w-3.5 text-lime-zest" />
                {formatPrice(restaurant.deliveryFee)} delivery
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5">
                <MapPin className="h-3.5 w-3.5 text-lime-zest" />
                {restaurant.address}
              </span>
            </div>
          </div>

          <div className="relative min-h-[220px] md:col-span-5">
            <img
              src={restaurant.imageUrl}
              alt={restaurant.name}
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-8 flex items-center gap-2 border-b border-border pb-3">
        <button
          type="button"
          onClick={() => setTab("menu")}
          className={`rounded-full px-5 py-2 font-poppins text-sm font-semibold transition ${
            tab === "menu"
              ? "bg-charcoal text-lime-zest"
              : "bg-white text-muted hover:text-charcoal"
          }`}
        >
          Menu ({restaurant.menuItems.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("reviews")}
          className={`inline-flex items-center gap-1.5 rounded-full px-5 py-2 font-poppins text-sm font-semibold transition ${
            tab === "reviews"
              ? "bg-charcoal text-lime-zest"
              : "bg-white text-muted hover:text-charcoal"
          }`}
        >
          <MessageSquare className="h-4 w-4" />
          Reviews ({restaurant.reviews.length})
        </button>
      </div>

      {tab === "menu" ? (
        <div className="mt-8 space-y-10 pb-20">
          {Object.entries(groupedMenu).map(([catName, items]) => (
            <section key={catName}>
              <h2 className="mb-4 font-poppins text-xl font-bold text-charcoal">
                {catName}
              </h2>
              <div className="grid gap-4 md:grid-cols-2">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className={`card flex gap-4 p-4 hover:shadow-card-hover ${
                      !item.isAvailable ? "opacity-60" : ""
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedItem(item)}
                      className="min-w-0 flex-1 text-left"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        {item.isPopular && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-coral-soft px-2 py-0.5 text-[10px] font-bold uppercase text-coral">
                            <Flame className="h-3 w-3" /> Popular
                          </span>
                        )}
                        {!item.isAvailable && (
                          <span className="rounded-full bg-gray-200 px-2 py-0.5 text-[10px] font-bold uppercase text-gray-600">
                            Sold Out
                          </span>
                        )}
                      </div>
                      <h3 className="mt-1 font-poppins text-base font-bold text-charcoal">
                        {item.name}
                      </h3>
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted">
                        {item.description}
                      </p>
                      <div className="mt-3 flex items-center gap-3">
                        <span className="font-inter text-base font-bold text-charcoal">
                          {formatPrice(item.price)}
                        </span>
                        {item.originalPrice && (
                          <span className="text-xs text-muted line-through">
                            {formatPrice(item.originalPrice)}
                          </span>
                        )}
                        {item.prepTime && (
                          <span className="text-[11px] text-muted">
                            • {item.prepTime}
                          </span>
                        )}
                      </div>
                    </button>

                    <div className="relative flex w-28 shrink-0 flex-col items-center">
                      <button
                        type="button"
                        onClick={() => setSelectedItem(item)}
                        className="h-24 w-28 overflow-hidden rounded-xl bg-surface-gray"
                      >
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          className="h-full w-full object-cover transition hover:scale-105"
                        />
                      </button>
                      <button
                        type="button"
                        disabled={!item.isAvailable || !restaurant.isOpen}
                        onClick={() => handleAdd(item)}
                        className="btn-lime -mt-4 px-3.5 py-1.5 text-xs shadow-md"
                      >
                        <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
                        Add
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <div className="mt-8 space-y-4 pb-16">
          {restaurant.reviews.length === 0 ? (
            <div className="card p-10 text-center">
              <p className="font-poppins text-base font-semibold text-charcoal">
                No reviews yet
              </p>
              <p className="mt-1 text-sm text-muted">
                Order from {restaurant.name} and be the first to share your thoughts!
              </p>
            </div>
          ) : (
            restaurant.reviews.map((rev) => (
              <div key={rev.id} className="card p-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-charcoal font-poppins text-sm font-bold text-lime-zest">
                      {rev.customer.fullName.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-poppins text-sm font-semibold text-charcoal">
                        {rev.customer.fullName}
                      </p>
                      <p className="text-[11px] text-muted">
                        {new Date(rev.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div className="inline-flex items-center gap-1 rounded-full bg-lime-soft px-2.5 py-1 text-xs font-bold text-charcoal">
                    <Star className="h-3.5 w-3.5 fill-charcoal" />
                    {rev.rating}.0
                  </div>
                </div>
                {rev.comment && (
                  <p className="mt-3 text-sm leading-relaxed text-charcoal/85">
                    {rev.comment}
                  </p>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* Floating Cart Bar */}
      {cartCount > 0 && cart.restaurantId === restaurant.id && (
        <div className="fixed inset-x-0 bottom-5 z-30 flex justify-center px-4">
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="flex w-full max-w-md items-center justify-between rounded-full bg-charcoal px-6 py-3.5 text-white shadow-2xl transition hover:scale-[1.01]"
          >
            <span className="inline-flex items-center gap-2.5 font-poppins text-sm font-semibold">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-lime-zest text-xs font-extrabold text-charcoal">
                {cartCount}
              </span>
              View Cart
            </span>
            <span className="inline-flex items-center gap-2 font-inter text-sm font-bold text-lime-zest">
              {formatPrice(cartSubtotal)}
              <ShoppingBag className="h-4 w-4" />
            </span>
          </button>
        </div>
      )}

      {/* Food Details Modal */}
      <AnimatePresence>
        {selectedItem && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedItem(null)}
              className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 12 }}
              className="relative z-10 w-full max-w-lg overflow-hidden rounded-3xl bg-white shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-charcoal shadow-md hover:bg-white"
              >
                <X className="h-4 w-4" />
              </button>
              <img
                src={selectedItem.imageUrl}
                alt={selectedItem.name}
                className="aspect-[16/10] w-full object-cover"
              />
              <div className="p-6">
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-surface-gray px-2.5 py-0.5 text-[11px] font-semibold text-muted">
                    {selectedItem.category.name}
                  </span>
                  {selectedItem.calories && (
                    <span className="text-xs text-muted">
                      {selectedItem.calories} kcal
                    </span>
                  )}
                  {selectedItem.prepTime && (
                    <span className="text-xs text-muted">
                      • {selectedItem.prepTime}
                    </span>
                  )}
                </div>
                <h2 className="mt-2 font-poppins text-2xl font-bold text-charcoal">
                  {selectedItem.name}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {selectedItem.description}
                </p>
                <div className="mt-6 flex items-center justify-between">
                  <span className="font-inter text-2xl font-bold text-charcoal">
                    {formatPrice(selectedItem.price)}
                  </span>
                  <button
                    type="button"
                    disabled={!selectedItem.isAvailable || !restaurant.isOpen}
                    onClick={() => {
                      handleAdd(selectedItem);
                      setSelectedItem(null);
                    }}
                    className="btn-lime px-6 py-3"
                  >
                    <Plus className="h-4 w-4" />
                    Add to Cart
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </main>
  );
}
