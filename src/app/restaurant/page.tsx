"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  LayoutDashboard,
  ClipboardList,
  UtensilsCrossed,
  Settings,
  Plus,
  Trash2,
  Check,
  X,
  DollarSign,
  Star,
  Clock,
  Loader2,
  Store,
} from "lucide-react";
import { DashboardShell } from "@/components/DashboardShell";
import { ApprovalBadge, OrderStatusBadge } from "@/components/StatusBadge";
import { useApp } from "@/components/Providers";
import { formatPrice } from "@/lib/constants";

const IMAGE_PRESETS = [
  "/images/cat-burgers.jpg",
  "/images/cat-pizza.jpg",
  "/images/cat-sushi.jpg",
  "/images/cat-biryani.jpg",
  "/images/cat-tacos.jpg",
  "/images/cat-chicken.jpg",
  "/images/cat-bowls.jpg",
  "/images/cat-pasta.jpg",
  "/images/cat-desserts.jpg",
];

interface MenuItemRow {
  id: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  isAvailable: boolean;
  isPopular: boolean;
  category: { id: string; name: string };
}

interface RestaurantRow {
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
  approvalStatus: string;
  promoTag?: string | null;
  menuItems: MenuItemRow[];
}

interface OrderRow {
  id: string;
  orderNumber: string;
  orderStatus: string;
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: string;
  deliveryAddressSnapshot: string;
  notes?: string | null;
  createdAt: string;
  customer: { fullName: string; phone?: string | null };
  restaurant: { id: string; name: string };
  items: { id: string; itemNameSnapshot: string; quantity: number }[];
}

interface CategoryRow {
  id: string;
  name: string;
}

export default function RestaurantDashboardPage() {
  const { user, authLoading, toast } = useApp();
  const [tab, setTab] = useState("overview");
  const [restaurants, setRestaurants] = useState<RestaurantRow[]>([]);
  const [selectedRestId, setSelectedRestId] = useState<string>("");
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [categories, setCategories] = useState<CategoryRow[]>([]);
  const [loading, setLoading] = useState(true);

  // New Menu Item form
  const [itemName, setItemName] = useState("");
  const [itemDesc, setItemDesc] = useState("");
  const [itemPrice, setItemPrice] = useState("12.99");
  const [itemCategoryId, setItemCategoryId] = useState("");
  const [itemImage, setItemImage] = useState(IMAGE_PRESETS[0]);
  const [itemPopular, setItemPopular] = useState(false);

  // Profile form
  const [profileDesc, setProfileDesc] = useState("");
  const [profileTime, setProfileTime] = useState("");
  const [profileFee, setProfileFee] = useState("1.99");
  const [profilePromo, setProfilePromo] = useState("");

  const loadData = useCallback(async () => {
    try {
      const [restRes, ordRes, catRes] = await Promise.all([
        fetch("/api/restaurants?mine=true", { cache: "no-store" }),
        fetch("/api/orders", { cache: "no-store" }),
        fetch("/api/categories", { cache: "no-store" }),
      ]);
      const restData = await restRes.json();
      const ordData = await ordRes.json();
      const catData = await catRes.json();
      const list: RestaurantRow[] = restData.restaurants || [];
      setRestaurants(list);
      setOrders(ordData.orders || []);
      const cats: CategoryRow[] = catData.categories || [];
      setCategories(cats);
      if (cats.length && !itemCategoryId) setItemCategoryId(cats[0].id);
      if (list.length && !selectedRestId) {
        setSelectedRestId(list[0].id);
        setProfileDesc(list[0].description);
        setProfileTime(list[0].deliveryTime);
        setProfileFee(String(list[0].deliveryFee));
        setProfilePromo(list[0].promoTag || "");
      }
    } finally {
      setLoading(false);
    }
  }, [itemCategoryId, selectedRestId]);

  useEffect(() => {
    if (authLoading) return;
    if (!user || (user.role !== "RESTAURANT" && user.role !== "ADMIN")) {
      setLoading(false);
      return;
    }
    loadData();
  }, [user, authLoading, loadData]);

  const activeRest =
    restaurants.find((r) => r.id === selectedRestId) || restaurants[0] || null;

  useEffect(() => {
    if (activeRest) {
      setProfileDesc(activeRest.description);
      setProfileTime(activeRest.deliveryTime);
      setProfileFee(String(activeRest.deliveryFee));
      setProfilePromo(activeRest.promoTag || "");
    }
  }, [activeRest]);

  if (!authLoading && (!user || (user.role !== "RESTAURANT" && user.role !== "ADMIN"))) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface-gray p-4">
        <div className="card max-w-md p-8 text-center">
          <Store className="mx-auto h-10 w-10 text-charcoal" />
          <h1 className="mt-3 font-poppins text-2xl font-bold text-charcoal">
            Partner Access Required
          </h1>
          <p className="mt-1 text-sm text-muted">
            Sign in with the demo Restaurant account (<code>burger@zestora.app</code>) to
            manage menus and orders.
          </p>
          <Link href="/login" className="btn-lime mt-6 w-full">
            Go to Login
          </Link>
        </div>
      </div>
    );
  }

  const updateOrderStatus = async (orderId: string, orderStatus: string) => {
    const res = await fetch(`/api/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderStatus }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast(data.error || "Failed to update order", "error");
      return;
    }
    toast(`Order updated to ${orderStatus.replace(/_/g, " ")}`);
    loadData();
  };

  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeRest) return;
    const res = await fetch("/api/menu-items", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        restaurantId: activeRest.id,
        categoryId: itemCategoryId,
        name: itemName,
        description: itemDesc,
        price: Number(itemPrice),
        imageUrl: itemImage,
        isPopular: itemPopular,
        isAvailable: true,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast(data.error || "Could not add dish", "error");
      return;
    }
    setItemName("");
    setItemDesc("");
    setItemPrice("12.99");
    setItemPopular(false);
    toast("Menu item added!");
    loadData();
  };

  const toggleItemAvailability = async (item: MenuItemRow) => {
    const res = await fetch(`/api/menu-items/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isAvailable: !item.isAvailable }),
    });
    if (res.ok) {
      toast(`${item.name} marked ${!item.isAvailable ? "available" : "sold out"}`);
      loadData();
    }
  };

  const deleteItem = async (id: string) => {
    const res = await fetch(`/api/menu-items/${id}`, { method: "DELETE" });
    if (res.ok) {
      toast("Dish deleted", "info");
      loadData();
    }
  };

  const toggleOpen = async () => {
    if (!activeRest) return;
    const res = await fetch(`/api/restaurants/${activeRest.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isOpen: !activeRest.isOpen }),
    });
    if (res.ok) {
      toast(`${activeRest.name} is now ${!activeRest.isOpen ? "OPEN" : "CLOSED"}`);
      loadData();
    }
  };

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeRest) return;
    const res = await fetch(`/api/restaurants/${activeRest.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        description: profileDesc,
        deliveryTime: profileTime,
        deliveryFee: Number(profileFee),
        promoTag: profilePromo.trim() || null,
      }),
    });
    if (res.ok) {
      toast("Restaurant profile updated!");
      loadData();
    }
  };

  const pendingCount = orders.filter((o) => o.orderStatus === "PENDING").length;
  const totalRevenue = orders
    .filter((o) => !["CANCELLED", "REJECTED"].includes(o.orderStatus))
    .reduce((sum, o) => sum + o.totalAmount, 0);

  return (
    <DashboardShell
      roleTitle="Restaurant Hub"
      roleSubtitle="Manage menus & live orders"
      activeTab={tab}
      onSelectTab={setTab}
      navItems={[
        { id: "overview", label: "Overview", icon: <LayoutDashboard className="h-4 w-4" /> },
        {
          id: "orders",
          label: "Incoming Orders",
          icon: <ClipboardList className="h-4 w-4" />,
          badge: pendingCount,
        },
        { id: "menu", label: "Menu Management", icon: <UtensilsCrossed className="h-4 w-4" /> },
        { id: "settings", label: "Profile Settings", icon: <Settings className="h-4 w-4" /> },
      ]}
    >
      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-charcoal" />
        </div>
      ) : (
        <div className="space-y-6">
          {/* Restaurant Switcher */}
          {restaurants.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-white p-4">
              <div className="flex flex-wrap items-center gap-2">
                {restaurants.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setSelectedRestId(r.id)}
                    className={`rounded-full px-4 py-1.5 font-poppins text-xs font-semibold transition ${
                      activeRest?.id === r.id
                        ? "bg-charcoal text-lime-zest"
                        : "bg-surface-gray text-charcoal hover:bg-border"
                    }`}
                  >
                    {r.name}
                  </button>
                ))}
              </div>
              {activeRest && (
                <div className="flex items-center gap-2.5">
                  <ApprovalBadge status={activeRest.approvalStatus} />
                  <button
                    type="button"
                    onClick={toggleOpen}
                    className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                      activeRest.isOpen
                        ? "bg-lime-zest text-charcoal"
                        : "bg-rose-100 text-rose-700"
                    }`}
                  >
                    {activeRest.isOpen ? "● Open Now" : "○ Closed"}
                  </button>
                </div>
              )}
            </div>
          )}

          {tab === "overview" && (
            <>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="card p-5">
                  <div className="flex items-center justify-between text-muted">
                    <span className="text-xs font-semibold">Total Sales</span>
                    <DollarSign className="h-4 w-4 text-charcoal" />
                  </div>
                  <p className="mt-2 font-poppins text-2xl font-extrabold text-charcoal">
                    {formatPrice(totalRevenue)}
                  </p>
                </div>
                <div className="card p-5">
                  <div className="flex items-center justify-between text-muted">
                    <span className="text-xs font-semibold">Pending Orders</span>
                    <Clock className="h-4 w-4 text-coral" />
                  </div>
                  <p className="mt-2 font-poppins text-2xl font-extrabold text-charcoal">
                    {pendingCount}
                  </p>
                </div>
                <div className="card p-5">
                  <div className="flex items-center justify-between text-muted">
                    <span className="text-xs font-semibold">Menu Items</span>
                    <UtensilsCrossed className="h-4 w-4 text-charcoal" />
                  </div>
                  <p className="mt-2 font-poppins text-2xl font-extrabold text-charcoal">
                    {activeRest?.menuItems.length || 0}
                  </p>
                </div>
                <div className="card p-5">
                  <div className="flex items-center justify-between text-muted">
                    <span className="text-xs font-semibold">Kitchen Rating</span>
                    <Star className="h-4 w-4 fill-lime-zest text-charcoal" />
                  </div>
                  <p className="mt-2 font-poppins text-2xl font-extrabold text-charcoal">
                    {activeRest ? activeRest.rating.toFixed(1) : "—"}
                  </p>
                </div>
              </div>

              <div className="card p-6">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="font-poppins text-lg font-bold text-charcoal">
                    Recent Orders
                  </h2>
                  <button
                    type="button"
                    onClick={() => setTab("orders")}
                    className="text-xs font-semibold text-charcoal underline"
                  >
                    Manage All Orders
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-border text-xs uppercase text-muted">
                      <tr>
                        <th className="py-2.5 pr-4">Order</th>
                        <th className="py-2.5 pr-4">Kitchen</th>
                        <th className="py-2.5 pr-4">Customer</th>
                        <th className="py-2.5 pr-4">Status</th>
                        <th className="py-2.5 text-right">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/70">
                      {orders.slice(0, 6).map((o) => (
                        <tr key={o.id}>
                          <td className="py-3 pr-4 font-poppins text-xs font-bold">
                            #{o.orderNumber}
                          </td>
                          <td className="py-3 pr-4 text-xs text-muted">
                            {o.restaurant.name}
                          </td>
                          <td className="py-3 pr-4 text-xs">{o.customer.fullName}</td>
                          <td className="py-3 pr-4">
                            <OrderStatusBadge status={o.orderStatus} />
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
            </>
          )}

          {tab === "orders" && (
            <div className="space-y-4">
              {orders.length === 0 ? (
                <div className="card p-12 text-center text-sm text-muted">
                  No incoming orders yet.
                </div>
              ) : (
                orders.map((o) => (
                  <div key={o.id} className="card p-5">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-poppins text-sm font-extrabold text-charcoal">
                            #{o.orderNumber}
                          </span>
                          <OrderStatusBadge status={o.orderStatus} />
                          <span className="rounded-full bg-surface-gray px-2 py-0.5 text-[11px] font-medium text-muted">
                            {o.restaurant.name}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-muted">
                          Customer: <strong className="text-charcoal">{o.customer.fullName}</strong>{" "}
                          • {o.deliveryAddressSnapshot}
                        </p>
                        <p className="mt-2 text-sm font-medium text-charcoal">
                          {o.items
                            .map((i) => `${i.quantity}× ${i.itemNameSnapshot}`)
                            .join(", ")}
                        </p>
                        {o.notes && (
                          <p className="mt-1.5 inline-block rounded-lg bg-amber-50 px-2.5 py-1 text-xs text-amber-800">
                            Note: {o.notes}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-col items-end gap-2">
                        <p className="font-inter text-lg font-extrabold text-charcoal">
                          {formatPrice(o.totalAmount)}
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {o.orderStatus === "PENDING" && (
                            <>
                              <button
                                type="button"
                                onClick={() => updateOrderStatus(o.id, "CONFIRMED")}
                                className="btn-lime px-3.5 py-1.5 text-xs"
                              >
                                <Check className="h-3.5 w-3.5" /> Accept
                              </button>
                              <button
                                type="button"
                                onClick={() => updateOrderStatus(o.id, "REJECTED")}
                                className="rounded-full border border-rose-200 bg-rose-50 px-3.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                              >
                                <X className="inline h-3.5 w-3.5" /> Reject
                              </button>
                            </>
                          )}
                          {o.orderStatus === "CONFIRMED" && (
                            <button
                              type="button"
                              onClick={() => updateOrderStatus(o.id, "PREPARING")}
                              className="btn-lime px-3.5 py-1.5 text-xs"
                            >
                              Start Preparing
                            </button>
                          )}
                          {o.orderStatus === "PREPARING" && (
                            <button
                              type="button"
                              onClick={() => updateOrderStatus(o.id, "READY_FOR_PICKUP")}
                              className="btn-charcoal px-3.5 py-1.5 text-xs"
                            >
                              Mark Ready for Pickup
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === "menu" && activeRest && (
            <div className="grid gap-6 lg:grid-cols-12">
              <div className="space-y-3 lg:col-span-7">
                <h2 className="font-poppins text-lg font-bold text-charcoal">
                  {activeRest.name} Menu ({activeRest.menuItems.length})
                </h2>
                {activeRest.menuItems.map((item) => (
                  <div
                    key={item.id}
                    className="card flex items-center gap-4 p-4"
                  >
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="h-16 w-16 shrink-0 rounded-xl object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-poppins text-sm font-bold text-charcoal">
                        {item.name}
                      </p>
                      <p className="text-xs text-muted">
                        {item.category.name} •{" "}
                        <strong className="text-charcoal">
                          {formatPrice(item.price)}
                        </strong>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleItemAvailability(item)}
                      className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                        item.isAvailable
                          ? "bg-lime-soft text-charcoal"
                          : "bg-gray-200 text-gray-600"
                      }`}
                    >
                      {item.isAvailable ? "In Stock" : "Sold Out"}
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteItem(item.id)}
                      className="rounded-lg p-2 text-muted hover:bg-rose-50 hover:text-rose-600"
                      aria-label="Delete item"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="lg:col-span-5">
                <form onSubmit={handleAddItem} className="card space-y-4 p-6">
                  <h2 className="font-poppins text-lg font-bold text-charcoal">
                    Add New Dish
                  </h2>
                  <input
                    required
                    value={itemName}
                    onChange={(e) => setItemName(e.target.value)}
                    placeholder="Dish name"
                    className="input-field"
                  />
                  <textarea
                    required
                    rows={2}
                    value={itemDesc}
                    onChange={(e) => setItemDesc(e.target.value)}
                    placeholder="Appetizing description..."
                    className="input-field resize-none"
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="number"
                      step="0.01"
                      min="1"
                      required
                      value={itemPrice}
                      onChange={(e) => setItemPrice(e.target.value)}
                      placeholder="Price ($)"
                      className="input-field"
                    />
                    <select
                      value={itemCategoryId}
                      onChange={(e) => setItemCategoryId(e.target.value)}
                      className="input-field"
                    >
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <p className="mb-2 text-xs font-semibold text-charcoal">
                      Choose Photo
                    </p>
                    <div className="grid grid-cols-5 gap-2">
                      {IMAGE_PRESETS.map((src) => (
                        <button
                          key={src}
                          type="button"
                          onClick={() => setItemImage(src)}
                          className={`overflow-hidden rounded-lg border-2 ${
                            itemImage === src
                              ? "border-lime-zest ring-2 ring-charcoal"
                              : "border-transparent"
                          }`}
                        >
                          <img
                            src={src}
                            alt="Dish preset"
                            className="aspect-square w-full object-cover"
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                  <label className="flex items-center gap-2 text-xs font-medium text-charcoal">
                    <input
                      type="checkbox"
                      checked={itemPopular}
                      onChange={(e) => setItemPopular(e.target.checked)}
                      className="h-4 w-4 rounded accent-charcoal"
                    />
                    Feature as Popular Dish
                  </label>
                  <button type="submit" className="btn-lime w-full">
                    <Plus className="h-4 w-4" />
                    Add to Menu
                  </button>
                </form>
              </div>
            </div>
          )}

          {tab === "settings" && activeRest && (
            <form onSubmit={saveProfile} className="card max-w-2xl space-y-4 p-6">
              <h2 className="font-poppins text-lg font-bold text-charcoal">
                Update {activeRest.name} Profile
              </h2>
              <div>
                <label className="mb-1 block text-xs font-semibold">Description</label>
                <textarea
                  rows={3}
                  value={profileDesc}
                  onChange={(e) => setProfileDesc(e.target.value)}
                  className="input-field resize-none"
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold">
                    Delivery Time
                  </label>
                  <input
                    value={profileTime}
                    onChange={(e) => setProfileTime(e.target.value)}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">
                    Delivery Fee ($)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={profileFee}
                    onChange={(e) => setProfileFee(e.target.value)}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">
                    Promo Badge
                  </label>
                  <input
                    value={profilePromo}
                    onChange={(e) => setProfilePromo(e.target.value)}
                    placeholder="e.g. 20% OFF"
                    className="input-field"
                  />
                </div>
              </div>
              <button type="submit" className="btn-lime">
                Save Kitchen Settings
              </button>
            </form>
          )}
        </div>
      )}
    </DashboardShell>
  );
}
