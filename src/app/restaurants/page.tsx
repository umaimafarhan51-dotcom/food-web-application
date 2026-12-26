import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { RestaurantsClient } from "@/components/RestaurantsClient";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function RestaurantsPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; category?: string }>;
}) {
  const sp = await searchParams;
  const [restaurants, categories] = await Promise.all([
    prisma.restaurant.findMany({
      where: { approvalStatus: "APPROVED" },
      include: {
        menuItems: {
          where: { isAvailable: true },
          select: { name: true, category: { select: { slug: true } } },
        },
      },
      orderBy: [{ isFeatured: "desc" }, { rating: "desc" }],
    }),
    prisma.category.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <div className="flex-1">
        <RestaurantsClient
          restaurants={restaurants}
          categories={categories}
          initialSearch={sp.search || ""}
          initialCategory={sp.category || "all"}
        />
      </div>
      <Footer />
    </div>
  );
}
