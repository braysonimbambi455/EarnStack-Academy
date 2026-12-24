import { NextResponse } from "next/server";
import { prisma, withDbRetry } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const PASS_THRESHOLD_PERCENT = 60;

type Outcome =
  | { error: string }
  | { ok: true; score: number; total: number; percent: number; passed: boolean; results: QuizResult[] };

type QuizResult = {
  questionId: number;
  question: string;
  options: string[];
  selected: string | null;
  correct: boolean;
  correctAnswer: string;
};

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const email = typeof body?.email === "string" ? body.email.trim() : "";
    const lessonId = Number(body?.lessonId);
    const answers = body?.answers && typeof body.answers === "object" ? body.answers : {};
    if (!email || !Number.isInteger(lessonId) || lessonId <= 0) {
      return NextResponse.json({ error: "Email and lesson are required." }, { status: 400 });
    }

    const outcome: Outcome = await withDbRetry(async (): Promise<Outcome> => {
      const user = await prisma.user.findUnique({ where: { email }, select: { id: true } });
      if (!user) return { error: "User not found. Please log in again." };

      const lesson = await prisma.lesson.findUnique({
        where: { id: lessonId },
        select: {
          id: true,
          contentType: true,
          module: { select: { courseId: true } },
          quiz: {
            select: {
              id: true,
              questions: { select: { id: true, question: true, options: true, answer: true, order: true } },
            },
          },
        },
      });
      if (!lesson) return { error: "Lesson not found." };
      if (lesson.contentType !== "quiz" || !lesson.quiz) return { error: "This lesson has no quiz." };

      const enrollment = await prisma.enrollment.findUnique({
        where: { userId_courseId: { userId: user.id, courseId: lesson.module.courseId } },
        select: { id: true },
      });
      if (!enrollment) return { error: "You must be enrolled in this course to take this quiz." };

      const questions = [...lesson.quiz.questions].sort((a, b) => a.order - b.order);
      if (questions.length === 0) return { error: "This quiz has no questions." };

      const results: QuizResult[] = questions.map((q) => {
        let options: string[] = [];
        try { options = JSON.parse(q.options); } catch { options = []; }
        const raw = answers[String(q.id)] ?? answers[q.id];
        const selected = typeof raw === "string" ? raw : null;
        const correct = selected !== null && selected === q.answer;
        return { questionId: q.id, question: q.question, options, selected, correct, correctAnswer: q.answer };
      });

      const score = results.filter((r) => r.correct).length;
      const total = results.length;
      const percent = total > 0 ? Math.round((score / total) * 100) : 0;
      const passed = percent >= PASS_THRESHOLD_PERCENT;
      return { ok: true, score, total, percent, passed, results };
    });

    if ("error" in outcome) return NextResponse.json({ error: outcome.error }, { status: 400 });
    return NextResponse.json(outcome);
  } catch (err) {
    console.error("Submit quiz failed:", err);
    return NextResponse.json({ error: "Unable to grade quiz right now." }, { status: 500 });
  }
}