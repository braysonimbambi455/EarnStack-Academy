import { NextResponse } from "next/server";
import { prisma, withDbRetry } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const { email, password, name } = await req.json();
    if (!name || !email || !password) {
      return NextResponse.json({ error: "Name, email and password are required" }, { status: 400 });
    }
const exists = await withDbRetry(() => prisma.user.findUnique({ where: { email } }));
if (exists) return NextResponse.json({ error: "User exists" }, { status: 400 });
await withDbRetry(() => prisma.user.create({ data: { name, email, password } }));
    return NextResponse.json({ ok: true });
  } catch (err) {
    if ((err as { code?: string })?.code === "P2002") {
      return NextResponse.json({ error: "User exists" }, { status: 400 });
    }
    console.error("Signup failed:", err);
    return NextResponse.json({ error: "Unable to create account right now. Please try again later." }, { status: 500 });
  }
}
