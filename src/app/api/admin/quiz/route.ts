import { NextResponse } from "next/server";
import { prisma, withDbRetry } from "@/lib/prisma";
import { isAdminEmail } from "@/lib/admin";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    if (!isAdminEmail(body?.email)) {
      return NextResponse.json({ error: "Access denied. Admins only." }, { status: 403 });
    }
    const lessonId = Number(body.lessonId);
    if (!Number.isInteger(lessonId) || lessonId <= 0) {
      return NextResponse.json({ error: "A valid lessonId is required." }, { status: 400 });
    }

    const lesson = await withDbRetry(() =>
      prisma.lesson.findUnique({ where: { id: lessonId }, select: { id: true, contentType: true } })
    );
    if (!lesson) {
      return NextResponse.json({ error: "Lesson not found." }, { status: 404 });
    }
    if (lesson.contentType !== "quiz") {
      return NextResponse.json({ error: "Lesson must be of type quiz." }, { status: 400 });
    }

    const questions = Array.isArray(body.questions) ? body.questions : [];
    if (questions.length === 0) {
      return NextResponse.json({ error: "At least one question is required." }, { status: 400 });
    }

    // Upsert quiz
    const quiz = await withDbRetry(async () => {
      const existing = await prisma.quiz.findUnique({ where: { lessonId }, select: { id: true } });
      if (existing) {
        // Delete old questions and create new ones
        await prisma.quizQuestion.deleteMany({ where: { quizId: existing.id } });
        await prisma.quiz.update({
          where: { id: existing.id },
          data: {
            questions: {
              create: questions.map((q: any, i: number) => ({
                question: String(q.question || "").trim(),
                options: JSON.stringify(Array.isArray(q.options) ? q.options : []),
                answer: String(q.answer || "").trim(),
                order: i,
              })),
            },
          },
        });
        return existing;
      }
      return prisma.quiz.create({
        data: {
          lessonId,
          questions: {
            create: questions.map((q: any, i: number) => ({
              question: String(q.question || "").trim(),
              options: JSON.stringify(Array.isArray(q.options) ? q.options : []),
              answer: String(q.answer || "").trim(),
              order: i,
            })),
          },
        },
      });
    });

    return NextResponse.json({ ok: true, quizId: quiz.id });
  } catch (err) {
    console.error("Admin create quiz failed:", err);
    return NextResponse.json({ error: "Unable to create quiz right now." }, { status: 500 });
  }
}

export async function GET(req: Request) {
  try {
    const email = new URL(req.url).searchParams.get("email");
    if (!isAdminEmail(email)) {
      return NextResponse.json({ error: "Access denied. Admins only." }, { status: 403 });
    }
    const lessonId = Number(new URL(req.url).searchParams.get("lessonId"));
    if (!Number.isInteger(lessonId) || lessonId <= 0) {
      return NextResponse.json({ error: "A valid lessonId is required." }, { status: 400 });
    }

    const quiz = await withDbRetry(() =>
      prisma.quiz.findUnique({
        where: { lessonId },
        include: { questions: { orderBy: { order: "asc" } } },
      })
    );

    if (!quiz) {
      return NextResponse.json({ ok: true, quiz: null });
    }

    return NextResponse.json({
      ok: true,
      quiz: {
        id: quiz.id,
        questions: quiz.questions.map((q) => ({
          question: q.question,
          options: JSON.parse(q.options),
          answer: q.answer,
          order: q.order,
        })),
      },
    });
  } catch (err) {
    console.error("Admin get quiz failed:", err);
    return NextResponse.json({ error: "Unable to load quiz right now." }, { status: 500 });
  }
}
