import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { reviewSchema } from "@/lib/validators";

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const parsed = reviewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid review" },
      { status: 400 }
    );
  }

  const order = await prisma.order.findUnique({
    where: { id: parsed.data.orderId },
    include: { review: true },
  });

  if (!order || order.customerId !== session.userId) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  if (order.orderStatus !== "DELIVERED") {
    return NextResponse.json(
      { error: "You can only review delivered orders." },
      { status: 400 }
    );
  }

  if (order.review) {
    return NextResponse.json(
      { error: "You have already reviewed this order." },
      { status: 409 }
    );
  }

  const review = await prisma.$transaction(async (tx) => {
    const created = await tx.review.create({
      data: {
        customerId: session.userId,
        restaurantId: order.restaurantId,
        orderId: order.id,
        rating: parsed.data.rating,
        comment: parsed.data.comment || null,
      },
    });

    const agg = await tx.review.aggregate({
      where: { restaurantId: order.restaurantId },
      _avg: { rating: true },
      _count: { rating: true },
    });

    await tx.restaurant.update({
      where: { id: order.restaurantId },
      data: {
        rating: Math.round((agg._avg.rating || 4.8) * 10) / 10,
        reviewCount: agg._count.rating,
      },
    });

    return created;
  });

  return NextResponse.json({ review }, { status: 201 });
}
