import { NextResponse } from "next/server";
import { prisma, withDbRetry } from "@/lib/prisma";
import crypto from "crypto";
import { Resend } from "resend";

export const dynamic = "force-dynamic";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const email = typeof body?.email === "string" ? body.email.trim() : "";
    if (!email) {
      return NextResponse.json({ error: "Email is required." }, { status: 400 });
    }

    const user = await withDbRetry(() =>
      prisma.user.findUnique({ where: { email }, select: { id: true } })
    );

    // Always return success to avoid revealing whether email exists
    if (!user) {
      return NextResponse.json({ ok: true, message: "If that email exists, a reset link has been sent." });
    }

    const token = crypto.randomBytes(32).toString("hex");
    const expiry = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    await withDbRetry(() =>
      prisma.user.update({
        where: { id: user.id },
        data: { resetToken: token, resetTokenExpiry: expiry },
      })
    );

    const resetUrl = `${new URL(req.url).origin}/reset-password?token=${token}`;

    try {
      await resend.emails.send({
        from: "EarnStack Academy <onboarding@resend.dev>",
        to: email,
        subject: "Reset your EarnStack Academy password",
        html: `<div style="font-family:system-ui,sans-serif;max-width:480px;margin:0 auto;padding:24px;">
          <h2 style="color:#153b65;">Reset your password</h2>
          <p>Click the link below to reset your password. This link expires in 1 hour.</p>
          <p><a href="${resetUrl}" style="display:inline-block;background:#153b65;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:700;">Reset Password</a></p>
          <p style="color:#64748b;font-size:13px;">If you didn't request this, you can ignore this email.</p>
        </div>`,
      });
    } catch (emailErr) {
      console.error("Email send failed:", emailErr);
    }

    return NextResponse.json({ ok: true, message: "If that email exists, a reset link has been sent." });
  } catch (err) {
    console.error("Forgot password failed:", err);
    return NextResponse.json({ error: "Unable to process request right now." }, { status: 500 });
  }
}
