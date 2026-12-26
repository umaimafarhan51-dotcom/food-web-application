"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";
import type { UserRole } from "@/lib/constants";

export interface AuthAddress {
  id: string;
  label: string;
  fullAddress: string;
  city: string;
  instructions?: string | null;
  isDefault: boolean;
}

export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  phone?: string | null;
  role: UserRole;
  addresses?: AuthAddress[];
}

export interface CartItem {
  itemId: string;
  name: string;
  price: number;
  imageUrl: string;
  quantity: number;
}

export interface CartState {
  restaurantId: string | null;
  restaurantName: string | null;
  restaurantSlug: string | null;
  deliveryFee: number;
  minOrder: number;
  items: CartItem[];
}

interface ToastItem {
  id: string;
  message: string;
  type: "success" | "error" | "info";
}

interface AppContextValue {
  user: AuthUser | null;
  authLoading: boolean;
  refreshUser: () => Promise<void>;
  logout: () => Promise<void>;
  cart: CartState;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  addToCart: (
    restaurant: {
      id: string;
      name: string;
      slug: string;
      deliveryFee: number;
      minOrder: number;
    },
    item: { itemId: string; name: string; price: number; imageUrl: string }
  ) => void;
  updateQuantity: (itemId: string, delta: number) => void;
  removeFromCart: (itemId: string) => void;
  clearCart: () => void;
  cartCount: number;
  cartSubtotal: number;
  selectedLocation: string;
  setSelectedLocation: (loc: string) => void;
  toast: (message: string, type?: "success" | "error" | "info") => void;
}

const EMPTY_CART: CartState = {
  restaurantId: null,
  restaurantName: null,
  restaurantSlug: null,
  deliveryFee: 2.99,
  minOrder: 0,
  items: [],
};

const AppContext = createContext<AppContextValue | null>(null);

export function Providers({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [cart, setCart] = useState<CartState>(EMPTY_CART);
  const [cartOpen, setCartOpen] = useState(false);
  const [selectedLocation, setSelectedLocationState] = useState(
    "421 Greenline Residency, Metro City"
  );
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  const toast = useCallback(
    (message: string, type: "success" | "error" | "info" = "success") => {
      const id = `${Date.now()}-${Math.random()}`;
      setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3400);
    },
    []
  );

  const refreshUser = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user || null);
        if (data.user?.addresses?.length) {
          const def =
            data.user.addresses.find((a: AuthAddress) => a.isDefault) ||
            data.user.addresses[0];
          if (def) {
            setSelectedLocationState(`${def.fullAddress}, ${def.city}`);
          }
        }
      }
    } catch {
      // ignore offline
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
    try {
      const savedCart = localStorage.getItem("zestora_cart");
      if (savedCart) {
        setCart(JSON.parse(savedCart));
      }
      const savedLoc = localStorage.getItem("zestora_location");
      if (savedLoc) {
        setSelectedLocationState(savedLoc);
      }
    } catch {
      // ignore malformed storage
    } finally {
      setHydrated(true);
    }
  }, [refreshUser]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem("zestora_cart", JSON.stringify(cart));
    } catch {
      // ignore storage errors
    }
  }, [cart, hydrated]);

  const setSelectedLocation = useCallback((loc: string) => {
    setSelectedLocationState(loc);
    try {
      localStorage.setItem("zestora_location", loc);
    } catch {
      // ignore
    }
  }, []);

  const logout = useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    toast("Signed out successfully.", "info");
  }, [toast]);

  const addToCart = useCallback(
    (
      restaurant: {
        id: string;
        name: string;
        slug: string;
        deliveryFee: number;
        minOrder: number;
      },
      item: { itemId: string; name: string; price: number; imageUrl: string }
    ) => {
      setCart((prev) => {
        if (
          prev.restaurantId &&
          prev.restaurantId !== restaurant.id &&
          prev.items.length > 0
        ) {
          toast(
            `Switched cart to ${restaurant.name} (previous items replaced).`,
            "info"
          );
          return {
            restaurantId: restaurant.id,
            restaurantName: restaurant.name,
            restaurantSlug: restaurant.slug,
            deliveryFee: restaurant.deliveryFee,
            minOrder: restaurant.minOrder,
            items: [{ ...item, quantity: 1 }],
          };
        }

        const existing = prev.items.find((i) => i.itemId === item.itemId);
        const items = existing
          ? prev.items.map((i) =>
              i.itemId === item.itemId ? { ...i, quantity: i.quantity + 1 } : i
            )
          : [...prev.items, { ...item, quantity: 1 }];

        return {
          restaurantId: restaurant.id,
          restaurantName: restaurant.name,
          restaurantSlug: restaurant.slug,
          deliveryFee: restaurant.deliveryFee,
          minOrder: restaurant.minOrder,
          items,
        };
      });
      toast(`Added ${item.name} to cart`);
    },
    [toast]
  );

  const updateQuantity = useCallback((itemId: string, delta: number) => {
    setCart((prev) => {
      const nextItems = prev.items
        .map((i) =>
          i.itemId === itemId ? { ...i, quantity: i.quantity + delta } : i
        )
        .filter((i) => i.quantity > 0);
      if (nextItems.length === 0) return EMPTY_CART;
      return { ...prev, items: nextItems };
    });
  }, []);

  const removeFromCart = useCallback((itemId: string) => {
    setCart((prev) => {
      const nextItems = prev.items.filter((i) => i.itemId !== itemId);
      if (nextItems.length === 0) return EMPTY_CART;
      return { ...prev, items: nextItems };
    });
  }, []);

  const clearCart = useCallback(() => setCart(EMPTY_CART), []);

  const cartCount = useMemo(
    () => cart.items.reduce((sum, i) => sum + i.quantity, 0),
    [cart.items]
  );

  const cartSubtotal = useMemo(
    () =>
      Math.round(
        cart.items.reduce((sum, i) => sum + i.price * i.quantity, 0) * 100
      ) / 100,
    [cart.items]
  );

  const value = useMemo(
    () => ({
      user,
      authLoading,
      refreshUser,
      logout,
      cart,
      cartOpen,
      setCartOpen,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      cartCount,
      cartSubtotal,
      selectedLocation,
      setSelectedLocation,
      toast,
    }),
    [
      user,
      authLoading,
      refreshUser,
      logout,
      cart,
      cartOpen,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      cartCount,
      cartSubtotal,
      selectedLocation,
      setSelectedLocation,
      toast,
    ]
  );

  return (
    <AppContext.Provider value={value}>
      {children}
      {/* Toast Stack */}
      <div className="pointer-events-none fixed bottom-5 right-5 z-[100] flex flex-col gap-2">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 18, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.96 }}
              className={`pointer-events-auto flex items-center gap-2.5 rounded-2xl border px-4 py-3 text-sm font-medium shadow-card-hover ${
                t.type === "error"
                  ? "border-red-200 bg-red-50 text-red-800"
                  : t.type === "info"
                  ? "border-charcoal bg-charcoal text-white"
                  : "border-lime-zest bg-charcoal text-white"
              }`}
            >
              {t.type === "error" ? (
                <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
              ) : t.type === "info" ? (
                <Info className="h-4 w-4 shrink-0 text-lime-zest" />
              ) : (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-lime-zest" />
              )}
              <span>{t.message}</span>
              <button
                type="button"
                onClick={() =>
                  setToasts((prev) => prev.filter((item) => item.id !== t.id))
                }
                className="ml-1 opacity-60 hover:opacity-100"
                aria-label="Close notification"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useApp must be used inside Providers");
  }
  return ctx;
}
