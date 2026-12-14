import { NextResponse } from "next/server";
import { prisma, withDbRetry } from "@/lib/prisma";
import { isAdminEmail } from "@/lib/admin";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const params = new URL(req.url).searchParams;
    if (!isAdminEmail(params.get("email"))) {
      return NextResponse.json({ error: "Access denied. Admins only." }, { status: 403 });
    }
    const courseId = Number(params.get("courseId"));
    if (!Number.isInteger(courseId) || courseId <= 0) {
      return NextResponse.json({ error: "A valid courseId is required." }, { status: 400 });
    }

    const course = await withDbRetry(() =>
      prisma.course.findUnique({
        where: { id: courseId },
        select: { id: true, title: true, slug: true },
      })
    );
    if (!course) {
      return NextResponse.json({ error: "Course not found." }, { status: 404 });
    }

    const enrollments = await withDbRetry(() =>
      prisma.enrollment.findMany({
      where: { courseId },
      orderBy: { createdAt: "desc" },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            username: true,
            fullName: true,
            country: true,
            profileImage: true,
          },
        },
      },
      })
    );

    return NextResponse.json({
      ok: true,
      course,
      learners: enrollments.map((e) => ({ ...e.user, enrolledAt: e.createdAt })),
    });
  } catch (err) {
    console.error("Admin list enrollments failed:", err);
    return NextResponse.json({ error: "Unable to load learners right now." }, { status: 500 });
  }
}
