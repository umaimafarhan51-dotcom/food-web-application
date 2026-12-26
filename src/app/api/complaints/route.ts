import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { complaintSchema } from "@/lib/validators";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const where = session.role === "ADMIN" ? {} : { customerId: session.userId };
  const complaints = await prisma.complaint.findMany({
    where,
    include: { customer: { select: { fullName: true, email: true } } },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ complaints });
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Please sign in to submit feedback." }, { status: 401 });
  }

  const body = await request.json();
  const parsed = complaintSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid complaint details" },
      { status: 400 }
    );
  }

  const complaint = await prisma.complaint.create({
    data: {
      customerId: session.userId,
      orderNumber: parsed.data.orderNumber || null,
      subject: parsed.data.subject,
      message: parsed.data.message,
    },
  });

  return NextResponse.json({ complaint }, { status: 201 });
}
