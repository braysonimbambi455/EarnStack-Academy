import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const email = new URL(req.url).searchParams.get("email")?.trim();
    if (!email) {
      return NextResponse.json({ error: "Email is required" }, { status: 400 });
    }
    const user = await prisma.user.findUnique({ where: { email }, select: { id: true } });
    if (!user) {
      return NextResponse.json({ error: "User not found. Please log in again.", slugs: [] }, { status: 404 });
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
    const body = await req.json().catch(() => ({}));
    const email = typeof body?.email === "string" ? body.email.trim() : "";
    const slug = typeof body?.slug === "string" ? body.slug.trim() : "";
    if (!email || !slug) {
      return NextResponse.json({ error: "Email and course are required" }, { status: 400 });
    }

    const user = await prisma.user.findUnique({ where: { email }, select: { id: true } });
    if (!user) {
      return NextResponse.json({ error: "User not found. Please log in again." }, { status: 404 });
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
    const { searchParams } = new URL(req.url);
    const email = searchParams.get("email")?.trim();
    const slug = searchParams.get("slug")?.trim();
    if (!email || !slug) {
      return NextResponse.json({ error: "Email and course are required" }, { status: 400 });
    }

    const user = await prisma.user.findUnique({ where: { email }, select: { id: true } });
    if (!user) {
      return NextResponse.json({ error: "User not found." }, { status: 404 });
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
