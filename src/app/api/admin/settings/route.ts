import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const settingsSchema = z.record(z.string(), z.string().max(120));

export async function GET() {
  const rows = await prisma.platformSetting.findMany();
  return NextResponse.json({
    settings: Object.fromEntries(rows.map((r) => [r.key, r.value])),
  });
}

export async function PATCH(request: Request) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const body = await request.json();
  const parsed = settingsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid settings payload" }, { status: 400 });
  }

  for (const [key, value] of Object.entries(parsed.data)) {
    await prisma.platformSetting.upsert({
      where: { key },
      update: { value },
      create: { key, value },
    });
  }

  const rows = await prisma.platformSetting.findMany();
  return NextResponse.json({
    settings: Object.fromEntries(rows.map((r) => [r.key, r.value])),
  });
}
