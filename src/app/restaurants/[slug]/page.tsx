import { notFound } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { RestaurantDetailClient } from "@/components/RestaurantDetailClient";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function RestaurantDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const restaurant = await prisma.restaurant.findFirst({
    where: {
      OR: [{ slug }, { id: slug }],
    },
    include: {
      menuItems: {
        include: { category: true },
        orderBy: [{ isPopular: "desc" }, { categoryId: "asc" }, { name: "asc" }],
      },
      reviews: {
        include: { customer: { select: { fullName: true } } },
        orderBy: { createdAt: "desc" },
        take: 25,
      },
    },
  });

  if (!restaurant) notFound();

  const serialized = {
    ...restaurant,
    reviews: restaurant.reviews.map((r) => ({
      ...r,
      createdAt: r.createdAt.toISOString(),
    })),
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <div className="flex-1">
        <RestaurantDetailClient restaurant={serialized} />
      </div>
      <Footer />
    </div>
  );
}
