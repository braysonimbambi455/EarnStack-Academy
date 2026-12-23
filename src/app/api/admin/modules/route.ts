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
    const courseId = Number(new URL(req.url).searchParams.get("courseId"));
    if (!Number.isInteger(courseId) || courseId <= 0) {
      return NextResponse.json({ error: "A valid courseId is required." }, { status: 400 });
    }
    const modules = await withDbRetry(() =>
      prisma.module.findMany({
        where: { courseId },
        orderBy: { order: "asc" },
        include: {
          lessons: {
            orderBy: { order: "asc" },
            select: {
              id: true,
              moduleId: true,
              title: true,
              contentType: true,
              contentUrl: true,
              durationMins: true,
              order: true,
            },
          },
        },
      })
    );
    return NextResponse.json({
      ok: true,
      modules: modules.map((m) => ({
        ...m,
        lessonsCount: m.lessons.length,
        lessons: m.lessons,
      })),
    });
  } catch (err) {
    console.error("Admin list modules failed:", err);
    return NextResponse.json({ error: "Unable to load modules right now." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    if (!isAdminEmail(body?.email)) {
      return NextResponse.json({ error: "Access denied. Admins only." }, { status: 403 });
    }
    const courseId = Number(body.courseId);
    const title = typeof body.title === "string" ? body.title.trim() : "";
    const order = Number.isFinite(Number(body.order)) ? Math.max(0, Math.round(Number(body.order))) : 0;
    if (!Number.isInteger(courseId) || courseId <= 0) {
      return NextResponse.json({ error: "A valid courseId is required." }, { status: 400 });
    }
    if (!title) {
      return NextResponse.json({ error: "Module title is required." }, { status: 400 });
    }
    const course = await withDbRetry(() =>
      prisma.course.findUnique({ where: { id: courseId }, select: { id: true } })
    );
    if (!course) {
      return NextResponse.json({ error: "Course not found." }, { status: 404 });
    }
    const module = await withDbRetry(() =>
      prisma.module.create({
        data: { courseId, title: title.slice(0, 100), order },
        include: { _count: { select: { lessons: true } } },
      })
    );
    return NextResponse.json({ ok: true, module: { ...module, lessonsCount: module._count.lessons } });
  } catch (err) {
    console.error("Admin create module failed:", err);
    return NextResponse.json({ error: "Unable to create module right now." }, { status: 500 });
  }
}
