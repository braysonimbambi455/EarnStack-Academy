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
    const order = Number.isFinite(Number(body.order)) ? Math.max(0, Math.round(Number(body.order))) : null;
    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json({ error: "A valid module id is required." }, { status: 400 });
    }
    const existing = await withDbRetry(() =>
      prisma.module.findUnique({ where: { id }, select: { id: true } })
    );
    if (!existing) {
      return NextResponse.json({ error: "Module not found." }, { status: 404 });
    }
    const data: Record<string, string | number> = {};
    if (title !== null) data.title = title.slice(0, 100);
    if (order !== null) data.order = order;
    const module = await withDbRetry(() =>
      prisma.module.update({ where: { id }, data, include: { _count: { select: { lessons: true } } } })
    );
    return NextResponse.json({ ok: true, module: { ...module, lessonsCount: module._count.lessons } });
  } catch (err) {
    console.error("Admin update module failed:", err);
    return NextResponse.json({ error: "Unable to update module right now." }, { status: 500 });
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
      return NextResponse.json({ error: "A valid module id is required." }, { status: 400 });
    }
    const existing = await withDbRetry(() =>
      prisma.module.findUnique({ where: { id }, select: { id: true, title: true } })
    );
    if (!existing) {
      return NextResponse.json({ error: "Module not found." }, { status: 404 });
    }
    try {
      await withDbRetry(async () => {
        try {
          await prisma.lesson.deleteMany({ where: { moduleId: id } });
        } catch {
          // Lessons table may have issues - ignore
        }
        await prisma.module.delete({ where: { id } });
      });
    } catch (deleteErr) {
      try {
        try {
          await prisma.$executeRaw`DELETE FROM "QuizQuestion" WHERE "quizId" IN (SELECT id FROM "Quiz" WHERE "lessonId" IN (SELECT id FROM "Lesson" WHERE "moduleId" = ${id}))`;
          await prisma.$executeRaw`DELETE FROM "Quiz" WHERE "lessonId" IN (SELECT id FROM "Lesson" WHERE "moduleId" = ${id})`;
        } catch {
          // Quiz tables may not exist yet - ignore
        }
        await prisma.$executeRaw`DELETE FROM "Lesson" WHERE "moduleId" = ${id}`;
        await prisma.$executeRaw`DELETE FROM "Module" WHERE id = ${id}`;
      } catch {
        throw deleteErr;
      }
    }
    return NextResponse.json({ ok: true, deleted: existing.title });
  } catch (err) {
    console.error("Admin delete module failed:", err);
    return NextResponse.json({ error: "Unable to delete module right now." }, { status: 500 });
  }
}
