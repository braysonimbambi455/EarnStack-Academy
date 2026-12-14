import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
export async function POST(req: Request) {
  const { email, password, name } = await req.json();
  const exists = await prisma.user.findUnique({ where: { email } });
  if (exists) return NextResponse.json({ error: "User exists" }, { status: 400 });
  await prisma.user.create({ data: { name, email, password } });
  return NextResponse.json({ ok: true });
}
