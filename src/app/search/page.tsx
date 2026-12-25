import { getCourses } from "@/lib/courses";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function SearchPage({ searchParams }: { searchParams: { q?: string } }) {
  const q = (searchParams?.q || "").trim();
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
    }));
  } catch {
    dbError = "The database is temporarily unavailable (it may be waking up). Please refresh in a few seconds.";
  }

  const query = q.toLowerCase();
  const results = query
    ? courses.filter((c) =>
        [c.title, c.tagline, c.category].some((v) => (v || "").toLowerCase().includes(query))
      )
    : courses;

  if (dbError) {
    return (
      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "80px 20px", textAlign: "center" }} className="es-section-pad">
        <div style={{ background: "#fef2f2", border: "1px solid #fecaca", color: "#991b1b", padding: "32px 24px", borderRadius: 16, display: "inline-block" }}>
          <p style={{ fontSize: 16, fontWeight: 600, margin: "0 0 12px" }}>Database is temporarily unavailable</p>
          <p style={{ fontSize: 14, margin: "0 0 20px" }}>{dbError}</p>
          <a href="/search" style={{ display: "inline-block", background: "#153b65", color: "#fff", border: "none", padding: "10px 24px", borderRadius: 10, cursor: "pointer", fontWeight: 600, fontSize: 14, textDecoration: "none" }}>Try Again</a>
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 1200, margin: "0 auto", padding: "32px 20px" }} className="es-section-pad">
      <h1 style={{ fontSize: 32, fontWeight: 800, marginBottom: 8, color: "#0f172a" }}>
        {q ? `Search results for "${q}"` : "All Courses"}
      </h1>
      <p style={{ color: "#64748b", marginBottom: 24 }}>
        {results.length} course{results.length === 1 ? "" : "s"} found.
      </p>

      <form action="/search" method="get" style={{ display: "flex", gap: 8, marginBottom: 32, maxWidth: 500 }}>
        <input
          name="q"
          defaultValue={q}
          placeholder="Search courses..."
          style={{ flex: 1, padding: "12px 14px", borderRadius: 12, border: "1px solid #e2e8f0", fontSize: 15, fontFamily: "inherit" }}
        />
        <button type="submit" style={{ background: "#153b65", color: "#fff", fontWeight: 700, fontSize: 14, padding: "12px 24px", borderRadius: 12, border: "none", cursor: "pointer" }} className="es-btn">
          Search
        </button>
      </form>

      {results.length === 0 ? (
        <div style={{ textAlign: "center", padding: 48, color: "#64748b" }}>
          <p style={{ fontSize: 16, fontWeight: 600, margin: "0 0 8px" }}>No courses found</p>
          <p style={{ fontSize: 14, margin: 0 }}>Try a different search term.</p>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 20 }}>
          {results.map((c) => (
            <Link key={c.id} href={`/courses/${c.slug}`} style={{ textDecoration: "none", color: "inherit" }}>
              <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 16, padding: 20, boxShadow: "0 4px 12px rgba(0,0,0,0.05)", height: "100%" }}>
                <span style={{ display: "inline-block", background: "#e9eef3", color: "#153b65", fontWeight: 600, fontSize: 12, padding: "4px 10px", borderRadius: 999, marginBottom: 10 }}>{c.category}</span>
                <h3 style={{ fontSize: 18, fontWeight: 700, color: "#0f172a", margin: "0 0 6px" }}>{c.title}</h3>
                <p style={{ fontSize: 13.5, color: "#64748b", margin: "0 0 12px", lineHeight: 1.5 }}>{c.tagline}</p>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 13, color: "#94a3b8" }}>
                  <span>★ {c.rating}</span>
                  <span>{c.students.toLocaleString()} students</span>
                  <span style={{ fontWeight: 700, color: "#153b65" }}>{c.price > 0 ? `$${c.price}` : "Free"}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
