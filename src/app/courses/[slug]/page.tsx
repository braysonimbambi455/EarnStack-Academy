"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { notFound } from "next/navigation";
import { useDb } from "@/components/db-provider";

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

const hintStyle: React.CSSProperties = {
  fontSize: 12.5,
  color: "#94a3b8",
  margin: "6px 0 0",
};

function lessonIcon(contentType: string) {
  if (contentType === "video") {
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#153b65" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <polygon points="5 3 19 12 5 21 5 3" />
        <line x1="5" y1="3" x2="19" y2="12" />
        <line x1="5" y1="21" x2="19" y2="12" />
      </svg>
    );
  }
  if (contentType === "document") {
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#153b65" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
      </svg>
    );
  }
  if (contentType === "text") {
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#153b65" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <line x1="17" y1="10" x2="3" y2="10" />
        <line x1="21" y1="6" x2="3" y2="6" />
        <line x1="21" y1="14" x2="3" y2="14" />
        <line x1="17" y1="18" x2="3" y2="18" />
      </svg>
    );
  }
  if (contentType === "assignment") {
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#153b65" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
        <line x1="16" y1="13" x2="8" y2="13" />
        <line x1="16" y1="17" x2="8" y2="17" />
      </svg>
    );
  }
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#153b65" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      <polygon points="12 6 12 12 16 14" />
    </svg>
  );
}

export default function CourseDetail({ params }: { params: { slug: string } }) {
  const router = useRouter();
  const { setDbHealth } = useDb();
  const [course, setCourse] = useState<any>(null);
  const [enrolled, setEnrolled] = useState(false);
  const [loading, setLoading] = useState(true);
  const [enrollMsg, setEnrollMsg] = useState("");
  const [enrolling, setEnrolling] = useState(false);
  const [unenrolling, setUnenrolling] = useState(false);

  useEffect(() => {
    const email = localStorage.getItem("email") || "";
    if (!email) {
      setLoading(false);
      return;
    }
    fetch(`/api/courses/${params.slug}?email=${encodeURIComponent(email)}`)
      .then((r) => r.json().catch(() => ({})))
      .then((d) => {
        if (d.ok) {
          setCourse(d.course);
          setEnrolled(!!d.enrolled);
        } else {
          setEnrolled(false);
        }
      })
      .catch(() => {
        setDbHealth({ status: "down", message: "Unable to reach the database. Please try again." });
      })
      .finally(() => setLoading(false));
  }, [params.slug]);

  async function enroll() {
    const email = localStorage.getItem("email") || "";
    if (!email) {
      router.push("/login");
      return;
    }
    setEnrolling(true);
    setEnrollMsg("");
    try {
      const r = await fetch("/api/enrollments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, slug: params.slug }),
      });
      const d = await r.json().catch(() => ({}));
      if (d.ok) {
        setEnrolled(true);
        if (course) {
          setCourse({
            ...course,
            modules: course.modules.map((m: any) => ({
              ...m,
              lessons: m.lessons.map((l: any) => ({ ...l, contentUrl: l.contentUrl })),
            })),
          });
        }
        const current: string[] = JSON.parse(localStorage.getItem("enrolled") || "[]");
        if (!current.includes(params.slug)) localStorage.setItem("enrolled", JSON.stringify([...current, params.slug]));
      } else {
        setEnrollMsg(d.error || "Something went wrong. Please try again.");
      }
    } catch {
      setDbHealth({ status: "down", message: "Unable to reach the database. Please try again." });
      setEnrollMsg("Could not reach the server. Please try again.");
    } finally {
      setEnrolling(false);
    }
  }

  async function unenroll() {
    if (!window.confirm(`Unenroll from "${course.title}"? You will lose access to its lessons.`)) return;
    const email = localStorage.getItem("email") || "";
    setUnenrolling(true);
    setEnrollMsg("");
    try {
      const r = await fetch(`/api/enrollments?email=${encodeURIComponent(email)}&slug=${encodeURIComponent(params.slug)}`, {
        method: "DELETE",
      });
      const d = await r.json().catch(() => ({}));
      if (d.ok) {
        setEnrolled(false);
        if (course) {
          setCourse({
            ...course,
            students: Math.max(0, course.students - 1),
          });
        }
        const current: string[] = JSON.parse(localStorage.getItem("enrolled") || "[]");
        localStorage.setItem("enrolled", JSON.stringify(current.filter((s) => s !== params.slug)));
      } else {
        setEnrollMsg(d.error || "Something went wrong. Please try again.");
      }
    } catch {
      setDbHealth({ status: "down", message: "Unable to reach the database. Please try again." });
      setEnrollMsg("Could not reach the server. Please try again.");
    } finally {
      setUnenrolling(false);
    }
  }

  if (loading) {
    return (
      <div style={{ maxWidth: 800, margin: "0 auto", padding: "64px 20px", color: "#64748b", fontSize: 15, textAlign: "center" }}>
        Loading course…
      </div>
    );
  }

  if (!course) {
    return notFound();
  }

  return (
    <div style={{ maxWidth: 900, margin: "0 auto", padding: "32px 20px 80px" }}>
      {course.coverImage && (
        <img src={course.coverImage} alt={course.title} style={{ width: "100%", maxHeight: 300, objectFit: "cover", borderRadius: 16, marginBottom: 20, background: "#e2e8f0" }} />
      )}
      <span style={{ display: "inline-block", background: "#e9eef3", color: "#153b65", fontWeight: 600, fontSize: 12.5, padding: "5px 12px", borderRadius: 999, marginBottom: 12 }}>
        {course.category}
      </span>
      <h1 style={{ fontSize: "clamp(24px,8vw,36px)", fontWeight: 800, color: "#0f172a", margin: "0 0 10px", letterSpacing: "-0.5px" }} className="es-h1">{course.title}</h1>
      <p style={{ color: "#64748b", fontSize: 17, lineHeight: 1.6, marginBottom: 16 }}>{course.tagline}</p>
      <p style={{ color: "#94a3b8", fontSize: 14, marginBottom: 24 }}>★ {course.rating} · {course.students.toLocaleString("en-US")} students · {course.level || "Beginner"}</p>

      {course.description && (
        <div style={{ marginBottom: 24 }}>
          <p style={{ fontSize: 14, fontWeight: 700, color: "#0f172a", margin: "0 0 6px" }}>About this course</p>
          <p style={{ color: "#475569", fontSize: 15, lineHeight: 1.7, margin: 0 }}>{course.description}</p>
        </div>
      )}

      {course.whatYouLearn && (
        <div style={{ marginBottom: 24 }}>
          <p style={{ fontSize: 14, fontWeight: 700, color: "#0f172a", margin: "0 0 6px" }}>What you'll learn</p>
          <p style={{ color: "#475569", fontSize: 15, lineHeight: 1.7, margin: 0 }}>{course.whatYouLearn}</p>
        </div>
      )}

      {course.requirements && (
        <div style={{ marginBottom: 24 }}>
          <p style={{ fontSize: 14, fontWeight: 700, color: "#0f172a", margin: "0 0 6px" }}>Requirements</p>
          <p style={{ color: "#475569", fontSize: 15, lineHeight: 1.7, margin: 0 }}>{course.requirements}</p>
        </div>
      )}

      {enrolled && (
        <div style={{ marginBottom: 30, padding: 20, background: "#fff", border: "1px solid #e2e8f0", borderRadius: 16, textAlign: "center" }} className="es-card-pad">
          <p style={{ color: "#64748b", fontSize: 15, margin: "0 0 16px" }}>You are enrolled in this course.</p>
          <button
            onClick={unenroll}
            disabled={unenrolling}
            style={{ display: "inline-block", background: "transparent", color: "#b91c1c", border: "1px solid #fecaca", fontWeight: 600, fontSize: 15, padding: "12px 28px", borderRadius: 10, cursor: unenrolling ? "wait" : "pointer", fontFamily: "inherit", opacity: unenrolling ? 0.7 : 1 }} className="es-btn"
          >
            {unenrolling ? "Unenrolling..." : "Unenroll from Course"}
          </button>
        </div>
      )}

      {!enrolled && (
        <div style={{ marginBottom: 30, padding: 20, background: "#fff", border: "1px solid #e2e8f0", borderRadius: 16, textAlign: "center" }} className="es-card-pad">
          <p style={{ color: "#64748b", fontSize: 15, margin: "0 0 16px" }}>Enroll to access all lessons and course content.</p>
          <button
            onClick={enroll}
            disabled={enrolling}
            style={{ display: "inline-block", background: "#153b65", color: "#fff", fontWeight: 600, fontSize: 15, padding: "12px 28px", borderRadius: 10, border: "none", cursor: enrolling ? "wait" : "pointer", fontFamily: "inherit", opacity: enrolling ? 0.7 : 1 }} className="es-btn"
          >
            {enrolling ? "Enrolling..." : `Enroll Now ${course.price > 0 ? `$${course.price}` : "(Free)"}`}
          </button>
          {enrollMsg && <p role="alert" style={{ color: "#b91c1c", fontSize: 14, fontWeight: 500, marginTop: 12 }}>{enrollMsg}</p>}
        </div>
      )}

      <div style={{ ...{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 16, padding: 24, boxShadow: "0 4px 12px rgba(0,0,0,0.05)" } }}>
        <h2 style={{ fontSize: 22, fontWeight: 800, color: "#0f172a", margin: "0 0 16px" }}>{enrolled ? "Course Content" : "Course Outline"}</h2>
        <p style={{ color: "#64748b", fontSize: 14, margin: "0 0 20px" }}>
          {enrolled
            ? "All lessons are unlocked. Click a lesson to open its content."
            : "Enroll to unlock lesson content and start learning."}
        </p>

        {course.modules.map((module: any) => (
          <div key={module.id} style={{ marginBottom: 24 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10, paddingBottom: 8, borderBottom: "2px solid #f1f5f9" }}>
              <span style={{ fontSize: 13, fontWeight: 800, color: "#153b65" }}>Module {module.order}</span>
              <span style={{ fontSize: 12.5, color: "#64748b", fontWeight: 600 }}>{module.lessons.length} lesson{module.lessons.length === 1 ? "" : "s"}</span>
            </div>
            <h3 style={{ fontSize: 18, fontWeight: 700, color: "#0f172a", margin: "0 0 12px" }} className="es-h2">{module.title}</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {module.lessons.map((lesson: any) => (
                <div key={lesson.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 16px", background: "#f8fafc", borderRadius: 12, border: enrolled ? "none" : "1px dashed #cbd5e1" }} className="es-lesson-row">
                  <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
                    {lessonIcon(lesson.contentType)}
                    <span style={{ fontSize: 12.5, color: "#94a3b8", fontWeight: 600, minWidth: 20, textAlign: "center" }}>{lesson.order}</span>
                  </div>
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <p style={{ fontWeight: 600, color: "#0f172a", margin: "0 0 2px", fontSize: 14 }}>{lesson.title}</p>
                    <p style={{ fontSize: 12.5, color: "#64748b", margin: 0, display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                      <span>{lesson.contentType}</span>
                      <span>·</span>
                      <span>{lesson.durationMins ?? 5} min</span>
                      {lesson.contentUrl && (
                        <>
                          <span>·</span>
                          <a href={lesson.contentUrl} target="_blank" rel="noopener noreferrer" style={{ color: "#153b65", fontWeight: 600, textDecoration: "underline" }}>Open content</a>
                        </>
                      )}
                    </p>
                    {enrolled && lesson.content && (
                      <div style={{ marginTop: 10, padding: "12px 14px", background: "#fff", border: "1px solid #e2e8f0", borderRadius: 8, fontSize: 14, lineHeight: 1.65, color: "#475569", whiteSpace: "pre-wrap" }}>
                        {lesson.content}
                      </div>
                    )}
                    {enrolled && lesson.quiz && lesson.quiz.questions && lesson.quiz.questions.length > 0 && (
                      <div style={{ marginTop: 10, padding: "12px 14px", background: "#fff", border: "1px solid #e2e8f0", borderRadius: 8, fontSize: 14, lineHeight: 1.65, color: "#475569" }}>
                        <p style={{ fontWeight: 700, margin: "0 0 8px", color: "#153b65" }}>Quiz ({lesson.quiz.questions.length} questions)</p>
                        {lesson.quiz.questions.map((q: any, qi: number) => (
                          <div key={q.id} style={{ marginBottom: 12, paddingBottom: 12, borderBottom: qi < lesson.quiz.questions.length - 1 ? "1px solid #eef2f6" : "none" }}>
                            <p style={{ fontWeight: 600, margin: "0 0 6px" }}>{qi + 1}. {q.question}</p>
                            <ul style={{ margin: 0, paddingLeft: 20, listStyle: "disc" }}>
                              {(Array.isArray(q.options) ? q.options : []).map((opt: any, oi: number) => (
                                <li key={oi} style={{ fontSize: 13.5, color: "#475569", marginBottom: 2 }}>{opt}</li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  {!enrolled && (
                    <button onClick={enroll} style={{ background: "#153b65", color: "#fff", fontWeight: 700, fontSize: 12, padding: "6px 14px", borderRadius: 999, border: "none", cursor: "pointer", fontFamily: "inherit" }}>
                      Enroll
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
        {!enrolled && (
          <div style={{ marginTop: 20, padding: 20, background: "#eef2f7", borderRadius: 12, textAlign: "center" }} className="es-card-pad">
            <p style={{ color: "#475569", fontSize: 14, margin: "0 0 12px" }}>Lesson content is hidden until you enroll.</p>
            <button onClick={enroll} style={{ background: "#153b65", color: "#fff", fontWeight: 700, fontSize: 14, padding: "10px 24px", borderRadius: 999, border: "none", cursor: "pointer" }} className="es-btn">
              Enroll in "{course.title}"
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
