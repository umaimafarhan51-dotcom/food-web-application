export type UserRole = "CUSTOMER" | "RESTAURANT" | "RIDER" | "ADMIN";

export type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "PREPARING"
  | "READY_FOR_PICKUP"
  | "RIDER_ASSIGNED"
  | "PICKED_UP"
  | "OUT_FOR_DELIVERY"
  | "DELIVERED"
  | "CANCELLED"
  | "REJECTED";

export type PaymentMethod = "COD" | "CARD";
export type PaymentStatus = "PENDING" | "PAID" | "FAILED" | "REFUNDED";
export type ApprovalStatus = "PENDING" | "APPROVED" | "REJECTED";

export const ORDER_LIFECYCLE_STEPS: OrderStatus[] = [
  "PENDING",
  "CONFIRMED",
  "PREPARING",
  "READY_FOR_PICKUP",
  "RIDER_ASSIGNED",
  "PICKED_UP",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
];

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; description: string; badgeClass: string; stepIndex: number }
> = {
  PENDING: {
    label: "Pending",
    description: "Waiting for the restaurant to confirm your order.",
    badgeClass: "bg-amber-100 text-amber-800 border-amber-200",
    stepIndex: 0,
  },
  CONFIRMED: {
    label: "Confirmed",
    description: "Restaurant accepted your order and queued it up.",
    badgeClass: "bg-blue-100 text-blue-800 border-blue-200",
    stepIndex: 1,
  },
  PREPARING: {
    label: "Preparing",
    description: "Fresh ingredients are hitting the grill right now.",
    badgeClass: "bg-orange-100 text-orange-800 border-orange-200",
    stepIndex: 2,
  },
  READY_FOR_PICKUP: {
    label: "Ready for Pickup",
    description: "Packed hot and waiting for your ZESTORA rider.",
    badgeClass: "bg-lime-soft text-charcoal border-lime-zest",
    stepIndex: 3,
  },
  RIDER_ASSIGNED: {
    label: "Rider Assigned",
    description: "A rider is heading to the restaurant to pick up your order.",
    badgeClass: "bg-indigo-100 text-indigo-800 border-indigo-200",
    stepIndex: 4,
  },
  PICKED_UP: {
    label: "Picked Up",
    description: "Your order has been collected from the restaurant.",
    badgeClass: "bg-cyan-100 text-cyan-800 border-cyan-200",
    stepIndex: 5,
  },
  OUT_FOR_DELIVERY: {
    label: "Out for Delivery",
    description: "Your cravings are on the way to your doorstep!",
    badgeClass: "bg-lime-zest text-charcoal border-lime-hover",
    stepIndex: 6,
  },
  DELIVERED: {
    label: "Delivered",
    description: "Delivered fresh. Enjoy your meal!",
    badgeClass: "bg-emerald-100 text-emerald-800 border-emerald-200",
    stepIndex: 7,
  },
  CANCELLED: {
    label: "Cancelled",
    description: "This order was cancelled.",
    badgeClass: "bg-red-100 text-red-700 border-red-200",
    stepIndex: -1,
  },
  REJECTED: {
    label: "Rejected",
    description: "The restaurant could not fulfill this order.",
    badgeClass: "bg-rose-100 text-rose-700 border-rose-200",
    stepIndex: -1,
  },
};

/** Valid order state transitions enforcing Section 13 lifecycle integrity */
export const ORDER_STATUS_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  PENDING: ["CONFIRMED", "REJECTED", "CANCELLED"],
  CONFIRMED: ["PREPARING", "CANCELLED"],
  PREPARING: ["READY_FOR_PICKUP", "RIDER_ASSIGNED"],
  READY_FOR_PICKUP: ["RIDER_ASSIGNED", "PICKED_UP"],
  RIDER_ASSIGNED: ["PICKED_UP", "OUT_FOR_DELIVERY"],
  PICKED_UP: ["OUT_FOR_DELIVERY", "DELIVERED"],
  OUT_FOR_DELIVERY: ["DELIVERED"],
  DELIVERED: [],
  CANCELLED: [],
  REJECTED: [],
};

export function canTransitionOrderStatus(from: string, to: string): boolean {
  const allowed = ORDER_STATUS_TRANSITIONS[from as OrderStatus];
  if (!allowed) return false;
  return allowed.includes(to as OrderStatus);
}

export function roundMoney(amount: number): number {
  return Math.round((amount + Number.EPSILON) * 100) / 100;
}

export function formatPrice(amount: number): string {
  return `$${roundMoney(amount).toFixed(2)}`;
}

export interface CouponLike {
  discountType: string; // PERCENT | FLAT
  discountValue: number;
  minOrder: number;
  maxDiscount?: number | null;
  isActive: boolean;
}

export function calculateDiscount(subtotal: number, coupon?: CouponLike | null): number {
  if (!coupon || !coupon.isActive || subtotal < coupon.minOrder) return 0;
  let discount = 0;
  if (coupon.discountType === "PERCENT") {
    discount = subtotal * (coupon.discountValue / 100);
    if (coupon.maxDiscount && coupon.maxDiscount > 0) {
      discount = Math.min(discount, coupon.maxDiscount);
    }
  } else {
    discount = coupon.discountValue;
  }
  return roundMoney(Math.min(discount, subtotal));
}

export function calculateOrderTotals(params: {
  items: { price: number; quantity: number }[];
  deliveryFee: number;
  coupon?: CouponLike | null;
  freeDeliveryThreshold?: number;
}) {
  const subtotal = roundMoney(
    params.items.reduce((sum, item) => sum + item.price * item.quantity, 0)
  );
  const qualifiesFreeDelivery =
    params.freeDeliveryThreshold !== undefined &&
    params.freeDeliveryThreshold > 0 &&
    subtotal >= params.freeDeliveryThreshold;
  const deliveryFee = subtotal === 0 || qualifiesFreeDelivery ? 0 : roundMoney(params.deliveryFee);
  const discount = calculateDiscount(subtotal, params.coupon);
  const totalAmount = roundMoney(Math.max(0, subtotal + deliveryFee - discount));

  return { subtotal, deliveryFee, discount, totalAmount, qualifiesFreeDelivery };
}

export function generateOrderNumber(): string {
  const rand = Math.floor(10000 + Math.random() * 90000);
  const ts = Date.now().toString().slice(-3);
  return `ZST-${ts}${rand}`.slice(0, 11);
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function getRoleDashboardPath(role: string): string {
  switch (role) {
    case "ADMIN":
      return "/admin";
    case "RESTAURANT":
      return "/restaurant";
    case "RIDER":
      return "/rider";
    default:
      return "/";
  }
}

export const DEMO_ACCOUNTS = [
  {
    label: "Customer",
    email: "customer@zestora.app",
    password: "password123",
    role: "CUSTOMER" as UserRole,
    hint: "Browse, order, track & review",
  },
  {
    label: "Restaurant",
    email: "burger@zestora.app",
    password: "password123",
    role: "RESTAURANT" as UserRole,
    hint: "Manage menus & live orders",
  },
  {
    label: "Rider",
    email: "rider@zestora.app",
    password: "password123",
    role: "RIDER" as UserRole,
    hint: "Pick up & deliver orders",
  },
  {
    label: "Admin",
    email: "admin@zestora.app",
    password: "password123",
    role: "ADMIN" as UserRole,
    hint: "Full platform operations",
  },
];
