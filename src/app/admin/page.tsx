"use client";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type AdminCourse = {
  id: number;
  slug: string;
  title: string;
  tagline: string;
  category: string;
  price: number;
  rating: number;
  students: number;
  enrollmentsCount: number;
};

type Learner = {
  id: number;
  name: string;
  email: string;
  username: string | null;
  fullName: string | null;
  country: string | null;
  profileImage: string | null;
  enrolledAt: string;
};

const inputStyle: React.CSSProperties = {
  width: "100%",
  boxSizing: "border-box",
  padding: "12px 14px",
  borderRadius: 12,
  border: "1px solid #e2e8f0",
  background: "#fff",
  color: "#0f172a",
  fontSize: 15,
  fontFamily: "inherit",
};

const labelStyle: React.CSSProperties = {
  display: "block",
  fontSize: 14,
  fontWeight: 600,
  color: "#334155",
  marginBottom: 8,
};

const cardStyle: React.CSSProperties = {
  background: "#fff",
  border: "1px solid #e2e8f0",
  borderRadius: 16,
  boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
};

function initials(name: string) {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase())
      .join("") || "?"
  );
}

export default function AdminPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [denied, setDenied] = useState(false);
  const [loading, setLoading] = useState(true);
  const [courses, setCourses] = useState<AdminCourse[]>([]);
  const [totals, setTotals] = useState({ courses: 0, enrollments: 0, users: 0 });

  const [title, setTitle] = useState("");
  const [tagline, setTagline] = useState("");
  const [category, setCategory] = useState("");
  const [price, setPrice] = useState("0");
  const [rating, setRating] = useState("4.8");
  const [students, setStudents] = useState("0");
  const [creating, setCreating] = useState(false);
  const [formMsg, setFormMsg] = useState("");
  const [formOk, setFormOk] = useState(false);

  const [selected, setSelected] = useState<AdminCourse | null>(null);
  const [learners, setLearners] = useState<Learner[]>([]);
  const [learnersLoading, setLearnersLoading] = useState(false);
  const [actionMsg, setActionMsg] = useState("");

  const loadCourses = useCallback(async (adminEmail: string) => {
    const r = await fetch(`/api/admin/courses?email=${encodeURIComponent(adminEmail)}`);
    const d = await r.json().catch(() => ({}));
    if (r.status === 403) {
      setDenied(true);
      setLoading(false);
      return false;
    }
    if (d.ok) {
      setCourses(d.courses);
      setTotals(d.totals);
    }
    setLoading(false);
    return !!d.ok;
  }, []);

  useEffect(() => {
    const u = localStorage.getItem("user");
    const e = localStorage.getItem("email") || "";
    if (!u || !e) { router.push("/login"); return; }
    setEmail(e);
    loadCourses(e);
  }, [router, loadCourses]);

  async function viewLearners(course: AdminCourse) {
    setSelected(course);
    setLearners([]);
    setActionMsg("");
    setLearnersLoading(true);
    try {
      const r = await fetch(`/api/admin/enrollments?email=${encodeURIComponent(email)}&courseId=${course.id}`);
      const d = await r.json().catch(() => ({}));
      if (d.ok) setLearners(d.learners);
      else setActionMsg(d.error || "Could not load learners.");
    } catch {
      setActionMsg("Could not reach the server.");
    } finally {
      setLearnersLoading(false);
    }
  }

  async function createCourse(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    setFormMsg("");
    try {
      const r = await fetch("/api/admin/courses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          title,
          tagline,
          category,
          price: Number(price) || 0,
          rating: Number(rating) || 4.8,
          students: Number(students) || 0,
        }),
      });
      const d = await r.json().catch(() => ({}));
      if (d.ok) {
        setFormOk(true);
        setFormMsg(`Course "${d.course.title}" created successfully.`);
        setTitle("");
        setTagline("");
        setCategory("");
        setPrice("0");
        setRating("4.8");
        setStudents("0");
        await loadCourses(email);
      } else {
        setFormOk(false);
        setFormMsg(d.error || "Something went wrong. Please try again.");
      }
    } catch {
      setFormOk(false);
      setFormMsg("Could not reach the server. Please try again.");
    } finally {
      setCreating(false);
    }
  }

  async function deleteCourse(course: AdminCourse) {
    if (!window.confirm(`Delete "${course.title}"? This will also remove all enrollments for this course. This cannot be undone.`)) return;
    setActionMsg("");
    try {
      const r = await fetch(`/api/admin/courses?email=${encodeURIComponent(email)}&id=${course.id}`, { method: "DELETE" });
      const d = await r.json().catch(() => ({}));
      if (d.ok) {
        setActionMsg(`Deleted "${course.title}".`);
        if (selected?.id === course.id) {
          setSelected(null);
          setLearners([]);
        }
        await loadCourses(email);
      } else {
        setActionMsg(d.error || "Could not delete this course.");
      }
    } catch {
      setActionMsg("Could not reach the server.");
    }
  }

  if (loading) {
    return (
      <div style={{ maxWidth: 800, margin: "0 auto", padding: "64px 20px", color: "#64748b", fontSize: 15 }}>
        Checking admin access…
      </div>
    );
  }

  if (denied) {
    return (
      <div style={{ maxWidth: 640, margin: "0 auto", padding: "64px 20px", textAlign: "center" }}>
        <div style={{ ...cardStyle, padding: 40 }}>
          <h1 style={{ fontSize: 26, fontWeight: 800, color: "#0f172a", margin: "0 0 12px" }}>Access Denied</h1>
          <p style={{ color: "#64748b", fontSize: 15, lineHeight: 1.65, margin: "0 0 24px" }}>
            This area is for EarnStack Academy administrators only. Your account ({email || "not signed in"}) is not listed as an admin.
          </p>
          <a href="/dashboard" style={{ display: "inline-block", background: "#153b65", color: "#fff", fontWeight: 700, fontSize: 14.5, padding: "11px 24px", borderRadius: 999, textDecoration: "none" }}>
            ← Back to Dashboard
          </a>
        </div>
      </div>
    );
  }

  const categories = [...new Set(courses.map((c) => c.category))];

  return (
    <div style={{ paddingBottom: 72 }}>
      <section style={{ background: "linear-gradient(135deg,#0a284e,#1d5da0)", color: "#fff", padding: "36px 20px 64px" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto" }}>
          <a href="/dashboard" style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "rgba(255,255,255,0.12)", border: "1px solid rgba(255,255,255,0.35)", color: "#fff", fontWeight: 700, fontSize: 13.5, padding: "8px 16px", borderRadius: 999, textDecoration: "none", marginBottom: 20 }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <line x1="19" y1="12" x2="5" y2="12" />
              <polyline points="12 19 5 12 12 5" />
            </svg>
            Back to Dashboard
          </a>
          <p style={{ fontSize: 12, fontWeight: 700, letterSpacing: 2, color: "#cba96d", margin: "0 0 6px" }}>ADMIN PANEL</p>
          <h1 style={{ fontSize: 34, fontWeight: 800, margin: "0 0 8px", letterSpacing: "-0.5px" }}>Manage Courses &amp; Learners</h1>
          <p style={{ fontSize: 15, color: "#cbd5e1", margin: 0 }}>Signed in as {email}</p>
        </div>
      </section>

      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "0 20px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: 16, marginTop: -40, position: "relative", zIndex: 1, marginBottom: 32 }}>
          {[
            { value: `${totals.courses}`, label: "Total courses" },
            { value: `${totals.enrollments}`, label: "Total enrollments" },
            { value: `${totals.users}`, label: "Registered users" },
          ].map((s) => (
            <div key={s.label} style={{ ...cardStyle, padding: "20px 16px", textAlign: "center", boxShadow: "0 12px 28px rgba(15,23,42,0.12)" }}>
              <p style={{ fontSize: 26, fontWeight: 800, color: "#153b65", margin: "0 0 4px" }}>{s.value}</p>
              <p style={{ fontSize: 13, color: "#64748b", margin: 0 }}>{s.label}</p>
            </div>
          ))}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(340px,1fr))", gap: 24, alignItems: "start", marginBottom: 28 }}>
          <section style={{ ...cardStyle, padding: 28 }}>
            <h2 style={{ fontSize: 20, fontWeight: 800, color: "#0f172a", margin: "0 0 6px" }}>Create a Course</h2>
            <p style={{ fontSize: 13.5, color: "#64748b", margin: "0 0 20px" }}>New courses appear instantly on the home, courses and dashboard pages. The URL slug is generated from the title.</p>
            <form onSubmit={createCourse} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div>
                <label htmlFor="course-title" style={labelStyle}>Course Title</label>
                <input id="course-title" required placeholder="e.g. React for Beginners" value={title} onChange={(e) => setTitle(e.target.value)} style={inputStyle} />
              </div>
              <div>
                <label htmlFor="course-tagline" style={labelStyle}>Tagline</label>
                <input id="course-tagline" required placeholder="Short one-line description" value={tagline} onChange={(e) => setTagline(e.target.value)} style={inputStyle} />
              </div>
              <div>
                <label htmlFor="course-category" style={labelStyle}>Category</label>
                <input id="course-category" required list="admin-categories" placeholder="e.g. Web Dev" value={category} onChange={(e) => setCategory(e.target.value)} style={inputStyle} />
                <datalist id="admin-categories">
                  {categories.map((c) => (
                    <option key={c} value={c} />
                  ))}
                </datalist>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
                <div>
                  <label htmlFor="course-price" style={labelStyle}>Price ($)</label>
                  <input id="course-price" type="number" min="0" step="1" value={price} onChange={(e) => setPrice(e.target.value)} style={inputStyle} />
                </div>
                <div>
                  <label htmlFor="course-rating" style={labelStyle}>Rating</label>
                  <input id="course-rating" type="number" min="0" max="5" step="0.1" value={rating} onChange={(e) => setRating(e.target.value)} style={inputStyle} />
                </div>
                <div>
                  <label htmlFor="course-students" style={labelStyle}>Display students</label>
                  <input id="course-students" type="number" min="0" step="1" value={students} onChange={(e) => setStudents(e.target.value)} style={inputStyle} />
                </div>
              </div>
              <button type="submit" disabled={creating} style={{ background: "#153b65", color: "#fff", fontWeight: 700, fontSize: 15, padding: "13px 24px", borderRadius: 999, border: "none", cursor: creating ? "wait" : "pointer", boxShadow: "0 10px 30px rgba(21,59,101,0.3)", fontFamily: "inherit", opacity: creating ? 0.7 : 1 }}>
                {creating ? "Creating..." : "Create Course"}
              </button>
            </form>
            {formMsg && (
              <p role={formOk ? "status" : "alert"} style={{ marginTop: 16, background: formOk ? "#ecfdf5" : "#fef2f2", border: `1px solid ${formOk ? "#a7f3d0" : "#fecaca"}`, color: formOk ? "#065f34" : "#b91c1c", fontWeight: 500, fontSize: 14, padding: "12px 16px", borderRadius: 12 }}>
                {formMsg}
              </p>
            )}
          </section>

          <section style={cardStyle}>
            <div style={{ padding: "24px 24px 8px" }}>
              <h2 style={{ fontSize: 20, fontWeight: 800, color: "#0f172a", margin: "0 0 4px" }}>All Courses</h2>
              <p style={{ fontSize: 13.5, color: "#64748b", margin: 0 }}>View learners enrolled in a course, or delete a course.</p>
            </div>
            <div>
              {courses.map((c) => (
                <div key={c.id} style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 12, padding: "16px 24px", borderTop: "1px solid #eef2f6", background: selected?.id === c.id ? "#f8fafc" : "#fff" }}>
                  <div style={{ minWidth: 0 }}>
                    <p style={{ fontSize: 15, fontWeight: 700, color: "#0f172a", margin: "0 0 3px" }}>{c.title}</p>
                    <p style={{ fontSize: 12.5, color: "#94a3b8", margin: 0 }}>
                      {c.category} · /{c.slug} · {c.price > 0 ? `$${c.price}` : "Free"} · {c.enrollmentsCount} enrolled
                    </p>
                  </div>
                  <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
                    <button onClick={() => viewLearners(c)} style={{ background: "#e9eef3", color: "#153b65", fontWeight: 700, fontSize: 13, padding: "8px 14px", borderRadius: 999, border: "none", cursor: "pointer", fontFamily: "inherit" }}>
                      View Learners
                    </button>
                    <button onClick={() => deleteCourse(c)} style={{ background: "#fff", color: "#b91c1c", border: "1px solid #fecaca", fontWeight: 700, fontSize: 13, padding: "8px 14px", borderRadius: 999, cursor: "pointer", fontFamily: "inherit" }}>
                      Delete
                    </button>
                  </div>
                </div>
              ))}
              {!courses.length && <p style={{ padding: "20px 24px", color: "#64748b", fontSize: 14 }}>No courses yet. Create your first course using the form.</p>}
            </div>
          </section>
        </div>

        {actionMsg && (
          <p role="status" style={{ background: "#e9eef3", border: "1px solid #dbe4ee", color: "#153b65", fontWeight: 500, fontSize: 14, padding: "12px 16px", borderRadius: 12, marginBottom: 20 }}>
            {actionMsg}
          </p>
        )}

        {selected && (
          <section style={cardStyle}>
            <div style={{ padding: "24px 24px 8px" }}>
              <h2 style={{ fontSize: 20, fontWeight: 800, color: "#0f172a", margin: "0 0 4px" }}>Learners enrolled in “{selected.title}”</h2>
              <p style={{ fontSize: 13.5, color: "#64748b", margin: 0 }}>{learnersLoading ? "Loading learners…" : `${learners.length} learner${learners.length === 1 ? "" : "s"} enrolled`}</p>
            </div>
            <div>
              {learners.map((l) => {
                const display = l.fullName || l.name;
                return (
                  <div key={l.id} style={{ display: "flex", alignItems: "center", gap: 14, padding: "14px 24px", borderTop: "1px solid #eef2f6" }}>
                    {l.profileImage ? (
                      <img src={l.profileImage} alt={display} style={{ width: 44, height: 44, borderRadius: "50%", objectFit: "cover", flexShrink: 0 }} />
                    ) : (
                      <span style={{ width: 44, height: 44, borderRadius: "50%", background: "#153b65", color: "#cba96d", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 15, flexShrink: 0 }}>
                        {initials(display)}
                      </span>
                    )}
                    <div style={{ minWidth: 0 }}>
                      <p style={{ fontSize: 15, fontWeight: 700, color: "#0f172a", margin: "0 0 2px" }}>
                        {display}
                        {l.username ? <span style={{ color: "#8a6d2f", fontWeight: 600, fontSize: 13 }}> · @{l.username}</span> : null}
                      </p>
                      <p style={{ fontSize: 13, color: "#64748b", margin: 0 }}>
                        {l.email}
                        {l.country ? ` · ${l.country}` : ""}
                        {` · Enrolled ${new Date(l.enrolledAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}`}
                      </p>
                    </div>
                  </div>
                );
              })}
              {!learnersLoading && !learners.length && (
                <p style={{ padding: "20px 24px", color: "#64748b", fontSize: 14 }}>No learners have enrolled in this course yet.</p>
              )}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
