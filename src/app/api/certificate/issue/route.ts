import { NextResponse } from "next/server";
import { prisma, withDbRetry } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const slug = typeof body?.slug === "string" ? body.slug.trim() : "";
    if (!slug) return NextResponse.json({ error: "Course is required." }, { status: 400 });

    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "Not authenticated. Please log in again." }, { status: 401 });

    const course = await withDbRetry(() => prisma.course.findUnique({ where: { slug }, select: { id: true, title: true } }));
    if (!course) return NextResponse.json({ error: "Course not found." }, { status: 404 });

    const enrollment = await withDbRetry(() =>
      prisma.enrollment.findUnique({ where: { userId_courseId: { userId: user.id, courseId: course.id } }, select: { id: true } })
    );
    if (!enrollment) return NextResponse.json({ error: "You must be enrolled in this course." }, { status: 403 });

    const cert = await withDbRetry(() =>
      prisma.certificate.upsert({
        where: { userId_courseId: { userId: user.id, courseId: course.id } },
        update: {},
        create: { userId: user.id, courseId: course.id },
        select: { id: true, issuedAt: true },
      })
    );
    return NextResponse.json({ ok: true, certificateId: cert.id, issuedAt: cert.issuedAt, courseTitle: course.title, userName: user.fullName || user.name });
  } catch (err) {
    console.error("Issue certificate failed:", err);
    return NextResponse.json({ error: "Unable to issue certificate right now." }, { status: 500 });
  }
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const id = url.searchParams.get("id")?.trim();
  if (!id) return NextResponse.json({ error: "Certificate ID required." }, { status: 400 });
  try {
    const cert = await withDbRetry(() =>
      prisma.certificate.findUnique({
        where: { id },
        select: { id: true, issuedAt: true, user: { select: { fullName: true, name: true } }, course: { select: { title: true, slug: true } } },
      })
    );
    if (!cert) return NextResponse.json({ ok: false, error: "Certificate not found." }, { status: 404 });
    return NextResponse.json({
      ok: true,
      certificateId: cert.id,
      issuedAt: cert.issuedAt,
      userName: cert.user.fullName || cert.user.name,
      courseTitle: cert.course.title,
      courseSlug: cert.course.slug,
    });
  } catch (err) {
    console.error("Verify certificate failed:", err);
    return NextResponse.json({ error: "Unable to verify certificate right now." }, { status: 500 });
  }
}