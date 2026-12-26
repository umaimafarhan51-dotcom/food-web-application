import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import {
  calculateOrderTotals,
  generateOrderNumber,
} from "@/lib/constants";
import { prisma } from "@/lib/prisma";
import { createOrderSchema } from "@/lib/validators";

export async function GET(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const scope = searchParams.get("scope") || "auto";

  const where: Record<string, unknown> = {};

  if (scope === "customer" || session.role === "CUSTOMER") {
    where.customerId = session.userId;
  } else if (session.role === "RESTAURANT") {
    const restaurants = await prisma.restaurant.findMany({
      where: { ownerId: session.userId },
      select: { id: true },
    });
    where.restaurantId = { in: restaurants.map((r) => r.id) };
  } else if (session.role === "RIDER") {
    where.riderId = session.userId;
  }
  // ADMIN sees all orders

  const orders = await prisma.order.findMany({
    where,
    include: {
      customer: { select: { id: true, fullName: true, email: true, phone: true } },
      restaurant: {
        select: { id: true, name: true, slug: true, address: true, phone: true, imageUrl: true },
      },
      rider: { select: { id: true, fullName: true, phone: true } },
      items: true,
      payments: { orderBy: { createdAt: "desc" } },
      review: true,
      deliveryAssignment: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ orders });
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json(
      { error: "Please sign in to place an order." },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();
    const parsed = createOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid order details" },
        { status: 400 }
      );
    }

    const { restaurantId, addressId, deliveryAddress, paymentMethod, couponCode, notes, cardLast4, items } =
      parsed.data;

    const restaurant = await prisma.restaurant.findUnique({ where: { id: restaurantId } });
    if (!restaurant || restaurant.approvalStatus !== "APPROVED") {
      return NextResponse.json({ error: "Restaurant is not available." }, { status: 404 });
    }

    const itemIds = items.map((i) => i.itemId);
    const dbItems = await prisma.menuItem.findMany({
      where: {
        id: { in: itemIds },
        restaurantId,
        isAvailable: true,
      },
    });

    if (dbItems.length !== itemIds.length) {
      return NextResponse.json(
        { error: "One or more items in your cart are unavailable. Please refresh your cart." },
        { status: 400 }
      );
    }

    const dbMap = new Map(dbItems.map((i) => [i.id, i]));
    const calcItems = items.map((i) => ({
      price: dbMap.get(i.itemId)!.price,
      quantity: i.quantity,
    }));

    const thresholdSetting = await prisma.platformSetting.findUnique({
      where: { key: "free_delivery_threshold" },
    });
    const freeDeliveryThreshold = thresholdSetting ? Number(thresholdSetting.value) : 35;

    let coupon = null;
    if (couponCode) {
      coupon = await prisma.coupon.findUnique({
        where: { code: couponCode.toUpperCase() },
      });
      if (!coupon || !coupon.isActive) {
        return NextResponse.json({ error: "Applied coupon is invalid or expired." }, { status: 400 });
      }
    }

    const totals = calculateOrderTotals({
      items: calcItems,
      deliveryFee: restaurant.deliveryFee,
      coupon,
      freeDeliveryThreshold,
    });

    if (totals.subtotal < restaurant.minOrder) {
      return NextResponse.json(
        { error: `Minimum order for ${restaurant.name} is $${restaurant.minOrder.toFixed(2)}.` },
        { status: 400 }
      );
    }

    // Generate unique order number
    let orderNumber = generateOrderNumber();
    for (let attempt = 0; attempt < 5; attempt++) {
      const exists = await prisma.order.findUnique({ where: { orderNumber } });
      if (!exists) break;
      orderNumber = generateOrderNumber();
    }

    const isCard = paymentMethod === "CARD";
    const paymentStatus = isCard ? "PAID" : "PENDING";
    const txRef = isCard
      ? `TXN-ZST-${Math.floor(100000 + Math.random() * 900000)}`
      : `COD-${orderNumber}`;

    const order = await prisma.$transaction(async (tx) => {
      const created = await tx.order.create({
        data: {
          orderNumber,
          customerId: session.userId,
          restaurantId,
          addressId: addressId || null,
          deliveryAddressSnapshot: deliveryAddress,
          subtotal: totals.subtotal,
          deliveryFee: totals.deliveryFee,
          discount: totals.discount,
          totalAmount: totals.totalAmount,
          couponCode: coupon && totals.discount > 0 ? coupon.code : null,
          paymentMethod,
          paymentStatus,
          orderStatus: "PENDING",
          notes: notes || null,
          items: {
            create: items.map((i) => {
              const dbItem = dbMap.get(i.itemId)!;
              return {
                itemId: dbItem.id,
                itemNameSnapshot: dbItem.name,
                itemImageSnapshot: dbItem.imageUrl,
                quantity: i.quantity,
                unitPrice: dbItem.price,
                totalPrice: Math.round(dbItem.price * i.quantity * 100) / 100,
              };
            }),
          },
          payments: {
            create: {
              paymentMethod,
              transactionReference: txRef,
              amount: totals.totalAmount,
              paymentStatus,
              cardLast4: isCard ? cardLast4 || "4242" : null,
            },
          },
        },
        include: {
          items: true,
          restaurant: { select: { id: true, name: true, slug: true, address: true, imageUrl: true } },
          payments: true,
        },
      });

      if (coupon && totals.discount > 0) {
        await tx.coupon.update({
          where: { id: coupon.id },
          data: { usageCount: { increment: 1 } },
        });
      }

      return created;
    });

    return NextResponse.json({ order }, { status: 201 });
  } catch (error) {
    console.error("Create order error:", error);
    return NextResponse.json({ error: "Could not place order. Please try again." }, { status: 500 });
  }
}
