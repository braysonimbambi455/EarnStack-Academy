import { prisma, withDbRetry } from "@/lib/prisma";

export async function getCourses() {
  return withDbRetry(() => prisma.course.findMany({ orderBy: { id: "asc" }, include: { modules: { include: { lessons: { select: { id: true, durationMins: true } } } } } }));
}

export async function getCourseBySlug(slug: string) {
  return withDbRetry(() =>
    prisma.course.findUnique({
      where: { slug },
      include: {
        modules: {
          orderBy: { order: "asc" },
          include: { lessons: { orderBy: { order: "asc" } } },
        },
      },
    })
  );
}
