import { NextResponse } from "next/server";
import { PrismaClient } from "../../../generated/prisma/client";
const prisma = new PrismaClient();
export async function POST(req: Request) {
  const { email, password } = await req.json();
  const u = await prisma.user.findUnique({ where: { email } });
  if (!u || u.password !== password) return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
  return NextResponse.json({ ok: true, name: u.name });
}
