import { NextResponse } from "next/server";
import { isAdminEmail } from "@/lib/admin";
import { getCurrentUser } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ ok: true, isAdmin: false });
    }
    return NextResponse.json({ ok: true, isAdmin: isAdminEmail(user.email) });
  } catch {
    return NextResponse.json({ ok: true, isAdmin: false });
  }
}