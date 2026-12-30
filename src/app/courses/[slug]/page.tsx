"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { notFound } from "next/navigation";
import { useDb } from "@/components/db-provider";
import { userKey } from "@/lib/userStorage";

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
  const [activeQuiz, setActiveQuiz] = useState<{ lessonId: number; questions: Array<{ id: number; question: string; options: string[]; answer: string }> } | null>(null);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, string>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [quizScore, setQuizScore] = useState(0);
  const [completedLessons, setCompletedLessons] = useState<number[]>([]);
  const [quizResults, setQuizResults] = useState<Record<number, { score: number; total: number; percent: number; passed: boolean }>>({});
  const [quizReview, setQuizReview] = useState<Array<{ questionId: number; question: string; options: string[]; selected: string | null; correct: boolean; correctAnswer: string }> | null>(null);
  const [quizError, setQuizError] = useState("");
  const [quizSubmitting, setQuizSubmitting] = useState(false);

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
          // Load progress from DB (server-side source of truth)
          fetch(`/api/progress?courseId=${d.course.id}`)
            .then((r) => r.json().catch(() => ({})))
            .then((p) => {
              if (p.ok) {
                setCompletedLessons(Array.isArray(p.completed) ? p.completed : []);
                setQuizResults(p.quizResults && typeof p.quizResults === "object" ? p.quizResults : {});
                // Cache locally for offline display
                try {
                  localStorage.setItem(userKey(`course-progress-${params.slug}`), JSON.stringify(Array.isArray(p.completed) ? p.completed : []));
                  localStorage.setItem(userKey(`quiz-results-${params.slug}`), JSON.stringify(p.quizResults && typeof p.quizResults === "object" ? p.quizResults : {}));
                } catch {}
              }
            })
            .catch(() => {
              // Fall back to localStorage cache
              const saved = localStorage.getItem(userKey(`course-progress-${params.slug}`));
              if (saved) { try { setCompletedLessons(JSON.parse(saved)); } catch {} }
              const qr = localStorage.getItem(userKey(`quiz-results-${params.slug}`));
              if (qr) { try { setQuizResults(JSON.parse(qr)); } catch {} }
            });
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
        const current: string[] = JSON.parse(localStorage.getItem(userKey("enrolled")) || "[]");
        if (!current.includes(params.slug)) localStorage.setItem(userKey("enrolled"), JSON.stringify([...current, params.slug]));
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
        const current: string[] = JSON.parse(localStorage.getItem(userKey("enrolled")) || "[]");
        localStorage.setItem(userKey("enrolled"), JSON.stringify(current.filter((s) => s !== params.slug)));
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

  async function startQuiz(lesson: any) {
    setQuizError("");
    setQuizReview(null);
    let quiz = lesson.quiz;
    if (!quiz || !quiz.questions || quiz.questions.length === 0) {
      try {
        const r = await fetch(`/api/quiz/lesson?email=${encodeURIComponent(localStorage.getItem("email") || "")}&lessonId=${lesson.id}`);
        const d = await r.json().catch(() => ({}));
        if (d.ok && d.quiz && d.quiz.questions && d.quiz.questions.length > 0) {
          quiz = d.quiz;
        } else {
          setQuizError(d.error || "This quiz could not be loaded. Please try again.");
          return;
        }
      } catch {
        setQuizError("Could not reach the server. Please try again.");
        return;
      }
    }
    setActiveQuiz({ lessonId: lesson.id, questions: quiz.questions });
    setQuizAnswers({});
    setQuizSubmitted(false);
    setQuizScore(0);
  }

  function selectAnswer(questionId: number, answer: string) {
    setQuizAnswers((prev) => ({ ...prev, [questionId]: answer }));
  }

  async function submitQuiz() {
    if (!activeQuiz || quizSubmitting) return;
    setQuizSubmitting(true);
    setQuizError("");
    try {
      const r = await fetch("/api/quiz/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: localStorage.getItem("email") || "",
          lessonId: activeQuiz.lessonId,
          answers: quizAnswers,
        }),
      });
      const d = await r.json().catch(() => ({}));
      if (!d.ok) {
        setQuizError(d.error || "Could not submit quiz. Please try again.");
        return;
      }
      setQuizScore(d.score);
      setQuizReview(d.results);
      setQuizSubmitted(true);
      const result = { score: d.score, total: d.total, percent: d.percent, passed: d.passed };
      const nextResults = { ...quizResults, [activeQuiz.lessonId]: result };
      setQuizResults(nextResults);
      localStorage.setItem(userKey(`quiz-results-${params.slug}`), JSON.stringify(nextResults));
      if (d.passed) {
        setCompletedLessons((prev) => {
          const next = prev.includes(activeQuiz.lessonId) ? prev : [...prev, activeQuiz.lessonId];
          localStorage.setItem(userKey(`course-progress-${params.slug}`), JSON.stringify(next));
          fetch("/api/progress", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ lessonId: activeQuiz.lessonId, completed: true }),
          }).catch(() => {});
          return next;
        });
      }
    } catch {
      setQuizError("Could not reach the server. Please try again.");
    } finally {
      setQuizSubmitting(false);
    }
  }

  function toggleLessonComplete(lessonId: number) {
    setCompletedLessons((prev) => {
      const next = prev.includes(lessonId)
        ? prev.filter((id) => id !== lessonId)
        : [...prev, lessonId];
      localStorage.setItem(userKey(`course-progress-${params.slug}`), JSON.stringify(next));
      // Persist to DB
      fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lessonId, completed: next.includes(lessonId) }),
      }).catch(() => {});
      return next;
    });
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

  const totalLessons = course.modules.reduce((acc: number, m: any) => acc + m.lessons.length, 0);
  const completedCount = completedLessons.length;
  const progressPercent = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

  function isLessonLocked(lessons: any[], index: number) {
    const current = lessons[index];
    const priorQuizzesFailed = lessons.slice(0, index).some((l) => l.contentType === "quiz" && !quizResults[l.id]?.passed);
    if (!priorQuizzesFailed) return false;
    // Allow retaking the quiz you just failed, but block everything else.
    if (current.contentType === "quiz" && quizResults[current.id] && !quizResults[current.id].passed) return false;
    return true;
  }

  return (
    <div style={{ maxWidth: 900, margin: "0 auto", padding: "32px 20px 80px" }}>
      <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 20 }}>
      <button
        onClick={() => router.back()}
        style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "#fff", color: "#153b65", border: "1px solid #e2e8f0", fontWeight: 700, fontSize: 14, padding: "8px 16px", borderRadius: 999, cursor: "pointer", boxShadow: "0 1px 2px rgba(0,0,0,0.03)" }}
        className="es-btn"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <line x1="19" y1="12" x2="5" y2="12" />
          <polyline points="12 19 5 12 12 5" />
        </svg>
        Back
      </button>
    </div>
      {course.coverImage && (
        <img src={course.coverImage} alt={course.title} style={{ width: "100%", maxHeight: 300, objectFit: "cover", borderRadius: 16, marginBottom: 20, background: "#e2e8f0" }} />
      )}
      <span style={{ display: "inline-block", background: "#e9eef3", color: "#153b65", fontWeight: 600, fontSize: 12.5, padding: "5px 12px", borderRadius: 999, marginBottom: 12 }}>
        {course.category}
      </span>
      <h1 style={{ fontSize: "clamp(24px,8vw,36px)", fontWeight: 800, color: "#0f172a", margin: "0 0 10px", letterSpacing: "-0.5px" }} className="es-h1">{course.title}</h1>
      <p style={{ color: "#64748b", fontSize: 17, lineHeight: 1.6, marginBottom: 16 }}>{course.tagline}</p>
      <p style={{ color: "#94a3b8", fontSize: 14, marginBottom: 24 }}>{Math.max(5, course.students).toLocaleString("en-US")} students · {course.modules.reduce((a: number, m: any) => a + m.lessons.length, 0)} lessons · ~{Math.round(course.modules.reduce((a: number, m: any) => a + m.lessons.reduce((b: number, l: any) => b + (l.durationMins || 5), 0), 0) / 60)}h · {course.level || "Beginner"}</p>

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

      {enrolled && totalLessons > 0 && (
        <div style={{ marginBottom: 24, padding: 20, background: "#fff", border: "1px solid #e2e8f0", borderRadius: 16, boxShadow: "0 4px 12px rgba(0,0,0,0.05)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
            <p style={{ fontSize: 14, fontWeight: 700, color: "#0f172a", margin: 0 }}>Course Progress</p>
            <p style={{ fontSize: 13, color: "#64748b", margin: 0 }}>{completedCount} / {totalLessons} lessons · {progressPercent}%</p>
          </div>
          <div style={{ width: "100%", height: 10, background: "#e2e8f0", borderRadius: 999, overflow: "hidden" }}>
            <div style={{ width: `${progressPercent}%`, height: "100%", background: "linear-gradient(90deg, #153b65, #cba96d)", borderRadius: 999, transition: "width 0.3s ease" }} />
          </div>
          {progressPercent === 100 && (
            <p style={{ fontSize: 13, color: "#153b65", fontWeight: 600, margin: "8px 0 0" }}>🎉 Course completed! <a href={`/certificate/${params.slug}`} style={{ color: "#cba96d", fontWeight: 700, textDecoration: "underline", marginLeft: 8 }}>View Certificate</a></p>
          )}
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
              {module.lessons.map((lesson: any, li: number) => {
                const locked = isLessonLocked(module.lessons, li);
                return (
                <div key={lesson.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 16px", background: locked ? "#f1f5f9" : "#f8fafc", borderRadius: 12, border: enrolled ? "none" : "1px dashed #cbd5e1", opacity: locked ? 0.7 : 1 }} className="es-lesson-row">
                  <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
                    {locked ? (
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" />
                      </svg>
                    ) : lessonIcon(lesson.contentType)}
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
                    {!locked && enrolled && lesson.content && (
                      <div style={{ marginTop: 10, padding: "12px 14px", background: "#fff", border: "1px solid #e2e8f0", borderRadius: 8, fontSize: 14, lineHeight: 1.65, color: "#475569", whiteSpace: "pre-wrap" }}>
                        {lesson.content}
                      </div>
                    )}
                    {locked && (
                      <div style={{ marginTop: 10, padding: "12px 14px", background: "#fffbeb", border: "1px solid #fde047", borderRadius: 8, fontSize: 13, color: "#713f12", display: "flex", alignItems: "center", gap: 8 }}>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#b45309" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>
                        <span>Locked — pass the previous quiz at 80% or higher to continue.</span>
                      </div>
                    )}
                    {!locked && enrolled && lesson.contentType === "quiz" && (() => {
                      const saved = quizResults[lesson.id];
                      const isActive = activeQuiz?.lessonId === lesson.id;
                      const cardStyle: React.CSSProperties = { background: "#fff", border: "1px solid #e2e8f0", borderRadius: "12px", padding: "16px", fontSize: "14px", lineHeight: 1.6, color: "#334155", display: "flex", flexDirection: "column", gap: "12px", marginTop: "10px" };
                      if (quizError && !isActive && !saved?.passed) {
                        return (
                          <div style={{ background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 12, padding: 16, fontSize: 14, lineHeight: 1.6, color: "#334155", display: "flex", flexDirection: "column", gap: 12, marginTop: 10 }}>
                            <p style={{ fontWeight: 700, margin: "0 0 6px", color: "#b91c1c" }}>Quiz Error</p>
                            <p style={{ margin: 0 }}>{quizError}</p>
                            <button onClick={() => startQuiz(lesson)} disabled={quizSubmitting} style={{ background: "#153b65", color: "#fff", fontWeight: 700, fontSize: 13, padding: "8px 18px", borderRadius: 8, border: "none", cursor: quizSubmitting ? "wait" : "pointer", fontFamily: "inherit", marginTop: 6 }}>
                              {quizSubmitting ? "Loading…" : "Start Quiz"}
                            </button>
                          </div>
                        );
                      }
                      return (
                        <div style={cardStyle}>
                          {!isActive ? (
                            <div>
                              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#153b65" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10" /><polygon points="12 6 12 12 16 14" /></svg>
                                <p style={{ fontWeight: 700, margin: 0, color: "#153b65", fontSize: 14 }}>Module Quiz</p>
                              </div>
                              {saved?.passed ? (
                                <div style={{ background: "#ecfdf5", borderRadius: 8, padding: 10, border: "1px solid #86efac" }}>
                                  <p style={{ margin: 0, fontSize: 13, color: "#15803d", fontWeight: 700 }}>✓ Passed — {saved.score} / {saved.total} ({saved.percent}%)</p>
                                  <p style={{ margin: "4px 0 0", fontSize: 12, color: "#15803d" }}>You may continue with the rest of the course.</p>
                                </div>
                              ) : saved ? (
                                <div style={{ background: "#fffbeb", borderRadius: 8, padding: 10, border: "1px solid #fde047" }}>
                                  <p style={{ margin: 0, fontSize: 13, color: "#713f12", fontWeight: 700 }}>Last attempt: {saved.score} / {saved.total} ({saved.percent}%) — not passed</p>
                                  <p style={{ margin: "4px 0 0", fontSize: 12, color: "#713f12" }}>Retake the quiz to continue.</p>
                                </div>
                              ) : (
                                <p style={{ margin: 0, fontSize: 13, color: "#64748b" }}>Answer all questions correctly to pass and continue.</p>
                              )}
                              <div style={{ marginTop: 4 }}>
                                <button onClick={() => startQuiz(lesson)} disabled={quizSubmitting} style={{ background: saved?.passed ? "#153b65" : "#cba96d", color: "#fff", fontWeight: 700, fontSize: 13, padding: "9px 20px", borderRadius: 8, border: "none", cursor: saved?.passed ? "pointer" : quizSubmitting ? "wait" : "pointer", fontFamily: "inherit", width: "100%", opacity: quizSubmitting ? 0.7 : 1 }}>
                                  {quizSubmitting ? "Loading…" : saved?.passed ? "Retake Quiz" : "Start Quiz"}
                                </button>
                              </div>
                            </div>
                          ) : quizSubmitted ? (
                            <div>
                              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#153b65" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10" /><polygon points="12 6 12 12 16 14" /></svg>
                                <p style={{ fontWeight: 700, margin: 0, color: "#153b65", fontSize: 14 }}>Quiz Result</p>
                              </div>
                              <p style={{ margin: 0, fontSize: 14, fontWeight: 700, color: "#0f172a" }}>You scored <span style={{ color: saved?.passed ? "#15803d" : "#b91c1c" }}>{quizScore}</span> / {activeQuiz!.questions.length} ({saved?.percent ?? Math.round(quizScore / activeQuiz!.questions.length * 100)}%)</p>
                              <p style={{ margin: "4px 0 0", fontSize: 12.5, color: saved?.passed ? "#15803d" : "#b91c1c", fontWeight: saved?.passed ? 700 : 600 }}>{saved?.passed ? "Passed! You can continue." : "Not passed. Review your answers and retake."}</p>
                              {quizReview && quizReview.length > 0 && (
                                <div style={{ marginTop: 10, paddingTop: 10, borderTop: "1px solid #f1f5f9" }}>
                                  <p style={{ fontWeight: 700, margin: "0 0 8px", fontSize: 12.5, color: "#64748b" }}>Review</p>
                                  {quizReview.map((r, idx) => {
                                    const correctOpt = r.options.find((o) => o === r.correctAnswer);
                                    return (
                                      <div key={r.questionId} style={{ marginBottom: 10, paddingBottom: 8, borderBottom: "1px solid #f1f5f9" }}>
                                        <p style={{ fontWeight: 600, margin: "0 0 4px", fontSize: 12.5 }}>{idx + 1}. {r.question}</p>
                                        <ul style={{ margin: 0, paddingLeft: 0, listStyle: "none" }}>
                                          {r.options.map((opt: string, oi: number) => {
                                            const isCorrect = opt === r.correctAnswer;
                                            const isSelected = r.selected === opt;
                                            return (
                                              <li key={oi} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12.5, marginBottom: 2, color: "#334155", lineHeight: 1.4 }}>
                                                <span style={{ fontWeight: 700, color: isCorrect ? "#15803d" : isSelected ? "#b91c1c" : "#94a3b8" }}>
                                                  {isCorrect ? "✔" : isSelected ? "✘" : "○"}
                                                </span>
                                                {opt} {isCorrect ? <span style={{ fontSize: 11, color: "#15803d", fontWeight: 700, marginLeft: 4 }}>correct</span> : null} {isSelected && !isCorrect ? <span style={{ fontSize: 11, color: "#b91c1c", fontWeight: 700, marginLeft: 4 }}>your answer</span> : null}
                                              </li>
                                            );
                                          })}
                                        </ul>
                                      </div>
                                    );
                                  })}
                                </div>
                              )}
                              <div style={{ display: "flex", gap: 8, marginTop: 10, flexWrap: "wrap" }}>
                                <button onClick={() => { setActiveQuiz(null); setQuizSubmitted(false); setQuizAnswers({}); setQuizScore(0); setQuizReview(null); setQuizError(""); }} style={{ background: "#e9eef3", color: "#153b65", fontWeight: 700, fontSize: 13, padding: "9px 20px", borderRadius: 8, border: "none", cursor: "pointer", fontFamily: "inherit", width: "100%" }}>Retake Quiz</button>
                                {saved?.passed && <button onClick={() => { setActiveQuiz(null); setQuizSubmitted(false); setQuizAnswers({}); setQuizScore(0); setQuizReview(null); setQuizError(""); }} style={{ background: "#cba96d", color: "#0a284e", fontWeight: 700, fontSize: 13, padding: "9px 20px", borderRadius: 8, border: "none", cursor: "pointer", fontFamily: "inherit", width: "100%" }}>Continue</button>}
                              </div>
                            </div>
                          ) : (
                            <div>
                              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#153b65" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10" /><polygon points="12 6 12 12 16 14" /></svg>
                                <p style={{ fontWeight: 700, margin: 0, color: "#153b65", fontSize: 14 }}>Module Quiz</p>
                                <span style={{ marginLeft: "auto", fontSize: 11.5, color: "#64748b", fontWeight: 600 }}>Question {activeQuiz!.questions.findIndex((q:any)=>q.id === (quizAnswers?.[activeQuiz!.questions[activeQuiz!.questions.length-1]?.id||-1])+1 || 1)} / {activeQuiz!.questions.length}</span>
                              </div>
                              {activeQuiz!.questions.map((q: any, qi: number) => (
                                <div key={q.id} style={{ marginBottom: 14, padding: 12, background: "#f8fafc", borderRadius: 10, border: "1px solid #e2e8f0" }}>
                                  <p style={{ fontWeight: 700, margin: "0 0 8px", fontSize: 13.5, color: "#0f172a" }}>{qi + 1}. {q.question}</p>
                                  <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                                    {q.options.map((opt: string, oi: number) => (
                                      <label key={oi} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: "#334155", marginBottom: 2, cursor: "pointer", padding: "6px 10px", borderRadius: 8, border: `2px solid ${quizAnswers[q.id] === opt ? "#cba96d" : "#e2e8f0"}`, background: quizAnswers[q.id] === opt ? "#fef3e2" : "white", transition: "all 0.15s ease" }}>
                                        <input type="radio" name={`quiz-q-${lesson.id}-${q.id}`} checked={quizAnswers[q.id] === opt} onChange={() => selectAnswer(q.id, opt)} style={{ accentColor: "#153b65", width: 18, height: 18 }} />
                                        {opt}
                                      </label>
                                    ))}
                                  </div>
                                </div>
                              ))}
                              <div style={{ marginTop: 4 }}>
                                <button onClick={submitQuiz} disabled={quizSubmitting} style={{ background: "#153b65", color: "#fff", fontWeight: 700, fontSize: 13, padding: "9px 20px", borderRadius: 8, border: "none", cursor: quizSubmitting ? "wait" : "pointer", fontFamily: "inherit", width: "100%", opacity: quizSubmitting ? 0.7 : 1 }}>
                                  {quizSubmitting ? "Submitting…" : "Submit Quiz"}
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })()}
                  </div>
                  {enrolled && !locked && (
                      <button
                        onClick={() => toggleLessonComplete(lesson.id)}
                        style={{
                          background: completedLessons.includes(lesson.id) ? "#153b65" : "transparent",
                          color: completedLessons.includes(lesson.id) ? "#fff" : "#64748b",
                          border: `1px solid ${completedLessons.includes(lesson.id) ? "#153b65" : "#e2e8f0"}`,
                          fontWeight: 600,
                          fontSize: 12,
                          padding: "6px 14px",
                          borderRadius: 999,
                          cursor: "pointer",
                          fontFamily: "inherit",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {completedLessons.includes(lesson.id) ? "✓ Completed" : "Mark Complete"}
                      </button>
                    )}
                    {!enrolled && (
                      <button onClick={enroll} style={{ background: "#153b65", color: "#fff", fontWeight: 700, fontSize: 12, padding: "6px 14px", borderRadius: 999, border: "none", cursor: "pointer", fontFamily: "inherit" }}>
                        Enroll
                      </button>
                    )}
                </div>
              );
              })}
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
