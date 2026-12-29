import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Not authenticated. Please log in again.", slugs: [] }, { status: 401 });
    }
    const enrollments = await prisma.enrollment.findMany({
      where: { userId: user.id },
      include: { course: true },
      orderBy: { createdAt: "asc" },
    });
    return NextResponse.json({
      ok: true,
      slugs: enrollments.map((e) => e.course.slug),
      enrollments: enrollments.map((e) => ({ slug: e.course.slug, enrolledAt: e.createdAt })),
    });
  } catch (err) {
    console.error("List enrollments failed:", err);
    return NextResponse.json({ error: "Unable to load your enrollments right now.", slugs: [] }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Not authenticated. Please log in again." }, { status: 401 });
    }
    const body = await req.json().catch(() => ({}));
    const slug = typeof body?.slug === "string" ? body.slug.trim() : "";
    if (!slug) {
      return NextResponse.json({ error: "Course is required" }, { status: 400 });
    }

    const course = await prisma.course.findUnique({ where: { slug }, select: { id: true } });
    if (!course) {
      return NextResponse.json({ error: "Course not found." }, { status: 404 });
    }

    const existing = await prisma.enrollment.findUnique({
      where: { userId_courseId: { userId: user.id, courseId: course.id } },
      select: { id: true },
    });
    if (existing) {
      return NextResponse.json({ ok: true, alreadyEnrolled: true });
    }

    await prisma.$transaction([
      prisma.enrollment.create({ data: { userId: user.id, courseId: course.id } }),
      prisma.course.update({ where: { id: course.id }, data: { students: { increment: 1 } } }),
    ]);
    return NextResponse.json({ ok: true, alreadyEnrolled: false });
  } catch (err) {
    console.error("Enroll failed:", err);
    return NextResponse.json({ error: "Unable to enroll right now. Please try again later." }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Not authenticated. Please log in again." }, { status: 401 });
    }
    const { searchParams } = new URL(req.url);
    const slug = searchParams.get("slug")?.trim();
    if (!slug) {
      return NextResponse.json({ error: "Course is required" }, { status: 400 });
    }

    const course = await prisma.course.findUnique({ where: { slug }, select: { id: true } });
    if (!course) {
      return NextResponse.json({ error: "Course not found." }, { status: 404 });
    }

    const existing = await prisma.enrollment.findUnique({
      where: { userId_courseId: { userId: user.id, courseId: course.id } },
      select: { id: true },
    });
    if (!existing) {
      return NextResponse.json({ ok: true, notEnrolled: true });
    }

    await prisma.$transaction([
      prisma.enrollment.delete({ where: { id: existing.id } }),
      prisma.course.update({ where: { id: course.id }, data: { students: { decrement: 1 } } }),
    ]);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Unenroll failed:", err);
    return NextResponse.json({ error: "Unable to unenroll right now. Please try again later." }, { status: 500 });
  }
}