import { prisma, withDbRetry } from "@/lib/prisma";

export async function getCourses() {
  return withDbRetry(() => prisma.course.findMany({ orderBy: { id: "asc" } }));
}

export async function getCourseBySlug(slug: string) {
  return withDbRetry(() => prisma.course.findUnique({ where: { slug } }));
}
