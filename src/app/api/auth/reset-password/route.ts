import { NextResponse } from "next/server";
import { prisma, withDbRetry } from "@/lib/prisma";
import { hashPassword } from "@/lib/password";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const token = typeof body?.token === "string" ? body.token.trim() : "";
    const newPassword = typeof body?.newPassword === "string" ? body.newPassword : "";
    if (!token || !newPassword) {
      return NextResponse.json({ error: "Token and new password are required." }, { status: 400 });
    }
    if (newPassword.length < 6) {
      return NextResponse.json({ error: "Password must be at least 6 characters." }, { status: 400 });
    }

    const user = await withDbRetry(() =>
      prisma.user.findFirst({ where: { resetToken: token }, select: { id: true, resetTokenExpiry: true } })
    );
    if (!user || !user.resetTokenExpiry || user.resetTokenExpiry < new Date()) {
      return NextResponse.json({ error: "Invalid or expired reset link." }, { status: 400 });
    }

    await withDbRetry(() =>
      prisma.user.update({
        where: { id: user.id },
        data: { password: hashPassword(newPassword), resetToken: null, resetTokenExpiry: null },
      })
    );

    return NextResponse.json({ ok: true, message: "Password reset successfully. You can now log in." });
  } catch (err) {
    console.error("Reset password failed:", err);
    return NextResponse.json({ error: "Unable to reset password right now." }, { status: 500 });
  }
}
