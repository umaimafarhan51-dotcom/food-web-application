import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { canTransitionOrderStatus } from "@/lib/constants";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const order = await prisma.order.findFirst({
    where: {
      OR: [{ id }, { orderNumber: id }],
    },
    include: {
      customer: { select: { id: true, fullName: true, email: true, phone: true } },
      restaurant: {
        select: { id: true, ownerId: true, name: true, slug: true, address: true, phone: true, imageUrl: true },
      },
      rider: { select: { id: true, fullName: true, phone: true, email: true } },
      items: true,
      payments: { orderBy: { createdAt: "desc" } },
      review: true,
      deliveryAssignment: true,
    },
  });

  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  const canView =
    session.role === "ADMIN" ||
    order.customerId === session.userId ||
    order.riderId === session.userId ||
    order.restaurant.ownerId === session.userId;

  if (!canView) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  return NextResponse.json({ order });
}

const patchOrderSchema = z.object({
  orderStatus: z
    .enum([
      "PENDING",
      "CONFIRMED",
      "PREPARING",
      "READY_FOR_PICKUP",
      "RIDER_ASSIGNED",
      "PICKED_UP",
      "OUT_FOR_DELIVERY",
      "DELIVERED",
      "CANCELLED",
      "REJECTED",
    ])
    .optional(),
  riderId: z.string().min(1).optional(),
});

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const order = await prisma.order.findUnique({
    where: { id },
    include: { restaurant: true, deliveryAssignment: true },
  });

  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  const body = await request.json();
  const parsed = patchOrderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid update payload" }, { status: 400 });
  }

  const { orderStatus, riderId } = parsed.data;

  // Rider assignment (Admin only)
  if (riderId) {
    if (session.role !== "ADMIN") {
      return NextResponse.json({ error: "Only administrators can assign riders." }, { status: 403 });
    }
    const rider = await prisma.user.findUnique({ where: { id: riderId } });
    if (!rider || rider.role !== "RIDER") {
      return NextResponse.json({ error: "Selected user is not a delivery rider." }, { status: 400 });
    }

    const nextStatus =
      order.orderStatus === "PREPARING" || order.orderStatus === "READY_FOR_PICKUP" || order.orderStatus === "CONFIRMED"
        ? "RIDER_ASSIGNED"
        : order.orderStatus;

    const updated = await prisma.$transaction(async (tx) => {
      await tx.deliveryAssignment.upsert({
        where: { orderId: id },
        update: { riderId, assignedAt: new Date(), deliveryStatus: "ASSIGNED" },
        create: { orderId: id, riderId, deliveryStatus: "ASSIGNED" },
      });
      return tx.order.update({
        where: { id },
        data: { riderId, orderStatus: nextStatus },
        include: {
          customer: { select: { id: true, fullName: true, email: true, phone: true } },
          restaurant: { select: { id: true, name: true, slug: true, address: true, imageUrl: true } },
          rider: { select: { id: true, fullName: true, phone: true } },
          items: true,
          deliveryAssignment: true,
        },
      });
    });

    return NextResponse.json({ order: updated });
  }

  if (!orderStatus) {
    return NextResponse.json({ error: "No changes requested" }, { status: 400 });
  }

  // Permission checks per role
  if (session.role === "CUSTOMER") {
    if (order.customerId !== session.userId || orderStatus !== "CANCELLED" || order.orderStatus !== "PENDING") {
      return NextResponse.json({ error: "Customers can only cancel pending orders." }, { status: 403 });
    }
  } else if (session.role === "RESTAURANT") {
    if (order.restaurant.ownerId !== session.userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    if (!["CONFIRMED", "PREPARING", "READY_FOR_PICKUP", "REJECTED"].includes(orderStatus)) {
      return NextResponse.json({ error: "Restaurants cannot set this order status." }, { status: 403 });
    }
  } else if (session.role === "RIDER") {
    if (order.riderId !== session.userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    if (!["PICKED_UP", "OUT_FOR_DELIVERY", "DELIVERED"].includes(orderStatus)) {
      return NextResponse.json({ error: "Riders can only update pickup and delivery statuses." }, { status: 403 });
    }
  }

  if (order.orderStatus !== orderStatus && !canTransitionOrderStatus(order.orderStatus, orderStatus)) {
    return NextResponse.json(
      { error: `Invalid transition from ${order.orderStatus} to ${orderStatus}.` },
      { status: 400 }
    );
  }

  const updated = await prisma.$transaction(async (tx) => {
    const data: Record<string, unknown> = { orderStatus };
    if (orderStatus === "DELIVERED" && order.paymentMethod === "COD") {
      data.paymentStatus = "PAID";
      await tx.payment.updateMany({
        where: { orderId: id },
        data: { paymentStatus: "PAID" },
      });
    }

    if (order.deliveryAssignment && ["PICKED_UP", "OUT_FOR_DELIVERY", "DELIVERED"].includes(orderStatus)) {
      const assignData: Record<string, unknown> = { deliveryStatus: orderStatus };
      if (orderStatus === "PICKED_UP") assignData.pickedUpAt = new Date();
      if (orderStatus === "DELIVERED") assignData.deliveredAt = new Date();
      await tx.deliveryAssignment.update({ where: { orderId: id }, data: assignData });
    }

    return tx.order.update({
      where: { id },
      data,
      include: {
        customer: { select: { id: true, fullName: true, email: true, phone: true } },
        restaurant: { select: { id: true, name: true, slug: true, address: true, imageUrl: true } },
        rider: { select: { id: true, fullName: true, phone: true } },
        items: true,
        payments: true,
        deliveryAssignment: true,
        review: true,
      },
    });
  });

  return NextResponse.json({ order: updated });
}
