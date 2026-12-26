import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { restaurantUpdateSchema } from "@/lib/validators";
import { z } from "zod";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const restaurant = await prisma.restaurant.findFirst({
    where: {
      OR: [{ id }, { slug: id }],
    },
    include: {
      menuItems: {
        include: { category: true },
        orderBy: [{ isPopular: "desc" }, { categoryId: "asc" }, { name: "asc" }],
      },
      reviews: {
        include: { customer: { select: { fullName: true } } },
        orderBy: { createdAt: "desc" },
        take: 20,
      },
    },
  });

  if (!restaurant) {
    return NextResponse.json({ error: "Restaurant not found" }, { status: 404 });
  }

  return NextResponse.json({ restaurant });
}

const adminPatchSchema = restaurantUpdateSchema.extend({
  approvalStatus: z.enum(["PENDING", "APPROVED", "REJECTED"]).optional(),
  isFeatured: z.boolean().optional(),
});

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session || (session.role !== "RESTAURANT" && session.role !== "ADMIN")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const existing = await prisma.restaurant.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Restaurant not found" }, { status: 404 });
  }

  if (session.role === "RESTAURANT" && existing.ownerId !== session.userId) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const parsed = adminPatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid input" },
      { status: 400 }
    );
  }

  const data: Record<string, unknown> = { ...parsed.data };
  if (session.role !== "ADMIN") {
    delete data.approvalStatus;
    delete data.isFeatured;
  }

  const updated = await prisma.restaurant.update({
    where: { id },
    data,
  });

  return NextResponse.json({ restaurant: updated });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const { id } = await params;
  await prisma.restaurant.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
