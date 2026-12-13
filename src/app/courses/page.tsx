"use client";
import { useState } from "react";
import { courses } from "@/data/courses";
export default function CoursesPage() {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("All");
  const cats = ["All", "Web Dev", "Backend", "DevOps", "Freelancing", "Marketing", "Money"];
  const filtered = courses.filter((c) => (cat === "All" || c.category === cat) && c.title.toLowerCase().includes(q.toLowerCase()));
  return (
    <div style={{ maxWidth: 1200, margin: "0 auto", padding: "40px 20px" }}>
      <h1 style={{ fontSize: 36, fontWeight: 800, marginBottom: 8, color: "#0f172a" }}>All Courses (Free)</h1>
      <p style={{ color: "#64748b", marginBottom: 24 }}>Learn real-world skills at no cost.</p>
      <div style={{ display: "flex", gap: 12, marginBottom: 28, flexWrap: "wrap" }}>
        <input placeholder="Search courses..." value={q} onChange={(e) => setQ(e.target.value)} style={{ padding: 12, borderRadius: 10, border: "1px solid #e2e8f0", background: "#fff", color: "#0f172a", flex: 1, minWidth: 220, boxShadow: "0 2px 6px rgba(0,0,0,0.04)" }} />
        <select value={cat} onChange={(e) => setCat(e.target.value)} style={{ padding: 12, borderRadius: 10, border: "1px solid #e2e8f0", background: "#fff", color: "#0f172a" }}>
          {cats.map((c) => <option key={c}>{c}</option>)}
        </select>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(300px,1fr))", gap: 20 }}>
        {filtered.map((c) => (
          <a key={c.id} href={`/courses/${c.slug}`} style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 16, padding: 22, textDecoration: "none", color: "#0f172a", display: "block", boxShadow: "0 4px 12px rgba(0,0,0,0.05)" }}>
            <h3 style={{ fontWeight: 600, marginBottom: 6, fontSize: 18 }}>{c.title}</h3>
            <p style={{ color: "#64748b", fontSize: 14, marginBottom: 12 }}>{c.tagline}</p>
            <span style={{ color: "#6366f1", fontWeight: 600, fontSize: 14 }}>FREE →</span>
          </a>
        ))}
      </div>
    </div>
  );
}
