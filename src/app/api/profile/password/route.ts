import { NextResponse } from "next/server";
import { prisma, withDbRetry } from "@/lib/prisma";
import { hashPassword, verifyPassword } from "@/lib/password";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const email = typeof body?.email === "string" ? body.email.trim() : "";
    const currentPassword = typeof body?.currentPassword === "string" ? body.currentPassword : "";
    const newPassword = typeof body?.newPassword === "string" ? body.newPassword : "";
    if (!email || !currentPassword || !newPassword) {
      return NextResponse.json({ error: "All fields are required." }, { status: 400 });
    }
    if (newPassword.length < 6) {
      return NextResponse.json({ error: "New password must be at least 6 characters." }, { status: 400 });
    }
    const user = await withDbRetry(() =>
      prisma.user.findUnique({ where: { email }, select: { id: true, password: true } })
    );
    if (!user) {
      return NextResponse.json({ error: "User not found." }, { status: 404 });
    }
    if (!verifyPassword(currentPassword, user.password)) {
      return NextResponse.json({ error: "Current password is incorrect." }, { status: 401 });
    }
    await withDbRetry(() =>
      prisma.user.update({ where: { email }, data: { password: hashPassword(newPassword) } })
    );
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Change password failed:", err);
    return NextResponse.json({ error: "Unable to change password right now." }, { status: 500 });
  }
}
