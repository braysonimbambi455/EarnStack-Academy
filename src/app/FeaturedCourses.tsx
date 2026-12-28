"use client";
import { useState } from "react";

export type CourseItem = {
  id: number;
  slug: string;
  title: string;
  tagline: string;
  category: string;
  price: number;
  rating: number;
  students: number;
  totalLessons?: number;
  totalMinutes?: number;
};

export default function FeaturedCourses({ courses }: { courses: CourseItem[] }) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("All");
  const cats = ["All", ...[...new Set(courses.map((c) => c.category))]];
  const filtered = courses.filter(
    (c) => (cat === "All" || c.category === cat) && c.title.toLowerCase().includes(q.toLowerCase())
  );

  return (
    <div style={{ marginBottom: 64 }}>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 12, marginBottom: 28 }}>
        <h2 style={{ fontSize: 32, fontWeight: 800, color: "#0f172a", margin: 0, letterSpacing: "-0.5px" }} className="es-h2">Featured Courses</h2>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <input placeholder="Search..." value={q} onChange={(e) => setQ(e.target.value)} style={{ padding: "10px 14px", borderRadius: 10, border: "1px solid #e2e8f0", background: "#fff", color: "#0f172a", minWidth: 170, fontFamily: "inherit" }} className="es-input" />
          <select value={cat} onChange={(e) => setCat(e.target.value)} style={{ padding: "10px 14px", borderRadius: 10, border: "1px solid #e2e8f0", background: "#fff", color: "#0f172a", fontFamily: "inherit" }}>
            {cats.map((c) => <option key={c}>{c}</option>)}
          </select>
          <a href="/courses" style={{ color: "#153b65", fontWeight: 600, fontSize: 15, textDecoration: "none", whiteSpace: "nowrap" }}>See all courses →</a>
        </div>
      </div>
      {filtered.length ? (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(320px,1fr))", gap: 24 }} className="es-grid-2">
          {filtered.map((c) => (
            <a key={c.id} href={`/courses/${c.slug}`} style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 16, padding: 24, textDecoration: "none", color: "#0f172a", display: "block", boxShadow: "0 4px 12px rgba(0,0,0,0.05)" }}>
              <span style={{ display: "inline-block", background: "#e9eef3", color: "#153b65", fontWeight: 600, fontSize: 12, padding: "4px 10px", borderRadius: 999, marginBottom: 14 }}>{c.category}</span>
              <h3 style={{ fontWeight: 700, margin: "0 0 8px", fontSize: 19 }}>{c.title}</h3>
              <p style={{ color: "#64748b", fontSize: 14, lineHeight: 1.6, margin: "0 0 16px" }}>{c.tagline}</p>
              <p style={{ color: "#94a3b8", fontSize: 13, margin: "0 0 14px" }}>★ {c.rating} · {c.students.toLocaleString("en-US")} students · {c.totalLessons || 0} lessons{c.totalMinutes ? ` · ~${Math.round(c.totalMinutes / 60)}h` : ""}</p>
              <span style={{ color: "#153b65", fontWeight: 700, fontSize: 14 }}>FREE →</span>
            </a>
          ))}
        </div>
      ) : (
        <p style={{ color: "#64748b", fontSize: 15 }}>No courses match your search.</p>
      )}
    </div>
  );
}
