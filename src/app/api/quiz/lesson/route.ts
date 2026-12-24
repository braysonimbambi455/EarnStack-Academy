import { NextResponse } from "next/server";
import { prisma, withDbRetry } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const email = url.searchParams.get("email")?.trim() || null;
    const lessonId = Number(url.searchParams.get("lessonId"));
    if (!email || !Number.isInteger(lessonId) || lessonId <= 0) {
      return NextResponse.json({ error: "Email and lesson are required." }, { status: 400 });
    }

    const data = await withDbRetry(async () => {
      const user = await prisma.user.findUnique({ where: { email }, select: { id: true } });
      if (!user) return { error: "User not found. Please log in again." } as const;

      const lesson = await prisma.lesson.findUnique({
        where: { id: lessonId },
        select: {
          id: true,
          contentType: true,
          module: { select: { courseId: true } },
          quiz: { select: { id: true, questions: { select: { id: true, question: true, options: true, order: true } } } },
        },
      });
      if (!lesson) return { error: "Lesson not found." } as const;
      if (lesson.contentType !== "quiz" || !lesson.quiz) return { error: "This lesson has no quiz." } as const;

      const enrollment = await prisma.enrollment.findUnique({
        where: { userId_courseId: { userId: user.id, courseId: lesson.module.courseId } },
        select: { id: true },
      });
      if (!enrollment) return { error: "You must be enrolled in this course to take this quiz." } as const;

      const questions = [...lesson.quiz.questions]
        .sort((a, b) => a.order - b.order)
        .map((q) => {
          let options: string[] = [];
          try { options = JSON.parse(q.options); } catch { options = []; }
          return { id: q.id, question: q.question, options };
        });

      return { ok: true as const, quiz: { id: lesson.quiz.id, questions } };
    });

    if ("error" in data) return NextResponse.json({ error: data.error }, { status: 400 });
    return NextResponse.json(data);
  } catch (err) {
    console.error("Load quiz failed:", err);
    return NextResponse.json({ error: "Unable to load quiz right now." }, { status: 500 });
  }
}