"use client";

import Link from "next/link";
import { Clock, Star, Bike } from "lucide-react";
import { formatPrice } from "@/lib/constants";

export interface RestaurantSummary {
  id: string;
  name: string;
  slug: string;
  description: string;
  cuisine: string;
  imageUrl: string;
  rating: number;
  reviewCount: number;
  deliveryTime: string;
  deliveryFee: number;
  minOrder: number;
  isOpen: boolean;
  promoTag?: string | null;
}

export function RestaurantCard({ restaurant }: { restaurant: RestaurantSummary }) {
  return (
    <Link
      href={`/restaurants/${restaurant.slug}`}
      className="group card flex h-full flex-col overflow-hidden hover:-translate-y-1 hover:shadow-card-hover"
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-surface-gray">
        <img
          src={restaurant.imageUrl}
          alt={restaurant.name}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />

        {restaurant.promoTag && (
          <span className="absolute left-3 top-3 rounded-full bg-coral px-3 py-1 font-poppins text-[11px] font-bold uppercase tracking-wide text-white shadow-sm">
            {restaurant.promoTag}
          </span>
        )}

        <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-xs font-semibold text-charcoal shadow-sm backdrop-blur-sm">
          <Clock className="h-3.5 w-3.5 text-charcoal" />
          {restaurant.deliveryTime}
        </span>

        {!restaurant.isOpen && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/55">
            <span className="rounded-full bg-white px-4 py-1.5 font-poppins text-xs font-bold uppercase tracking-wider text-charcoal">
              Currently Closed
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="truncate font-poppins text-base font-bold text-charcoal transition group-hover:text-black">
            {restaurant.name}
          </h3>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-lime-soft px-2 py-0.5 text-xs font-bold text-charcoal">
            <Star className="h-3.5 w-3.5 fill-charcoal text-charcoal" />
            {restaurant.rating.toFixed(1)}
          </span>
        </div>

        <p className="mt-0.5 text-xs font-medium text-muted">{restaurant.cuisine}</p>

        <div className="mt-auto flex items-center justify-between border-t border-border/70 pt-3 text-xs text-muted">
          <span className="inline-flex items-center gap-1.5 font-medium text-charcoal">
            <Bike className="h-3.5 w-3.5 text-muted" />
            {restaurant.deliveryFee === 0
              ? "Free Delivery"
              : `${formatPrice(restaurant.deliveryFee)} delivery`}
          </span>
          <span>Min {formatPrice(restaurant.minOrder)}</span>
        </div>
      </div>
    </Link>
  );
}
