import { getCourses } from "@/lib/courses";
import CourseExplorer from "./CourseExplorer";

export const dynamic = "force-dynamic";

export default async function CoursesPage() {
  let courses: any[] = [];
  let dbError: string | null = null;

  try {
    const all = await getCourses();
    courses = all.map((c) => ({
      id: c.id,
      slug: c.slug,
      title: c.title,
      tagline: c.tagline,
      category: c.category,
      price: c.price,
      rating: c.rating,
      students: c.students,
      totalLessons: (c as any).modules?.reduce((a: number, m: any) => a + (m.lessons?.length || 0), 0) || 0,
      totalMinutes: (c as any).modules?.reduce((a: number, m: any) => a + (m.lessons || []).reduce((b: number, l: any) => b + (l.durationMins || 5), 0), 0) || 0,
    }));
  } catch {
    dbError = "The database is temporarily unavailable (it may be waking up). Please refresh in a few seconds.";
  }

  if (dbError) {
    return (
      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "80px 20px", textAlign: "center" }} className="es-section-pad">
        <div style={{ background: "#fef2f2", border: "1px solid #fecaca", color: "#991b1b", padding: "32px 24px", borderRadius: 16, display: "inline-block" }}>
          <p style={{ fontSize: 16, fontWeight: 600, margin: "0 0 12px" }}>Database is temporarily unavailable</p>
          <p style={{ fontSize: 14, margin: "0 0 20px" }}>{dbError}</p>
          <a href="/courses" style={{ display: "inline-block", background: "#153b65", color: "#fff", border: "none", padding: "10px 24px", borderRadius: 10, cursor: "pointer", fontWeight: 600, fontSize: 14, textDecoration: "none" }}>
            Try Again
          </a>
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 1200, margin: "0 auto", padding: "32px 20px" }} className="es-section-pad">
      <h1 style={{ fontSize: 36, fontWeight: 800, marginBottom: 8, color: "#0f172a" }}>All Courses (Free)</h1>
      <p style={{ color: "#64748b", marginBottom: 24 }}>Learn real-world skills at no cost.</p>
      <CourseExplorer courses={courses} />
    </div>
  );
}
