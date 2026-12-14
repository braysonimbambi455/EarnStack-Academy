import { courses } from "@/data/courses";
import { notFound } from "next/navigation";

export default function CourseDetail({ params }: { params: { slug: string } }) {
  const course = courses.find((c) => c.slug === params.slug);
  if (!course) return notFound();
  return (
    <div style={{ maxWidth: 768, margin: "0 auto", padding: "48px 16px" }}>

      <h1 style={{ fontSize: 32, fontWeight: 700, marginBottom: 8 }}>{course.title}</h1>
      <p style={{ color: "#9ca3af", marginBottom: 24 }}>{course.tagline}</p>
      <a href="#" style={{ display: "inline-block", background: "#153b65", color: "#fff", fontWeight: 600, padding: "12px 24px", borderRadius: 10, textDecoration: "none", marginBottom: 24 }}>Enroll Now ${course.price}</a>
    </div>
  );
}
