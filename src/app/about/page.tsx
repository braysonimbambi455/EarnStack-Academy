import { getCourses } from "@/lib/courses";

export const dynamic = "force-dynamic";

export default async function About() {
  const courses = await getCourses();
  const totalStudents = Math.max(5, courses.reduce((sum, c) => sum + c.students, 0));
  const categories = new Set(courses.map((c) => c.category)).size;

  return (
    <div>
      <section style={{ textAlign: "center", padding: "64px 20px 48px", background: "linear-gradient(135deg,#f5f4f2,#e9eef3)", borderBottom: "1px solid #e2e8f0" }} className="es-section-pad">
        <h1 style={{ fontSize: 44, fontWeight: 800, margin: "0 0 12px", letterSpacing: "-1px", background: "linear-gradient(90deg,#0a284e,#1d5da0)", WebkitBackgroundClip: "text", color: "transparent" }} className="es-h1">
          About EarnStack Academy
        </h1>
        <p style={{ color: "#475569", fontSize: 18, lineHeight: 1.6, maxWidth: 700, margin: "0 auto" }}>
          A free learning platform for everyone — helping you learn real-world skills, build, and earn online.
        </p>
      </section>

      <section style={{ background: "#eef1f3", padding: "48px 0" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto", padding: "0 20px", display: "flex", flexWrap: "wrap", gap: 32, alignItems: "center", flexDirection: "column" }} className="es-section-pad es-flex-col-mobile">
          <div style={{ flex: "1 1 340px", minWidth: 0 }}>
            <h2 style={{ fontSize: 32, fontWeight: 800, color: "#0f172a", margin: "0 0 16px", letterSpacing: "-0.5px" }}>Who We Are</h2>
            <p style={{ color: "#334155", fontSize: 16, lineHeight: 1.7, margin: "0 0 16px" }}>
              EarnStack Academy is a free learning platform for everyone, focused on real-world skills across web development, freelancing, marketing, and earning money online. Every course is <strong>100% free</strong>, so anyone can start learning, building, and growing their career without paying for access.
            </p>
            <p style={{ color: "#334155", fontSize: 16, lineHeight: 1.7, margin: "0 0 16px" }}>
              Our catalogue covers everything from building production SaaS apps with Next.js, to landing your first freelance client, to turning your skills into income — <strong>{courses.length} practical courses</strong> across <strong>{categories} topics</strong>, with <strong>{totalStudents.toLocaleString("en-US")}+ course enrollments</strong> so far.
            </p>
            <p style={{ color: "#334155", fontSize: 16, lineHeight: 1.7, margin: "0 0 24px" }}>
              We help everyone learn real-world skills, earn money online, and market themselves. Whether you are taking your first step into tech or ready to turn your skills into income, EarnStack gives you the practical foundation to learn, build, and earn.
            </p>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "#fff", borderRadius: 999, padding: "10px 20px", boxShadow: "0 1px 2px rgba(0,0,0,0.05)", fontSize: 14, fontWeight: 500, color: "#0f172a", lineHeight: 1.5 }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#cba96d" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flexShrink: 0 }}>
                <circle cx="12" cy="8" r="6" />
                <path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11" />
              </svg>
              <span>{courses.length} Free Courses&nbsp;&nbsp;|&nbsp;&nbsp;100% Free Forever&nbsp;&nbsp;|&nbsp;&nbsp;{totalStudents.toLocaleString("en-US")}+ Enrollments&nbsp;&nbsp;|&nbsp;&nbsp;{categories} Topics</span>
            </div>
          </div>

          <div style={{ flex: "1 1 320px", minWidth: 0, borderRadius: 24, overflow: "hidden", boxShadow: "0 20px 35px -12px rgba(15,23,42,0.15)" }}>
            <img
              src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?q=80&w=1200&auto=format&fit=crop"
              alt="Learners learning together around a laptop"
              style={{ width: "100%", height: "100%", display: "block", objectFit: "cover", aspectRatio: "3 / 2", background: "#e2e8f0" }}
            />
          </div>
        </div>
      </section>

      <section style={{ maxWidth: 1000, margin: "48px auto", padding: "0 20px" }} className="es-section-pad">
        <div style={{ background: "linear-gradient(135deg,#0a284e,#1d5da0)", color: "#fff", textAlign: "center", padding: "48px 24px", borderRadius: 32 }}>
          <h2 style={{ fontSize: 32, fontWeight: 800, margin: "0 0 16px", letterSpacing: "-0.5px" }} className="es-h2">Let&apos;s build something great together</h2>
          <p style={{ fontSize: 16, lineHeight: 1.6, opacity: 0.95, margin: "0 auto 24px", maxWidth: 640 }}>
            Whether you are starting your first course or ready to earn with your skills — we&apos;re here to help.
          </p>
          <a href="/contact" style={{ display: "inline-block", background: "#fff", color: "#153b65", fontWeight: 700, fontSize: 16, padding: "14px 28px", borderRadius: 12, textDecoration: "none", boxShadow: "0 4px 12px rgba(0,0,0,0.15)" }}>
            Contact us →
          </a>
        </div>
      </section>
    </div>
  );
}
