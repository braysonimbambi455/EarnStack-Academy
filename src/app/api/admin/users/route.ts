import { NextResponse } from "next/server";
import { prisma, withDbRetry } from "@/lib/prisma";
import { isAdminEmail } from "@/lib/admin";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const email = new URL(req.url).searchParams.get("email");
    if (!isAdminEmail(email)) {
      return NextResponse.json({ error: "Access denied. Admins only." }, { status: 403 });
    }

    const users = await withDbRetry(() =>
      prisma.user.findMany({
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          name: true,
          email: true,
          username: true,
          fullName: true,
          country: true,
          createdAt: true,
          _count: { select: { enrollments: true } },
        },
      })
    );

    return NextResponse.json({
      ok: true,
      users: users.map((u) => ({ ...u, enrollmentsCount: u._count.enrollments })),
    });
  } catch (err) {
    console.error("Admin list users failed:", err);
    return NextResponse.json({ error: "Unable to load users right now." }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const params = new URL(req.url).searchParams;
    const email = params.get("email");
    if (!isAdminEmail(email)) {
      return NextResponse.json({ error: "Access denied. Admins only." }, { status: 403 });
    }
    const id = Number(params.get("id"));
    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json({ error: "A valid user id is required." }, { status: 400 });
    }

    const existing = await withDbRetry(() =>
      prisma.user.findUnique({ where: { id }, select: { id: true, name: true, email: true } })
    );
    if (!existing) {
      return NextResponse.json({ error: "User not found." }, { status: 404 });
    }

    // Prevent deleting admin users
    if (isAdminEmail(existing.email)) {
      return NextResponse.json({ error: "Cannot delete an admin user." }, { status: 400 });
    }

    try {
      await prisma.user.delete({ where: { id } });
    } catch (deleteErr) {
      try {
        await prisma.$executeRaw`DELETE FROM "Enrollment" WHERE "userId" = ${id}`;
        await prisma.$executeRaw`DELETE FROM "User" WHERE id = ${id}`;
      } catch {
        throw deleteErr;
      }
    }
    return NextResponse.json({ ok: true, deleted: existing.name || existing.email });
  } catch (err) {
    console.error("Admin delete user failed:", err);
    return NextResponse.json({ error: "Unable to delete user right now." }, { status: 500 });
  }
}
