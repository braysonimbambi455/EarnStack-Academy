import { getCourseBySlug } from "@/lib/courses";
import { notFound } from "next/navigation";
import EnrollButton from "./EnrollButton";

export const dynamic = "force-dynamic";

export default async function CourseDetail({ params }: { params: { slug: string } }) {
  const course = await getCourseBySlug(params.slug);
  if (!course) return notFound();
  return (
    <div style={{ maxWidth: 768, margin: "0 auto", padding: "48px 16px" }}>
      <span style={{ display: "inline-block", background: "#e9eef3", color: "#153b65", fontWeight: 600, fontSize: 12.5, padding: "5px 12px", borderRadius: 999, marginBottom: 16 }}>
        {course.category}
      </span>
      <h1 style={{ fontSize: 36, fontWeight: 800, color: "#0f172a", margin: "0 0 12px", letterSpacing: "-0.5px" }}>{course.title}</h1>
      <p style={{ color: "#64748b", fontSize: 17, lineHeight: 1.6, marginBottom: 16 }}>{course.tagline}</p>
      <p style={{ color: "#94a3b8", fontSize: 14, marginBottom: 28 }}>★ {course.rating} · {course.students.toLocaleString("en-US")} students</p>
      <EnrollButton slug={course.slug} price={course.price} />
    </div>
  );
}
