"use client";

import React, { useMemo, useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { RestaurantCard, type RestaurantSummary } from "./RestaurantCard";

interface CategoryItem {
  id: string;
  name: string;
  slug: string;
}

interface RestaurantWithCategories extends RestaurantSummary {
  menuItems: { name: string; category: { slug: string } }[];
}

interface RestaurantsClientProps {
  restaurants: RestaurantWithCategories[];
  categories: CategoryItem[];
  initialSearch: string;
  initialCategory: string;
}

export function RestaurantsClient({
  restaurants,
  categories,
  initialSearch,
  initialCategory,
}: RestaurantsClientProps) {
  const [search, setSearch] = useState(initialSearch);
  const [category, setCategory] = useState(initialCategory || "all");
  const [sortBy, setSortBy] = useState<"rating" | "fee" | "name">("rating");
  const [openOnly, setOpenOnly] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return restaurants
      .filter((r) => {
        if (openOnly && !r.isOpen) return false;
        if (
          category !== "all" &&
          !r.menuItems.some((m) => m.category.slug === category)
        ) {
          return false;
        }
        if (q) {
          const hay = `${r.name} ${r.cuisine} ${r.description} ${r.menuItems
            .map((m) => m.name)
            .join(" ")}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === "fee") return a.deliveryFee - b.deliveryFee;
        if (sortBy === "name") return a.name.localeCompare(b.name);
        return b.rating - a.rating;
      });
  }, [restaurants, search, category, sortBy, openOnly]);

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="font-poppins text-3xl font-extrabold text-charcoal">
            All Restaurants
          </h1>
          <p className="mt-1 text-sm text-muted">
            {filtered.length} kitchens ready to satisfy your cravings
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search restaurant or dish..."
              className="input-field rounded-full pl-10 pr-8"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-charcoal"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-white px-3 py-2 text-xs">
            <SlidersHorizontal className="h-3.5 w-3.5 text-muted" />
            <select
              value={sortBy}
              onChange={(e) =>
                setSortBy(e.target.value as "rating" | "fee" | "name")
              }
              className="bg-transparent font-medium text-charcoal focus:outline-none"
            >
              <option value="rating">Top Rated</option>
              <option value="fee">Lowest Fee</option>
              <option value="name">Alphabetical</option>
            </select>
          </div>

          <button
            type="button"
            onClick={() => setOpenOnly((v) => !v)}
            className={`rounded-full border px-4 py-2 text-xs font-semibold transition ${
              openOnly
                ? "border-charcoal bg-charcoal text-lime-zest"
                : "border-border bg-white text-charcoal hover:border-charcoal"
            }`}
          >
            Open Now
          </button>
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="mb-8 flex gap-2 overflow-x-auto pb-2">
        <button
          type="button"
          onClick={() => setCategory("all")}
          className={`shrink-0 rounded-full px-4 py-2 font-poppins text-xs font-semibold transition ${
            category === "all"
              ? "bg-lime-zest text-charcoal shadow-glow"
              : "border border-border bg-white text-charcoal hover:border-charcoal"
          }`}
        >
          All Categories
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setCategory(cat.slug)}
            className={`shrink-0 rounded-full px-4 py-2 font-poppins text-xs font-semibold transition ${
              category === cat.slug
                ? "bg-lime-zest text-charcoal shadow-glow"
                : "border border-border bg-white text-charcoal hover:border-charcoal"
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="card flex flex-col items-center justify-center py-20 text-center">
          <p className="font-poppins text-lg font-bold text-charcoal">
            No matching restaurants found
          </p>
          <p className="mt-1 text-sm text-muted">
            Try clearing your search or choosing a different food category.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch("");
              setCategory("all");
              setOpenOnly(false);
            }}
            className="btn-lime mt-5"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {filtered.map((r) => (
            <RestaurantCard key={r.id} restaurant={r} />
          ))}
        </div>
      )}
    </main>
  );
}
