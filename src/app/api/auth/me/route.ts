import { NextResponse } from "next/server";
import { getSession, setSessionCookie } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ user: null });
  }

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: {
      id: true,
      fullName: true,
      email: true,
      phone: true,
      role: true,
      createdAt: true,
      addresses: { orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }] },
    },
  });

  if (!user) {
    return NextResponse.json({ user: null });
  }

  return NextResponse.json({ user });
}

const profilePatchSchema = z.object({
  fullName: z.string().trim().min(2).max(80),
  phone: z.string().trim().max(25).optional(),
});

export async function PATCH(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await request.json();
  const parsed = profilePatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid input" },
      { status: 400 }
    );
  }

  const updated = await prisma.user.update({
    where: { id: session.userId },
    data: {
      fullName: parsed.data.fullName,
      phone: parsed.data.phone || null,
    },
    select: { id: true, fullName: true, email: true, phone: true, role: true },
  });

  await setSessionCookie({
    userId: updated.id,
    email: updated.email,
    fullName: updated.fullName,
    role: updated.role as "CUSTOMER" | "RESTAURANT" | "RIDER" | "ADMIN",
  });

  return NextResponse.json({ user: updated });
}
