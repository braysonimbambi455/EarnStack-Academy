import { NextResponse } from "next/server";
import { prisma, withDbRetry } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(req: Request, { params }: { params: { slug: string } }) {
  try {
    const email = new URL(req.url).searchParams.get("email")?.trim() || null;
    const course = await withDbRetry(() =>
      prisma.course.findUnique({
        where: { slug: params.slug },
        include: {
          modules: {
            orderBy: { order: "asc" },
            include: { lessons: { orderBy: { order: "asc" } } },
          },
        },
      })
    );
    if (!course) {
      return NextResponse.json({ error: "Course not found." }, { status: 404 });
    }

    let enrolled = false;
    if (email) {
      const user = await withDbRetry(() =>
        prisma.user.findUnique({ where: { email }, select: { id: true } })
      );
      if (user) {
        const enrollment = await withDbRetry(() =>
          prisma.enrollment.findUnique({
            where: { userId_courseId: { userId: user.id, courseId: course.id } },
            select: { id: true },
          })
        );
        enrolled = !!enrollment;
      }
    }

    const modules = course.modules.map((m) => ({
      ...m,
      lessons: m.lessons.map((l) => ({
        id: l.id,
        moduleId: l.moduleId,
        title: l.title,
        contentType: l.contentType,
        contentUrl: enrolled ? l.contentUrl : null,
        durationMins: l.durationMins,
        order: l.order,
      })),
    }));

    return NextResponse.json({
      ok: true,
      enrolled,
      course: {
        id: course.id,
        slug: course.slug,
        title: course.title,
        tagline: course.tagline,
        description: course.description,
        coverImage: course.coverImage,
        category: course.category,
        price: course.price,
        rating: course.rating,
        students: course.students,
        level: course.level,
        whatYouLearn: course.whatYouLearn,
        requirements: course.requirements,
        modules,
      },
    });
  } catch (err) {
    console.error("Get course failed:", err);
    return NextResponse.json({ error: "Unable to load course right now." }, { status: 500 });
  }
}
