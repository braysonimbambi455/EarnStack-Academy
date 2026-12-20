import { getCourses } from "@/lib/courses";

export const dynamic = "force-dynamic";

function FeatureIcon({ children }: { children: React.ReactNode }) {
  return (
    <span
      style={{
        width: 52,
        height: 52,
        borderRadius: "50%",
        background: "#e9eef3",
        color: "#153b65",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        marginBottom: 16,
      }}
    >
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {children}
      </svg>
    </span>
  );
}

const faqs = [
  {
    q: "What exactly is EarnStack Academy?",
    a: "EarnStack Academy is a free learning platform for developers. We publish practical courses on web development, freelancing, marketing yourself, and earning money online with your skills.",
  },
  {
    q: "Is EarnStack really free?",
    a: "Yes. Every course on EarnStack Academy is 100% free. There is no cost to browse courses, create an account, or enroll.",
  },
  {
    q: "What skills will I learn?",
    a: "In-demand, real-world skills: building production apps with tools like Next.js, freelancing and landing clients, marketing yourself as a developer, and turning your skills into income online.",
  },
  {
    q: "How do I get started?",
    a: "Browse the course catalogue, create a free account, and enroll in a course from your dashboard. You can start with any course that matches your goals.",
  },
  {
    q: "How long does it take to complete a course?",
    a: "Courses are self-paced and available online, so you can learn at your own pace alongside work or study. Revisit lessons anytime from your dashboard.",
  },
];

export default async function Home() {
  const courses = await getCourses();
  const categories = [...new Set(courses.map((c) => c.category))];

  const stats = [
    { value: "5+", label: "Course enrollments" },
    { value: `${courses.length}+`, label: "Free courses" },
    { value: `${categories.length}`, label: "Topics" },
    { value: "100%", label: "Free forever" },
  ];

  const features = [
    {
      title: "Free Education",
      text: "Learn from our full course catalogue and save money on your education. Every course is free, forever.",
      icon: (
        <>
          <line x1="12" y1="2" x2="12" y2="22" />
          <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
        </>
      ),
    },
    {
      title: "Practical, Real-World Skills",
      text: "Build production-ready skills employers and clients actually pay for — from full-stack apps to freelancing.",
      icon: (
        <>
          <polyline points="16 18 22 12 16 6" />
          <polyline points="8 6 2 12 8 18" />
        </>
      ),
    },
    {
      title: "Learn to Earn",
      text: "Go beyond coding with courses on freelancing, marketing yourself, and earning money online with your skills.",
      icon: (
        <>
          <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
          <polyline points="16 7 22 7 22 13" />
        </>
      ),
    },
    {
      title: "Your Courses in One Dashboard",
      text: "Create a free account, enroll in courses, and keep all of your learning organized in your personal dashboard.",
      icon: (
        <>
          <rect x="3" y="3" width="7" height="9" rx="1" />
          <rect x="14" y="3" width="7" height="5" rx="1" />
          <rect x="14" y="12" width="7" height="9" rx="1" />
          <rect x="3" y="16" width="7" height="5" rx="1" />
        </>
      ),
    },
  ];

  return (
    <div>
      <section style={{ textAlign: "center", padding: "80px 20px 0", background: "linear-gradient(135deg,#e9eef3,#f5f4f2)" }} className="es-section-pad">
        <div style={{ maxWidth: 860, margin: "0 auto" }}>
          <h1 style={{ fontSize: "clamp(40px,7vw,64px)", fontWeight: 900, margin: 0, color: "#0a284e", letterSpacing: "-2px", lineHeight: 1.1 }} className="es-h1">
            Build Your Skills for Free.
          </h1>
          <p style={{ color: "#475569", fontSize: 20, lineHeight: 1.6, maxWidth: 680, margin: "20px auto 32px" }}>
            Advance your career by learning in-demand skills in Web Development, Freelancing, Marketing, and Earning Online. Real-world skills for software developers — 100% free courses.
          </p>
          <a href="/courses" style={{ display: "inline-block", background: "#cba96d", color: "#0a284e", fontWeight: 700, fontSize: 17, padding: "16px 36px", borderRadius: 12, textDecoration: "none", boxShadow: "0 10px 30px rgba(203,169,109,0.35)" }}>
            Start Learning Now (it&apos;s free)
          </a>
        </div>

        <div style={{ maxWidth: 1000, margin: "48px auto 0" }}>
          <img
            src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?q=80&w=1600&auto=format&fit=crop"
            alt="Developers collaborating around laptops while learning to code"
            style={{ width: "100%", display: "block", borderRadius: "16px 16px 0 0", aspectRatio: "2 / 1", objectFit: "cover", background: "#e2e8f0" }}
          />
        </div>
      </section>

      <section style={{ borderBottom: "1px solid #e2e8f0", background: "#fff" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto", padding: "40px 20px", textAlign: "center" }} className="es-section-pad">
          <p style={{ color: "#475569", fontSize: 16, margin: "0 0 24px" }}>
            Learners are building skills in <strong style={{ color: "#0f172a" }}>{categories.join(" · ")}</strong>
          </p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(160px,1fr))", gap: 24 }} className="es-grid-4">
            {stats.map((s) => (
              <div key={s.label}>
                <p style={{ fontSize: 30, fontWeight: 800, color: "#153b65", margin: "0 0 4px" }}>{s.value}</p>
                <p style={{ fontSize: 14, color: "#64748b", margin: 0 }}>{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section style={{ maxWidth: 1100, margin: "0 auto", padding: "64px 20px" }} className="es-section-pad">
        <h2 style={{ fontSize: 32, fontWeight: 800, color: "#0f172a", margin: "0 0 32px", letterSpacing: "-0.5px" }} className="es-h2">Why learn with EarnStack Academy:</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(260px,1fr))", gap: 24 }} className="es-grid-2">
          {features.map((f) => (
            <div key={f.title} style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 16, padding: 28, boxShadow: "0 4px 12px rgba(0,0,0,0.05)" }}>
              <FeatureIcon>{f.icon}</FeatureIcon>
              <h3 style={{ fontSize: 19, fontWeight: 700, color: "#0f172a", margin: "0 0 10px" }}>{f.title}</h3>
              <p style={{ fontSize: 15, lineHeight: 1.65, color: "#475569", margin: 0 }}>{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section style={{ maxWidth: 1200, margin: "0 auto", padding: "0 20px 64px" }} className="es-section-pad">
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 12, marginBottom: 28 }}>
          <h2 style={{ fontSize: 32, fontWeight: 800, color: "#0f172a", margin: 0, letterSpacing: "-0.5px" }} className="es-h2">Featured Courses</h2>
          <a href="/courses" style={{ color: "#153b65", fontWeight: 600, fontSize: 15, textDecoration: "none" }}>See all courses →</a>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(320px,1fr))", gap: 24 }} className="es-grid-2">
          {courses.slice(0, 3).map((c) => (
            <a key={c.id} href={`/courses/${c.slug}`} style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 16, padding: 24, textDecoration: "none", color: "#0f172a", display: "block", boxShadow: "0 4px 12px rgba(0,0,0,0.05)" }}>
              <span style={{ display: "inline-block", background: "#e9eef3", color: "#153b65", fontWeight: 600, fontSize: 12, padding: "4px 10px", borderRadius: 999, marginBottom: 14 }}>{c.category}</span>
              <h3 style={{ fontWeight: 700, margin: "0 0 8px", fontSize: 19 }}>{c.title}</h3>
              <p style={{ color: "#64748b", fontSize: 14, lineHeight: 1.6, margin: "0 0 16px" }}>{c.tagline}</p>
              <p style={{ color: "#94a3b8", fontSize: 13, margin: "0 0 14px" }}>★ {c.rating} · {c.students.toLocaleString("en-US")} students</p>
              <span style={{ color: "#153b65", fontWeight: 700, fontSize: 14 }}>FREE →</span>
            </a>
          ))}
        </div>
      </section>

      <section style={{ maxWidth: 860, margin: "0 auto", padding: "0 20px 64px" }} className="es-section-pad">
        <h2 style={{ fontSize: 32, fontWeight: 800, color: "#0f172a", margin: "0 0 28px", letterSpacing: "-0.5px" }} className="es-h2">Frequently asked questions:</h2>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {faqs.map((f) => (
            <details key={f.q} style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 12, padding: "4px 20px" }}>
              <summary style={{ fontWeight: 600, fontSize: 16, color: "#0f172a", cursor: "pointer", padding: "14px 0" }}>{f.q}</summary>
              <p style={{ fontSize: 15, lineHeight: 1.65, color: "#475569", margin: "0 0 16px" }}>{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section style={{ maxWidth: 1000, margin: "0 auto", padding: "0 20px 80px" }} className="es-section-pad">
        <div style={{ background: "linear-gradient(135deg,#0a284e,#1d5da0)", color: "#fff", textAlign: "center", padding: "56px 24px", borderRadius: 32 }}>
          <h2 style={{ fontSize: 36, fontWeight: 800, margin: "0 0 16px", letterSpacing: "-0.5px" }} className="es-h1">Happy learning!</h2>
          <p style={{ fontSize: 17, lineHeight: 1.6, opacity: 0.95, margin: "0 auto 28px", maxWidth: 600 }}>
            Learn real-world skills, build, and earn — with courses that are 100% free.
          </p>
          <a href="/courses" style={{ display: "inline-block", background: "#cba96d", color: "#0a284e", fontWeight: 700, fontSize: 17, padding: "16px 36px", borderRadius: 12, textDecoration: "none", boxShadow: "0 10px 30px rgba(203,169,109,0.35)" }}>
            Get Started (it&apos;s free)
          </a>
        </div>
      </section>
    </div>
  );
}
