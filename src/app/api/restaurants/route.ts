import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { slugify } from "@/lib/constants";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const search = searchParams.get("search")?.trim() || "";
  const category = searchParams.get("category")?.trim() || "";
  const featured = searchParams.get("featured") === "true";
  const mine = searchParams.get("mine") === "true";
  const all = searchParams.get("all") === "true";

  const where: Record<string, unknown> = {};

  if (mine) {
    const session = await getSession();
    if (!session || (session.role !== "RESTAURANT" && session.role !== "ADMIN")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (session.role === "RESTAURANT") {
      where.ownerId = session.userId;
    }
  } else if (all) {
    const session = await getSession();
    if (!session || session.role !== "ADMIN") {
      where.approvalStatus = "APPROVED";
    }
  } else {
    where.approvalStatus = "APPROVED";
  }

  if (featured) {
    where.isFeatured = true;
  }

  if (category && category !== "all") {
    where.menuItems = {
      some: {
        category: { slug: category },
        isAvailable: true,
      },
    };
  }

  if (search) {
    where.OR = [
      { name: { contains: search } },
      { cuisine: { contains: search } },
      { description: { contains: search } },
      { menuItems: { some: { name: { contains: search } } } },
    ];
  }

  const restaurants = await prisma.restaurant.findMany({
    where,
    include: {
      owner: { select: { id: true, fullName: true, email: true } },
      menuItems: {
        include: { category: true },
        orderBy: [{ isPopular: "desc" }, { createdAt: "desc" }],
      },
      _count: { select: { orders: true, reviews: true } },
    },
    orderBy: [{ isFeatured: "desc" }, { rating: "desc" }],
  });

  return NextResponse.json({ restaurants });
}

const createRestaurantSchema = z.object({
  name: z.string().trim().min(2).max(80),
  description: z.string().trim().min(5).max(400),
  cuisine: z.string().trim().min(2).max(80),
  address: z.string().trim().min(5).max(200),
  phone: z.string().trim().max(25).optional(),
  deliveryTime: z.string().trim().default("25-35 min"),
  deliveryFee: z.number().min(0).max(50).default(2.99),
  minOrder: z.number().min(0).max(200).default(10),
  imageUrl: z.string().trim().default("/images/cat-burgers.jpg"),
});

export async function POST(request: Request) {
  const session = await getSession();
  if (!session || (session.role !== "RESTAURANT" && session.role !== "ADMIN")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const parsed = createRestaurantSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid input" },
      { status: 400 }
    );
  }

  const baseSlug = slugify(parsed.data.name) || "restaurant";
  const slug = `${baseSlug}-${Math.floor(1000 + Math.random() * 9000)}`;

  const restaurant = await prisma.restaurant.create({
    data: {
      ownerId: session.userId,
      name: parsed.data.name,
      slug,
      description: parsed.data.description,
      cuisine: parsed.data.cuisine,
      address: parsed.data.address,
      phone: parsed.data.phone || null,
      deliveryTime: parsed.data.deliveryTime,
      deliveryFee: parsed.data.deliveryFee,
      minOrder: parsed.data.minOrder,
      imageUrl: parsed.data.imageUrl,
      approvalStatus: session.role === "ADMIN" ? "APPROVED" : "PENDING",
      isOpen: session.role === "ADMIN",
    },
  });

  return NextResponse.json({ restaurant }, { status: 201 });
}
