import { NextResponse } from "next/server";
import { prisma, withDbRetry } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "Not authenticated." }, { status: 401 });

    const url = new URL(req.url);
    const courseId = Number(url.searchParams.get("courseId"));

    let lessonIds: number[] | null = null;
    if (Number.isInteger(courseId) && courseId > 0) {
      const course = await withDbRetry(() =>
        prisma.course.findUnique({ where: { id: courseId }, select: { modules: { select: { lessons: { select: { id: true } } } } } })
      );
      if (course) lessonIds = course.modules.flatMap((m) => m.lessons.map((l) => l.id));
    }

    const progress = await withDbRetry(() =>
      prisma.lessonProgress.findMany({
        where: { userId: user.id, ...(lessonIds ? { lessonId: { in: lessonIds } } : {}) },
        select: { lessonId: true, completed: true },
      })
    );
    const quizResults = await withDbRetry(() =>
      prisma.quizResult.findMany({
        where: { userId: user.id, ...(lessonIds ? { lessonId: { in: lessonIds } } : {}) },
        select: { lessonId: true, score: true, total: true, percent: true, passed: true },
      })
    );

    const completed = progress.filter((p) => p.completed).map((p) => p.lessonId);
    const qr: Record<string, { score: number; total: number; percent: number; passed: boolean }> = {};
    for (const r of quizResults) {
      qr[String(r.lessonId)] = { score: r.score, total: r.total, percent: r.percent, passed: r.passed };
    }

    return NextResponse.json({ ok: true, completed, quizResults: qr });
  } catch (err) {
    console.error("Load progress failed:", err);
    return NextResponse.json({ error: "Unable to load progress right now." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "Not authenticated." }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const lessonId = Number(body?.lessonId);
    const completed = Boolean(body?.completed);
    if (!Number.isInteger(lessonId) || lessonId <= 0) {
      return NextResponse.json({ error: "Lesson is required." }, { status: 400 });
    }

    await withDbRetry(() =>
      prisma.lessonProgress.upsert({
        where: { userId_lessonId: { userId: user.id, lessonId } },
        update: { completed, completedAt: completed ? new Date() : null },
        create: { userId: user.id, lessonId, completed, completedAt: completed ? new Date() : null },
      })
    );
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Save progress failed:", err);
    return NextResponse.json({ error: "Unable to save progress right now." }, { status: 500 });
  }
}