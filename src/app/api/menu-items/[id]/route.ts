import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { menuItemSchema } from "@/lib/validators";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session || (session.role !== "RESTAURANT" && session.role !== "ADMIN")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const existing = await prisma.menuItem.findUnique({
    where: { id },
    include: { restaurant: true },
  });
  if (!existing) {
    return NextResponse.json({ error: "Menu item not found" }, { status: 404 });
  }
  if (session.role === "RESTAURANT" && existing.restaurant.ownerId !== session.userId) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const parsed = menuItemSchema.partial().safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid input" },
      { status: 400 }
    );
  }

  const item = await prisma.menuItem.update({
    where: { id },
    data: {
      categoryId: parsed.data.categoryId,
      name: parsed.data.name,
      description: parsed.data.description,
      price: parsed.data.price,
      originalPrice: parsed.data.originalPrice,
      imageUrl: parsed.data.imageUrl,
      isAvailable: parsed.data.isAvailable,
      isPopular: parsed.data.isPopular,
      prepTime: parsed.data.prepTime,
      calories: parsed.data.calories,
    },
    include: { category: true },
  });

  return NextResponse.json({ item });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session || (session.role !== "RESTAURANT" && session.role !== "ADMIN")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const existing = await prisma.menuItem.findUnique({
    where: { id },
    include: { restaurant: true },
  });
  if (!existing) {
    return NextResponse.json({ error: "Menu item not found" }, { status: 404 });
  }
  if (session.role === "RESTAURANT" && existing.restaurant.ownerId !== session.userId) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await prisma.menuItem.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
