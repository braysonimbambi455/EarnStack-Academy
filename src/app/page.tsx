import { courses } from "@/data/courses";

export default function Home() {
  return (
    <div>
      <section style={{ textAlign: "center", padding: "100px 20px", background: "linear-gradient(135deg,#eef2ff,#faf5ff)" }}>
        <h1 style={{ fontSize: 64, fontWeight: 900, margin: 0, background: "linear-gradient(90deg,#6366f1,#a855f7)", WebkitBackgroundClip: "text", color: "transparent", letterSpacing: "-2px" }}>Learn. Build. Earn.</h1>
        <p style={{ color: "#475569", fontSize: 20, maxWidth: 640, margin: "20px auto 36px" }}>
          Real-world skills for software developers. 100% free courses.
        </p>
        <a href="/courses" style={{ display: "inline-block", background: "#6366f1", color: "#fff", fontWeight: 600, padding: "14px 28px", borderRadius: 12, textDecoration: "none", boxShadow: "0 10px 30px rgba(99,102,241,0.3)" }}>Browse Courses</a>
      </section>
      <section style={{ maxWidth: 1200, margin: "0 auto", padding: "60px 20px" }}>
        <h2 style={{ fontSize: 32, fontWeight: 700, marginBottom: 28 }}>Featured Courses</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(320px,1fr))", gap: 24 }}>
          {courses.slice(0, 3).map((c) => (
            <a key={c.id} href={`/courses/${c.slug}`} style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 16, padding: 24, textDecoration: "none", color: "#0f172a", display: "block", boxShadow: "0 4px 12px rgba(0,0,0,0.05)" }}>
              <h3 style={{ fontWeight: 600, marginBottom: 6, fontSize: 18 }}>{c.title}</h3>
              <p style={{ color: "#64748b", fontSize: 14, marginBottom: 12 }}>{c.tagline}</p>
              <span style={{ color: "#6366f1", fontWeight: 600, fontSize: 14 }}>FREE →</span>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
