import { getCourses } from "@/lib/courses";
import CourseExplorer from "./CourseExplorer";

export const dynamic = "force-dynamic";

export default async function CoursesPage() {
  const all = await getCourses();
  const courses = all.map((c) => ({
    id: c.id,
    slug: c.slug,
    title: c.title,
    tagline: c.tagline,
    category: c.category,
    price: c.price,
    rating: c.rating,
    students: c.students,
  }));

  return (
    <div style={{ maxWidth: 1200, margin: "0 auto", padding: "32px 20px" }} className="es-section-pad">
      <h1 style={{ fontSize: 36, fontWeight: 800, marginBottom: 8, color: "#0f172a" }}>All Courses (Free)</h1>
      <p style={{ color: "#64748b", marginBottom: 24 }}>Learn real-world skills at no cost.</p>
      <CourseExplorer courses={courses} />
    </div>
  );
}
