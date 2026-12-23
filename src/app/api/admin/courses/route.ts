import { NextResponse } from "next/server";
import { prisma, withDbRetry } from "@/lib/prisma";
import { isAdminEmail } from "@/lib/admin";

export const dynamic = "force-dynamic";

function slugify(title: string): string {
  return (
    title
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 80) || "course"
  );
}

async function uniqueSlug(base: string): Promise<string> {
  let slug = base;
  let n = 2;
  while (await prisma.course.findUnique({ where: { slug }, select: { id: true } })) {
    slug = `${base}-${n}`;
    n++;
  }
  return slug;
}

export async function GET(req: Request) {
  try {
    const email = new URL(req.url).searchParams.get("email");
    if (!isAdminEmail(email)) {
      return NextResponse.json({ error: "Access denied. Admins only." }, { status: 403 });
    }
    const courses = await withDbRetry(() =>
      prisma.course.findMany({
        orderBy: { id: "asc" },
        include: { _count: { select: { enrollments: true } } },
      })
    );
    const [totalEnrollments, totalUsers] = await withDbRetry(() =>
      Promise.all([prisma.enrollment.count(), prisma.user.count()])
    );
    return NextResponse.json({
      ok: true,
      courses: courses.map((c) => ({ ...c, enrollmentsCount: c._count.enrollments })),
      totals: { courses: courses.length, enrollments: totalEnrollments, users: totalUsers },
    });
  } catch (err) {
    console.error("Admin list courses failed:", err);
    return NextResponse.json({ error: "Unable to load courses right now." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    if (!isAdminEmail(body?.email)) {
      return NextResponse.json({ error: "Access denied. Admins only." }, { status: 403 });
    }

    const title = typeof body.title === "string" ? body.title.trim() : "";
    const tagline = typeof body.tagline === "string" ? body.tagline.trim() : "";
    const category = typeof body.category === "string" ? body.category.trim() : "";
    if (!title || !tagline || !category) {
      return NextResponse.json({ error: "Title, tagline and category are required." }, { status: 400 });
    }

    const price = Number.isFinite(Number(body.price)) ? Math.max(0, Math.round(Number(body.price))) : 0;
    const ratingRaw = Number(body.rating);
    const rating = Number.isFinite(ratingRaw) ? Math.min(5, Math.max(0, ratingRaw)) : 4.8;
    const students = Number.isFinite(Number(body.students)) ? Math.max(0, Math.round(Number(body.students))) : 0;

    const requestedSlug = typeof body.slug === "string" ? slugify(body.slug) : slugify(title);
    const slug = await uniqueSlug(requestedSlug);

    const course = await prisma.course.create({
      data: {
        slug,
        title: title.slice(0, 120),
        tagline: tagline.slice(0, 200),
        category: category.slice(0, 60),
        price,
        rating,
        students,
      },
      include: { _count: { select: { enrollments: true } } },
    });

    return NextResponse.json({ ok: true, course: { ...course, enrollmentsCount: course._count.enrollments } });
  } catch (err) {
    console.error("Admin create course failed:", err);
    return NextResponse.json({ error: "Unable to create course right now." }, { status: 500 });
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
      return NextResponse.json({ error: "A valid course id is required." }, { status: 400 });
    }
const existing = await prisma.course.findUnique({ where: { id }, select: { id: true, title: true } });
if (!existing) {
  return NextResponse.json({ error: "Course not found." }, { status: 404 });
}
try {
  await prisma.course.delete({ where: { id } });
} catch (deleteErr) {
  // Fallback: manually delete related records then the course
  try {
    await prisma.$executeRaw`DELETE FROM "QuizQuestion" WHERE "quizId" IN (SELECT id FROM "Quiz" WHERE "lessonId" IN (SELECT id FROM "Lesson" WHERE "moduleId" IN (SELECT id FROM "Module" WHERE "courseId" = ${id})))`;
    await prisma.$executeRaw`DELETE FROM "Quiz" WHERE "lessonId" IN (SELECT id FROM "Lesson" WHERE "moduleId" IN (SELECT id FROM "Module" WHERE "courseId" = ${id}))`;
    await prisma.$executeRaw`DELETE FROM "Lesson" WHERE "moduleId" IN (SELECT id FROM "Module" WHERE "courseId" = ${id})`;
    await prisma.$executeRaw`DELETE FROM "Module" WHERE "courseId" = ${id}`;
    await prisma.$executeRaw`DELETE FROM "Enrollment" WHERE "courseId" = ${id}`;
    await prisma.$executeRaw`DELETE FROM "Course" WHERE id = ${id}`;
  } catch {
    throw deleteErr;
  }
}
return NextResponse.json({ ok: true, deleted: existing.title });
  } catch (err) {
    console.error("Admin delete course failed:", err);
    return NextResponse.json({ error: "Unable to delete course right now." }, { status: 500 });
  }
}
