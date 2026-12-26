import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { HomeClient } from "@/components/HomeClient";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [categories, restaurants, popularDishes] = await Promise.all([
    prisma.category.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.restaurant.findMany({
      where: { approvalStatus: "APPROVED" },
      orderBy: [{ isFeatured: "desc" }, { rating: "desc" }],
    }),
    prisma.menuItem.findMany({
      where: {
        isPopular: true,
        isAvailable: true,
        restaurant: { approvalStatus: "APPROVED" },
      },
      include: {
        restaurant: {
          select: {
            id: true,
            name: true,
            slug: true,
            deliveryFee: true,
            minOrder: true,
          },
        },
      },
      take: 8,
    }),
  ]);

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <div className="flex-1">
        <HomeClient
          categories={categories}
          restaurants={restaurants}
          popularDishes={popularDishes}
        />
      </div>
      <Footer />
    </div>
  );
}
