import { NextResponse } from "next/server";
import { prisma, withDbRetry } from "@/lib/prisma";
import { verifyPassword } from "@/lib/password";

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json();
    if (!email || !password) {
      return NextResponse.json({ error: "Email and password are required" }, { status: 400 });
    }
    const u = await withDbRetry(() => prisma.user.findUnique({ where: { email } }));
    if (!u) return NextResponse.json({ error: "Account not found. Kindly signup instead." }, { status: 401 });
    if (!verifyPassword(password, u.password)) return NextResponse.json({ error: "Wrong password. Try again." }, { status: 401 });
    const res = NextResponse.json({ ok: true, name: u.name, email: u.email, username: u.username, fullName: u.fullName, profileImage: u.profileImage });
    res.cookies.set("es_auth", u.email, { httpOnly: false, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 7 });
    res.cookies.set("es_uid", String(u.id), { httpOnly: false, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 7 });
    return res;
  } catch (err) {
    console.error("Login failed:", err);
    return NextResponse.json({ error: "Unable to log in right now. Please try again later." }, { status: 500 });
  }
}
