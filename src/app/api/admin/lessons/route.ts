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
    const moduleId = Number(body.moduleId);
    const title = typeof body.title === "string" ? body.title.trim() : "";
const contentType = typeof body.contentType === "string" ? body.contentType.trim() : "video";
const contentUrl = typeof body.contentUrl === "string" ? body.contentUrl.trim() : null;
const content = typeof body.content === "string" ? body.content.trim() : null;
const durationMins = Number.isFinite(Number(body.durationMins)) ? Math.max(0, Math.round(Number(body.durationMins))) : null;
const order = Number.isFinite(Number(body.order)) ? Math.max(0, Math.round(Number(body.order))) : 0;
if (!Number.isInteger(moduleId) || moduleId <= 0) {
  return NextResponse.json({ error: "A valid moduleId is required." }, { status: 400 });
}
if (!title) {
  return NextResponse.json({ error: "Lesson title is required." }, { status: 400 });
}
if (!["video", "document", "quiz", "text", "paragraph", "image", "audio", "assignment"].includes(contentType)) {
  return NextResponse.json({ error: "contentType must be video, document, quiz, text, paragraph, image, audio or assignment." }, { status: 400 });
}
    const module = await withDbRetry(() =>
      prisma.module.findUnique({ where: { id: moduleId }, select: { id: true } })
    );
    if (!module) {
      return NextResponse.json({ error: "Module not found." }, { status: 404 });
    }
const lesson = await withDbRetry(() =>
  prisma.lesson.create({
    data: {
      moduleId,
      title: title.slice(0, 150),
      contentType,
      contentUrl: contentUrl || null,
      content: content || null,
      durationMins,
      order,
    },
  })
);
    return NextResponse.json({ ok: true, lesson });
  } catch (err) {
    console.error("Admin create lesson failed:", err);
    return NextResponse.json({ error: "Unable to create lesson right now." }, { status: 500 });
  }
}
