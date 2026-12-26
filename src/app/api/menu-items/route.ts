import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { menuItemSchema } from "@/lib/validators";

export async function POST(request: Request) {
  const session = await getSession();
  if (!session || (session.role !== "RESTAURANT" && session.role !== "ADMIN")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const parsed = menuItemSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid input" },
      { status: 400 }
    );
  }

  let restaurantId = parsed.data.restaurantId;
  if (!restaurantId) {
    const owned = await prisma.restaurant.findFirst({
      where: session.role === "ADMIN" ? {} : { ownerId: session.userId },
    });
    if (!owned) {
      return NextResponse.json({ error: "No restaurant found" }, { status: 404 });
    }
    restaurantId = owned.id;
  }

  const restaurant = await prisma.restaurant.findUnique({ where: { id: restaurantId } });
  if (!restaurant) {
    return NextResponse.json({ error: "Restaurant not found" }, { status: 404 });
  }
  if (session.role === "RESTAURANT" && restaurant.ownerId !== session.userId) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const item = await prisma.menuItem.create({
    data: {
      restaurantId,
      categoryId: parsed.data.categoryId,
      name: parsed.data.name,
      description: parsed.data.description,
      price: parsed.data.price,
      originalPrice: parsed.data.originalPrice ?? null,
      imageUrl: parsed.data.imageUrl,
      isAvailable: parsed.data.isAvailable,
      isPopular: parsed.data.isPopular,
      prepTime: parsed.data.prepTime ?? null,
      calories: parsed.data.calories ?? null,
    },
    include: { category: true },
  });

  return NextResponse.json({ item }, { status: 201 });
}
