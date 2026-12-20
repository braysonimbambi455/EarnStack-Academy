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
};

export default function CourseExplorer({ courses }: { courses: CourseItem[] }) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("All");
  const cats = ["All", ...[...new Set(courses.map((c) => c.category))]];
  const filtered = courses.filter(
    (c) => (cat === "All" || c.category === cat) && c.title.toLowerCase().includes(q.toLowerCase())
  );

  return (
    <div>
      <div style={{ display: "flex", gap: 12, marginBottom: 28, flexWrap: "wrap" }}>
        <input placeholder="Search courses..." value={q} onChange={(e) => setQ(e.target.value)} style={{ padding: 12, borderRadius: 10, border: "1px solid #e2e8f0", background: "#fff", color: "#0f172a", flex: 1, minWidth: 160, boxShadow: "0 2px 6px rgba(0,0,0,0.04)", fontFamily: "inherit" }} className="es-input" />
        <select value={cat} onChange={(e) => setCat(e.target.value)} style={{ padding: 12, borderRadius: 10, border: "1px solid #e2e8f0", background: "#fff", color: "#0f172a", fontFamily: "inherit" }}>
          {cats.map((c) => <option key={c}>{c}</option>)}
        </select>
      </div>
      {filtered.length ? (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(260px,1fr))", gap: 16 }} className="es-grid-2">
          {filtered.map((c) => (
            <a key={c.id} href={`/courses/${c.slug}`} style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 16, padding: 22, textDecoration: "none", color: "#0f172a", display: "block", boxShadow: "0 4px 12px rgba(0,0,0,0.05)" }}>
              <span style={{ display: "inline-block", background: "#e9eef3", color: "#153b65", fontWeight: 600, fontSize: 12, padding: "4px 10px", borderRadius: 999, marginBottom: 12 }}>{c.category}</span>
              <h3 style={{ fontWeight: 700, margin: "0 0 8px", fontSize: 18 }}>{c.title}</h3>
              <p style={{ color: "#64748b", fontSize: 14, lineHeight: 1.55, margin: "0 0 12px" }}>{c.tagline}</p>
              <p style={{ color: "#94a3b8", fontSize: 12.5, margin: "0 0 12px" }}>★ {c.rating} · {c.students.toLocaleString("en-US")} students</p>
              <span style={{ color: "#153b65", fontWeight: 700, fontSize: 14 }}>{c.price > 0 ? `$${c.price} →` : "FREE →"}</span>
            </a>
          ))}
        </div>
      ) : (
        <p style={{ color: "#64748b", fontSize: 15 }}>No courses match your search.</p>
      )}
    </div>
  );
}
