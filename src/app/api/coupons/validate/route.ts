import { NextResponse } from "next/server";
import { calculateDiscount } from "@/lib/constants";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const validateSchema = z.object({
  code: z.string().trim().min(1),
  subtotal: z.number().min(0),
});

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = validateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid coupon request" }, { status: 400 });
  }

  const coupon = await prisma.coupon.findUnique({
    where: { code: parsed.data.code.toUpperCase() },
  });

  if (!coupon || !coupon.isActive) {
    return NextResponse.json({ error: "Coupon code is invalid or expired." }, { status: 404 });
  }

  if (parsed.data.subtotal < coupon.minOrder) {
    return NextResponse.json(
      { error: `Add $${(coupon.minOrder - parsed.data.subtotal).toFixed(2)} more to unlock ${coupon.code}.` },
      { status: 400 }
    );
  }

  const discount = calculateDiscount(parsed.data.subtotal, coupon);
  return NextResponse.json({ coupon, discount });
}
