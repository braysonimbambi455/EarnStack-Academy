import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
export async function POST(req: Request) {
  const { email, password } = await req.json();
  const u = await prisma.user.findUnique({ where: { email } });
  if (!u || u.password !== password) return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
  return NextResponse.json({ ok: true, name: u.name });
}
