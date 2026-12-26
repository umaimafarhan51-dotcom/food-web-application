"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Search,
  ArrowRight,
  Plus,
  Flame,
  Clock,
  ShieldCheck,
  Sparkles,
  Copy,
  Store,
  Bike,
  LayoutDashboard,
  Star,
} from "lucide-react";
import { RestaurantCard, type RestaurantSummary } from "./RestaurantCard";
import { useApp } from "./Providers";
import { formatPrice } from "@/lib/constants";

interface CategoryItem {
  id: string;
  name: string;
  slug: string;
  imageUrl: string;
}

interface PopularDish {
  id: string;
  name: string;
  description: string;
  price: number;
  originalPrice?: number | null;
  imageUrl: string;
  restaurant: {
    id: string;
    name: string;
    slug: string;
    deliveryFee: number;
    minOrder: number;
  };
}

interface HomeClientProps {
  categories: CategoryItem[];
  restaurants: RestaurantSummary[];
  popularDishes: PopularDish[];
}

export function HomeClient({
  categories,
  restaurants,
  popularDishes,
}: HomeClientProps) {
  const router = useRouter();
  const { addToCart, toast } = useApp();
  const [searchQuery, setSearchQuery] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    router.push(q ? `/restaurants?search=${encodeURIComponent(q)}` : "/restaurants");
  };

  const copyCode = (code: string) => {
    navigator.clipboard?.writeText(code).catch(() => {});
    toast(`Promo code ${code} copied! Apply it at checkout.`);
  };

  return (
    <main>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-charcoal text-white">
        <div className="absolute inset-0">
          <img
            src="/images/hero-feast.jpg"
            alt="Gourmet burger, pizza, and fries spread"
            className="h-full w-full object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-charcoal via-charcoal/90 to-charcoal/45" />
        </div>

        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 md:py-24 lg:grid-cols-12 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-7"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-lime-zest/40 bg-lime-zest/15 px-3.5 py-1 text-xs font-semibold text-lime-zest">
              <Flame className="h-3.5 w-3.5" />
              Fast delivery • Free over $35
            </span>

            <h1 className="mt-5 font-poppins text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
              Cravings.
              <span className="block text-lime-zest">Delivered.</span>
            </h1>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-white/75 sm:text-lg">
              Order hot smash burgers, wood-fired pizza, sushi platters, and late-night desserts
              from top-rated local kitchens — tracked step-by-step to your door.
            </p>

            {/* Hero Search Bar */}
            <form
              onSubmit={handleSearch}
              className="mt-8 flex max-w-xl flex-col gap-2 rounded-2xl bg-white p-2 shadow-2xl sm:flex-row sm:items-center sm:rounded-full"
            >
              <div className="flex flex-1 items-center gap-2.5 px-3">
                <Search className="h-5 w-5 shrink-0 text-muted" />
                <input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search burgers, sushi, biryani, restaurants..."
                  className="w-full bg-transparent py-2 text-sm text-charcoal placeholder:text-muted-light focus:outline-none"
                />
              </div>
              <button type="submit" className="btn-lime shrink-0 px-6 py-3">
                Find Food
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            {/* Quick Stats */}
            <div className="mt-8 flex flex-wrap items-center gap-6 text-xs text-white/75">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-lime-zest">
                  <Clock className="h-4 w-4" />
                </span>
                <div>
                  <p className="font-poppins font-bold text-white">22 min avg</p>
                  <p>Doorstep delivery</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-lime-zest">
                  <Star className="h-4 w-4" />
                </span>
                <div>
                  <p className="font-poppins font-bold text-white">4.8★ Rated</p>
                  <p>Top local kitchens</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-lime-zest">
                  <ShieldCheck className="h-4 w-4" />
                </span>
                <div>
                  <p className="font-poppins font-bold text-white">COD & Card</p>
                  <p>Flexible checkout</p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Hero Visual Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="hidden lg:col-span-5 lg:block"
          >
            <div className="relative rounded-3xl border border-white/15 bg-white/5 p-3 backdrop-blur-sm">
              <img
                src="/images/hero-feast.jpg"
                alt="Featured ZESTORA meal"
                className="aspect-[4/3] w-full rounded-2xl object-cover"
              />
              <div className="absolute -bottom-5 -left-5 rounded-2xl border border-border bg-white px-4 py-3 text-charcoal shadow-2xl">
                <p className="text-[10px] font-bold uppercase tracking-wider text-coral">
                  Limited Offer
                </p>
                <p className="font-poppins text-sm font-extrabold">
                  20% OFF • Code <span className="rounded bg-lime-soft px-1.5 py-0.5">ZEST20</span>
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Food Categories */}
      <section className="mx-auto max-w-7xl px-4 pt-14 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <h2 className="font-poppins text-2xl font-bold text-charcoal">
              Explore by Craving
            </h2>
            <p className="mt-1 text-sm text-muted">
              Tap a category to filter kitchens ready to deliver right now.
            </p>
          </div>
          <Link
            href="/restaurants"
            className="hidden items-center gap-1 text-sm font-semibold text-charcoal hover:underline sm:inline-flex"
          >
            See all
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-3 gap-3 sm:grid-cols-5 lg:grid-cols-9">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/restaurants?category=${cat.slug}`}
              className="group flex flex-col items-center rounded-2xl border border-border/80 bg-white p-2.5 text-center shadow-card transition hover:-translate-y-1 hover:border-lime-zest hover:shadow-card-hover"
            >
              <div className="aspect-square w-full overflow-hidden rounded-xl bg-surface-gray">
                <img
                  src={cat.imageUrl}
                  alt={cat.name}
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-110"
                />
              </div>
              <span className="mt-2 font-poppins text-xs font-semibold text-charcoal">
                {cat.name}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Promo Banner Strip */}
      <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="flex items-center justify-between gap-4 rounded-3xl bg-charcoal p-6 text-white shadow-card">
            <div>
              <span className="inline-flex items-center gap-1 rounded-full bg-coral px-2.5 py-0.5 text-[11px] font-bold uppercase">
                <Sparkles className="h-3 w-3" /> Flash Deal
              </span>
              <h3 className="mt-2 font-poppins text-xl font-bold">
                Take <span className="text-lime-zest">20% OFF</span> your feast
              </h3>
              <p className="mt-1 text-xs text-white/70">
                Valid on orders over $15 (up to $8 discount).
              </p>
            </div>
            <button
              type="button"
              onClick={() => copyCode("ZEST20")}
              className="btn-lime shrink-0 px-4 py-2.5 text-xs"
            >
              <Copy className="h-3.5 w-3.5" />
              ZEST20
            </button>
          </div>

          <div className="flex items-center justify-between gap-4 rounded-3xl border border-lime-zest bg-lime-soft p-6 text-charcoal shadow-card">
            <div>
              <span className="inline-flex items-center gap-1 rounded-full bg-charcoal px-2.5 py-0.5 text-[11px] font-bold uppercase text-lime-zest">
                Welcome Gift
              </span>
              <h3 className="mt-2 font-poppins text-xl font-bold">
                Instant <span className="text-coral">$5.00 OFF</span>
              </h3>
              <p className="mt-1 text-xs text-charcoal/70">
                Use on any order above $12 across all partner kitchens.
              </p>
            </div>
            <button
              type="button"
              onClick={() => copyCode("WELCOME5")}
              className="btn-charcoal shrink-0 px-4 py-2.5 text-xs"
            >
              <Copy className="h-3.5 w-3.5" />
              WELCOME5
            </button>
          </div>
        </div>
      </section>

      {/* Featured Restaurants */}
      <section className="mx-auto max-w-7xl px-4 pt-14 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <h2 className="font-poppins text-2xl font-bold text-charcoal">
              Featured Kitchens
            </h2>
            <p className="mt-1 text-sm text-muted">
              Handpicked spots with blazing prep times and top customer reviews.
            </p>
          </div>
          <Link
            href="/restaurants"
            className="btn-outline px-4 py-2 text-xs"
          >
            View All ({restaurants.length})
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {restaurants.slice(0, 8).map((r) => (
            <RestaurantCard key={r.id} restaurant={r} />
          ))}
        </div>
      </section>

      {/* Popular Dishes Quick-Add */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
        <div className="mb-6">
          <h2 className="font-poppins text-2xl font-bold text-charcoal">
            Trending Dishes Right Now
          </h2>
          <p className="mt-1 text-sm text-muted">
            One-tap add our most-ordered favorites straight to your cart.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {popularDishes.slice(0, 8).map((dish) => (
            <div
              key={dish.id}
              className="card group flex flex-col overflow-hidden hover:shadow-card-hover"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-surface-gray">
                <img
                  src={dish.imageUrl}
                  alt={dish.name}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
                {dish.originalPrice && (
                  <span className="absolute left-3 top-3 rounded-full bg-coral px-2.5 py-0.5 text-[11px] font-bold text-white">
                    SAVE {formatPrice(dish.originalPrice - dish.price)}
                  </span>
                )}
              </div>

              <div className="flex flex-1 flex-col p-4">
                <Link
                  href={`/restaurants/${dish.restaurant.slug}`}
                  className="text-[11px] font-semibold uppercase tracking-wide text-muted hover:text-charcoal"
                >
                  {dish.restaurant.name}
                </Link>
                <h3 className="mt-1 font-poppins text-sm font-bold text-charcoal">
                  {dish.name}
                </h3>
                <p className="mt-1 line-clamp-2 text-xs text-muted">
                  {dish.description}
                </p>
                <div className="mt-auto flex items-center justify-between pt-3">
                  <div className="flex items-baseline gap-1.5">
                    <span className="font-inter text-base font-bold text-charcoal">
                      {formatPrice(dish.price)}
                    </span>
                    {dish.originalPrice && (
                      <span className="text-xs text-muted line-through">
                        {formatPrice(dish.originalPrice)}
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      addToCart(dish.restaurant, {
                        itemId: dish.id,
                        name: dish.name,
                        price: dish.price,
                        imageUrl: dish.imageUrl,
                      })
                    }
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-lime-zest text-charcoal transition hover:bg-lime-hover hover:shadow-glow active:scale-95"
                    aria-label={`Add ${dish.name} to cart`}
                  >
                    <Plus className="h-4 w-4 stroke-[2.5]" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Role Portal Showcase */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-white p-6 shadow-card sm:p-10">
          <div className="mb-8 max-w-xl">
            <span className="rounded-full bg-lime-soft px-3 py-1 text-xs font-bold uppercase tracking-wider text-charcoal">
              One Connected Platform
            </span>
            <h2 className="mt-3 font-poppins text-2xl font-bold text-charcoal sm:text-3xl">
              Explore all ZESTORA MVP Portals
            </h2>
            <p className="mt-1.5 text-sm text-muted">
              Switch between Customer, Restaurant Partner, Rider, and Admin views to experience
              the complete food delivery workflow.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <Link
              href="/restaurant"
              className="group rounded-2xl border border-border p-5 transition hover:border-charcoal hover:bg-surface-gray"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-charcoal text-lime-zest">
                <Store className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-poppins text-base font-bold text-charcoal">
                Restaurant Partner Hub
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-muted">
                Accept incoming orders, update prep statuses, manage dishes, prices, and stock.
              </p>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-charcoal group-hover:underline">
                Open Partner Dashboard <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>

            <Link
              href="/rider"
              className="group rounded-2xl border border-border p-5 transition hover:border-charcoal hover:bg-surface-gray"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-lime-zest text-charcoal">
                <Bike className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-poppins text-base font-bold text-charcoal">
                Rider Delivery Console
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-muted">
                View assigned pickups, drop-off addresses, and progress deliveries to completion.
              </p>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-charcoal group-hover:underline">
                Open Rider Console <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>

            <Link
              href="/admin"
              className="group rounded-2xl border border-border p-5 transition hover:border-charcoal hover:bg-surface-gray"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-coral text-white">
                <LayoutDashboard className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-poppins text-base font-bold text-charcoal">
                Admin Operations Panel
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-muted">
                Approve restaurants, assign riders, create coupons, manage users & track GMV.
              </p>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-charcoal group-hover:underline">
                Open Admin Panel <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
