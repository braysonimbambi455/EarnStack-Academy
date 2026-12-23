import { NextResponse } from "next/server";
import { prisma, withDbRetry } from "@/lib/prisma";
import { isAdminEmail } from "@/lib/admin";

export const dynamic = "force-dynamic";

export async function PATCH(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    if (!isAdminEmail(body?.email)) {
      return NextResponse.json({ error: "Access denied. Admins only." }, { status: 403 });
    }
    const id = Number(body.id);
    const title = typeof body.title === "string" ? body.title.trim() : null;
const contentType = typeof body.contentType === "string" ? body.contentType.trim() : null;
const contentUrl = typeof body.contentUrl === "string" ? body.contentUrl.trim() : null;
const content = typeof body.content === "string" ? body.content.trim() : null;
const durationMins = Number.isFinite(Number(body.durationMins)) ? Math.max(0, Math.round(Number(body.durationMins))) : null;
const order = Number.isFinite(Number(body.order)) ? Math.max(0, Math.round(Number(body.order))) : null;
if (!Number.isInteger(id) || id <= 0) {
  return NextResponse.json({ error: "A valid lesson id is required." }, { status: 400 });
}
if (contentType !== null && !["video", "document", "quiz", "text", "paragraph", "image", "audio", "assignment"].includes(contentType)) {
  return NextResponse.json({ error: "contentType must be video, document, quiz, text, paragraph, image, audio or assignment." }, { status: 400 });
}
    const existing = await withDbRetry(() =>
      prisma.lesson.findUnique({ where: { id }, select: { id: true } })
    );
    if (!existing) {
      return NextResponse.json({ error: "Lesson not found." }, { status: 404 });
    }
    const data: Record<string, string | number | null> = {};
    if (title !== null) data.title = title.slice(0, 150);
    if (contentType !== null) data.contentType = contentType;
if (contentUrl !== null) data.contentUrl = contentUrl;
if (content !== null) data.content = content;
if (durationMins !== null) data.durationMins = durationMins;
    if (order !== null) data.order = order;
    const lesson = await withDbRetry(() => prisma.lesson.update({ where: { id }, data }));
    return NextResponse.json({ ok: true, lesson });
  } catch (err) {
    console.error("Admin update lesson failed:", err);
    return NextResponse.json({ error: "Unable to update lesson right now." }, { status: 500 });
  }
}
export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  try {
    const email = new URL(req.url).searchParams.get("email");
    const id = Number(params.id);
    if (!isAdminEmail(email)) {
      return NextResponse.json({ error: "Access denied. Admins only." }, { status: 403 });
    }
    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json({ error: "A valid lesson id is required." }, { status: 400 });
    }
    const existing = await withDbRetry(() =>
      prisma.lesson.findUnique({ where: { id }, select: { id: true, title: true } })
    );
    if (!existing) {
      return NextResponse.json({ error: "Lesson not found." }, { status: 404 });
    }
    try {
      await withDbRetry(async () => {
        try {
          await prisma.quiz.deleteMany({ where: { lessonId: id } });
        } catch {
          // Quiz table may not exist yet - ignore
        }
        await prisma.lesson.delete({ where: { id } });
      });
    } catch (deleteErr) {
      try {
        try {
          await prisma.$executeRaw`DELETE FROM "QuizQuestion" WHERE "quizId" IN (SELECT id FROM "Quiz" WHERE "lessonId" = ${id})`;
          await prisma.$executeRaw`DELETE FROM "Quiz" WHERE "lessonId" = ${id}`;
        } catch {
          // Quiz tables may not exist yet - ignore
        }
        await prisma.$executeRaw`DELETE FROM "Lesson" WHERE id = ${id}`;
      } catch {
        throw deleteErr;
      }
    }
    return NextResponse.json({ ok: true, deleted: existing.title });
  } catch (err) {
    console.error("Admin delete lesson failed:", err);
    return NextResponse.json({ error: "Unable to delete lesson right now." }, { status: 500 });
  }
}
