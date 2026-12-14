"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { courses } from "@/data/courses";
export default function Dashboard() {
  const router = useRouter();
  const [user, setUser] = useState<string | null>(null);
  const [enrolled, setEnrolled] = useState<string[]>([]);
  useEffect(() => {
    const u = localStorage.getItem("user");
    if (!u) { router.push("/login"); return; }
    setUser(u);
    setEnrolled(JSON.parse(localStorage.getItem("enrolled") || "[]"));
  }, [router]);
  function logout() { localStorage.removeItem("user"); localStorage.removeItem("email"); router.push("/"); }
  function enroll(slug: string) {
    const next = [...enrolled, slug];
    setEnrolled(next);
    localStorage.setItem("enrolled", JSON.stringify(next));
  }
  if (!user) return null;
  const enrolledCourses = courses.filter((c) => enrolled.includes(c.slug));
  const available = courses.filter((c) => !enrolled.includes(c.slug));
  const card = (c: any, enrolledFlag: boolean) => (
    <div key={c.id} style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 12, padding: 16, boxShadow: "0 4px 12px rgba(0,0,0,0.05)" }}>
      <h3 style={{ fontWeight: 600, marginBottom: 4, color: "#0f172a" }}>{c.title}</h3>
      <p style={{ color: "#64748b", fontSize: 13, marginBottom: 8 }}>{c.tagline}</p>
      {enrolledFlag ? <span style={{ color: "#153b65", fontSize: 13, fontWeight: 600 }}>Enrolled</span> : <button onClick={() => enroll(c.slug)} style={{ background: "#153b65", color: "#fff", fontWeight: 600, padding: "6px 12px", borderRadius: 8, border: "none", cursor: "pointer" }}>Enroll (Free)</button>}
    </div>
  );
  return (
    <div style={{ maxWidth: 1152, margin: "0 auto", padding: "32px 16px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <h1 style={{ fontSize: 28, fontWeight: 700, color: "#0f172a" }}>Welcome, {user}</h1>
        <div style={{ display: "flex", gap: 12 }}>
          <a href="/profile" style={{ color: "#153b65", textDecoration: "none", fontWeight: 500 }}>Edit Profile</a>
          <button onClick={logout} style={{ background: "#ef4444", color: "#fff", fontWeight: 600, padding: "6px 12px", borderRadius: 8, border: "none", cursor: "pointer" }}>Logout</button>
        </div>
      </div>
      <h2 style={{ fontSize: 20, fontWeight: 600, marginBottom: 12, color: "#0f172a" }}>My Courses</h2>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))", gap: 16, marginBottom: 32 }}>
        {enrolledCourses.length ? enrolledCourses.map((c) => card(c, true)) : <p style={{ color: "#64748b" }}>No courses yet.</p>}
      </div>
      <h2 style={{ fontSize: 20, fontWeight: 600, marginBottom: 12, color: "#0f172a" }}>Available Courses</h2>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))", gap: 16 }}>
        {available.map((c) => card(c, false))}
      </div>
    </div>
  );
}
