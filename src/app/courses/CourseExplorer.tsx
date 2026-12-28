"use client";
import { useState, useEffect } from "react";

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

import { userKey } from "@/lib/userStorage";

function getProgress(slug: string): number {
  try {
    const saved = localStorage.getItem(userKey(`course-progress-${slug}`));
    if (!saved) return 0;
    const arr = JSON.parse(saved);
    return Array.isArray(arr) ? arr.length : 0;
  } catch {
    return 0;
  }
}

export default function CourseExplorer({ courses }: { courses: CourseItem[] }) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("All");
  const [progress, setProgress] = useState<Record<string, number>>({});
  const cats = ["All", ...[...new Set(courses.map((c) => c.category))]];
  const filtered = courses.filter(
    (c) => (cat === "All" || c.category === cat) && c.title.toLowerCase().includes(q.toLowerCase())
  );

  useEffect(() => {
    const p: Record<string, number> = {};
    for (const c of courses) {
      p[c.slug] = getProgress(c.slug);
    }
    setProgress(p);
  }, [courses]);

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
          {filtered.map((c) => {
const done = progress[c.slug] || 0;
const total = c.totalLessons || 0;
const totalMinutes = c.totalMinutes || 0;
const totalLessons = c.totalLessons || 0;
            const pct = total > 0 ? Math.round((done / total) * 100) : 0;
            const enrolled = done > 0;
            return (
              <a key={c.id} href={`/courses/${c.slug}`} style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 16, padding: 22, textDecoration: "none", color: "#0f172a", display: "block", boxShadow: "0 4px 12px rgba(0,0,0,0.05)" }}>
                <span style={{ display: "inline-block", background: "#e9eef3", color: "#153b65", fontWeight: 600, fontSize: 12, padding: "4px 10px", borderRadius: 999, marginBottom: 12 }}>{c.category}</span>
                <h3 style={{ fontWeight: 700, margin: "0 0 8px", fontSize: 18 }}>{c.title}</h3>
                <p style={{ color: "#64748b", fontSize: 14, lineHeight: 1.55, margin: "0 0 12px" }}>{c.tagline}</p>
                <p style={{ color: "#94a3b8", fontSize: 12.5, margin: "0 0 12px" }}>★ {c.rating} · {c.students.toLocaleString("en-US")} students · {totalLessons} lessons{totalMinutes ? ` · ~${Math.round(totalMinutes / 60)}h` : ""}</p>
                {enrolled && total > 0 && (
                  <div style={{ marginBottom: 12 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "#64748b", marginBottom: 4 }}>
                      <span>Progress</span>
                      <span style={{ fontWeight: 600, color: "#153b65" }}>{pct}%</span>
                    </div>
                    <div style={{ height: 6, background: "#e2e8f0", borderRadius: 999, overflow: "hidden" }}>
                      <div style={{ height: "100%", width: `${pct}%`, background: "linear-gradient(90deg, #153b65, #cba96d)", borderRadius: 999, transition: "width 0.3s" }} />
                    </div>
                  </div>
                )}
                <span style={{ color: "#153b65", fontWeight: 700, fontSize: 14 }}>{c.price > 0 ? `$${c.price} →` : "FREE →"}</span>
              </a>
            );
          })}
        </div>
      ) : (
        <p style={{ color: "#64748b", fontSize: 15 }}>No courses match your search.</p>
      )}
    </div>
  );
}
