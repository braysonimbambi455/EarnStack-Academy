import { NextResponse } from "next/server";
import { prisma, withDbRetry } from "@/lib/prisma";
import { hashPassword } from "@/lib/password";

export async function POST(req: Request) {
  try {
    const { email: rawEmail, password, name } = await req.json();
    if (!name || !rawEmail || !password) {
      return NextResponse.json({ error: "Name, email and password are required" }, { status: 400 });
    }
    const email = String(rawEmail).trim().toLowerCase();
    if (!email.includes("@")) {
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
    }

    await withDbRetry(() => prisma.user.create({ data: { name, email, password: hashPassword(password) } }));
    return NextResponse.json({ ok: true });
  } catch (err) {
    const code = (err as { code?: string })?.code;
    if (code === "P2002") {
      return NextResponse.json({ error: "User exists" }, { status: 400 });
    }
    console.error("Signup failed:", err);
    return NextResponse.json({ error: "Unable to create account right now. Please try again later." }, { status: 500 });
  }
}
