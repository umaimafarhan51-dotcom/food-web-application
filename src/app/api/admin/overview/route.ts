import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const [
    users,
    restaurants,
    orders,
    coupons,
    complaints,
    settings,
  ] = await Promise.all([
    prisma.user.findMany({
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        role: true,
        isActive: true,
        createdAt: true,
        _count: { select: { customerOrders: true, riderOrders: true, restaurants: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.restaurant.findMany({
      include: {
        owner: { select: { fullName: true, email: true } },
        _count: { select: { menuItems: true, orders: true, reviews: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.order.findMany({
      include: {
        customer: { select: { id: true, fullName: true, email: true } },
        restaurant: { select: { id: true, name: true, address: true } },
        rider: { select: { id: true, fullName: true, phone: true } },
        items: true,
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.coupon.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.complaint.findMany({
      include: { customer: { select: { fullName: true, email: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.platformSetting.findMany(),
  ]);

  const commissionRateSetting = settings.find((s) => s.key === "commission_rate");
  const commissionRate = commissionRateSetting ? Number(commissionRateSetting.value) : 15;

  const validOrders = orders.filter((o) => o.orderStatus !== "CANCELLED" && o.orderStatus !== "REJECTED");
  const gmv = validOrders.reduce((sum, o) => sum + o.totalAmount, 0);
  const commissionEarned = (gmv * commissionRate) / 100;

  return NextResponse.json({
    metrics: {
      totalUsers: users.length,
      totalCustomers: users.filter((u) => u.role === "CUSTOMER").length,
      totalRiders: users.filter((u) => u.role === "RIDER").length,
      totalRestaurants: restaurants.length,
      pendingRestaurants: restaurants.filter((r) => r.approvalStatus === "PENDING").length,
      totalOrders: orders.length,
      activeOrders: orders.filter((o) => !["DELIVERED", "CANCELLED", "REJECTED"].includes(o.orderStatus)).length,
      gmv: Math.round(gmv * 100) / 100,
      commissionEarned: Math.round(commissionEarned * 100) / 100,
      openComplaints: complaints.filter((c) => c.status !== "RESOLVED").length,
    },
    users,
    riders: users.filter((u) => u.role === "RIDER" && u.isActive),
    restaurants,
    orders,
    coupons,
    complaints,
    settings: Object.fromEntries(settings.map((s) => [s.key, s.value])),
  });
}
