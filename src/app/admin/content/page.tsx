"use client";
import { useCallback, useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";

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

type ModuleItem = {
  id: number;
  courseId: number;
  title: string;
  order: number;
  lessonsCount: number;
  lessons: LessonItem[];
};

type LessonItem = {
  id: number;
  moduleId: number;
  title: string;
  contentType: string;
  contentUrl: string | null;
  content: string | null;
  durationMins: number | null;
  order: number;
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

const hintStyle: React.CSSProperties = {
  fontSize: 12.5,
  color: "#94a3b8",
  margin: "6px 0 0",
};

const cardStyle: React.CSSProperties = {
  background: "#fff",
  border: "1px solid #e2e8f0",
  borderRadius: 16,
  boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
};

function ContentPageInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [denied, setDenied] = useState(false);
  const [loading, setLoading] = useState(true);
  const [courses, setCourses] = useState<AdminCourse[]>([]);
  const [selectedCourse, setSelectedCourse] = useState<AdminCourse | null>(null);

  const [title, setTitle] = useState("");
  const [tagline, setTagline] = useState("");
  const [category, setCategory] = useState("");
  const [price, setPrice] = useState("0");
  const [rating, setRating] = useState("4.8");
  const [students, setStudents] = useState("0");
  const [creating, setCreating] = useState(false);
  const [formMsg, setFormMsg] = useState("");

  const [modules, setModules] = useState<ModuleItem[]>([]);
  const [modulesLoading, setModulesLoading] = useState(false);
  const [actionMsg, setActionMsg] = useState("");

  const [newModuleTitle, setNewModuleTitle] = useState("");
  const [newModuleOrder, setNewModuleOrder] = useState("0");
  const [creatingModule, setCreatingModule] = useState(false);

  const [newLessonTitle, setNewLessonTitle] = useState("");
  const [newLessonContentType, setNewLessonContentType] = useState("video");
  const [newLessonContentUrl, setNewLessonContentUrl] = useState("");
  const [newLessonContent, setNewLessonContent] = useState("");
  const [newLessonDuration, setNewLessonDuration] = useState("5");
  const [newLessonOrder, setNewLessonOrder] = useState("0");
  const [creatingLesson, setCreatingLesson] = useState(false);
  const [newLessonModuleId, setNewLessonModuleId] = useState<number | null>(null);
  const [newLessonQuizJson, setNewLessonQuizJson] = useState("");
  const [newLessonQuestions, setNewLessonQuestions] = useState<Array<{ question: string; options: string[]; answer: string }>>([]);
  const [savingLessonQuiz, setSavingLessonQuiz] = useState(false);

  const [editingModuleId, setEditingModuleId] = useState<number | null>(null);
  const [editModuleTitle, setEditModuleTitle] = useState("");
  const [editModuleOrder, setEditModuleOrder] = useState("");

const [editingLessonId, setEditingLessonId] = useState<number | null>(null);
  const [editLessonTitle, setEditLessonTitle] = useState("");
  const [editLessonContentType, setEditLessonContentType] = useState("video");
  const [editLessonContentUrl, setEditLessonContentUrl] = useState("");
  const [editLessonContent, setEditLessonContent] = useState("");
  const [editLessonDuration, setEditLessonDuration] = useState("5");
  const [editLessonOrder, setEditLessonOrder] = useState("0");
  const [editLessonQuizJson, setEditLessonQuizJson] = useState("");

  const [editingModuleQuizId, setEditingModuleQuizId] = useState<number | null>(null);
  const [moduleQuizJson, setModuleQuizJson] = useState("");
  const [creatingModuleQuiz, setCreatingModuleQuiz] = useState(false);
  const [moduleQuizQuestions, setModuleQuizQuestions] = useState<Array<{ question: string; options: string[]; answer: string }>>([]);
  const [moduleQuizLessonId, setModuleQuizLessonId] = useState<number | null>(null);
  const [moduleQuizLoading, setModuleQuizLoading] = useState(false);
  const [moduleQuizPreview, setModuleQuizPreview] = useState(false);

  const loadCourses = useCallback(async (adminEmail: string) => {
    setLoading(true);
    try {
      const r = await fetch(`/api/admin/courses?email=${encodeURIComponent(adminEmail)}`);
      const d = await r.json().catch(() => ({}));
      if (r.status === 403) {
        setDenied(true);
        setLoading(false);
        return;
      }
if (d.ok) {
          setCourses(d.courses);
          const savedCourseId = searchParams.get("courseId");
          if (savedCourseId) {
            const found = d.courses.find((c: AdminCourse) => c.id === Number(savedCourseId));
            if (found) {
              setSelectedCourse(found);
              loadModules(found.id, adminEmail);
            }
          }
        }
      setLoading(false);
    } catch {
      setLoading(false);
    }
  }, [searchParams]);

  useEffect(() => {
    const e = localStorage.getItem("email") || "";
    if (!e) { router.push("/login"); return; }
    setEmail(e);
    loadCourses(e);
  }, [router, loadCourses]);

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
        setFormMsg(`Course "${d.course.title}" created successfully.`);
        setTitle("");
        setTagline("");
        setCategory("");
        setPrice("0");
        setRating("4.8");
        setStudents("0");
        await loadCourses(email);
      } else {
        setFormMsg(d.error || "Something went wrong. Please try again.");
      }
    } catch {
      setFormMsg("Could not reach the server. Please try again.");
    } finally {
      setCreating(false);
    }
  }

  async function deleteCourse(course: AdminCourse) {
    if (!window.confirm(`Delete "${course.title}"? This will also remove all enrollments, modules and lessons. This cannot be undone.`)) return;
    setActionMsg("");
    try {
      const r = await fetch(`/api/admin/courses?email=${encodeURIComponent(email)}&id=${course.id}`, { method: "DELETE" });
      const d = await r.json().catch(() => ({}));
      if (d.ok) {
        setActionMsg(`Deleted "${course.title}".`);
        await loadCourses(email);
      } else {
        setActionMsg(d.error || "Could not delete this course.");
      }
    } catch {
      setActionMsg("Could not reach the server.");
    }
  }

  async function loadModules(courseId: number, adminEmail: string) {
    setModulesLoading(true);
    setActionMsg("");
    try {
      const r = await fetch(`/api/admin/modules?email=${encodeURIComponent(adminEmail)}&courseId=${courseId}`);
      const d = await r.json().catch(() => ({}));
      if (d.ok) setModules(d.modules);
      else setActionMsg(d.error || "Could not load modules.");
    } catch {
      setActionMsg("Could not reach the server.");
    } finally {
      setModulesLoading(false);
    }
  }

  async function selectCourse(course: AdminCourse) {
    setSelectedCourse(course);
    await loadModules(course.id, email);
  }

  function handleLogout() {
    localStorage.removeItem("user");
    localStorage.removeItem("email");
    localStorage.removeItem("avatar");
    router.push("/login");
  }

  async function createModule() {
    if (!newModuleTitle.trim()) { setActionMsg("Module title is required."); return; }
    if (!selectedCourse) return;
    setCreatingModule(true);
    setActionMsg("");
    try {
      const r = await fetch("/api/admin/modules", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          courseId: selectedCourse.id,
          title: newModuleTitle.trim(),
          order: Number(newModuleOrder) || 0,
        }),
      });
      const d = await r.json().catch(() => ({}));
      if (d.ok) {
        setNewModuleTitle("");
        setNewModuleOrder("0");
        setNewLessonModuleId(null);
        await loadModules(selectedCourse.id, email);
      } else {
        setActionMsg(d.error || "Could not create module.");
      }
    } catch {
      setActionMsg("Could not reach the server.");
    } finally {
      setCreatingModule(false);
    }
  }

  async function updateModule(id: number) {
    try {
      const r = await fetch(`/api/admin/modules/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          id,
          title: editModuleTitle.trim(),
          order: Number(editModuleOrder) || 0,
        }),
      });
      const d = await r.json().catch(() => ({}));
      if (d.ok) {
        setEditingModuleId(null);
        setEditModuleTitle("");
        setEditModuleOrder("");
        await loadModules(selectedCourse!.id, email);
      } else {
        setActionMsg(d.error || "Could not update module.");
      }
    } catch {
      setActionMsg("Could not reach the server.");
    }
  }

  async function deleteModule(id: number, title: string) {
    if (!window.confirm(`Delete module "${title}"? All its lessons will be deleted too.`)) return;
    setActionMsg("");
    try {
      const r = await fetch(`/api/admin/modules/${id}?email=${encodeURIComponent(email)}`, { method: "DELETE" });
      const d = await r.json().catch(() => ({}));
      if (d.ok) {
        setActionMsg(`Deleted module "${title}".`);
        await loadModules(selectedCourse!.id, email);
      } else {
        setActionMsg(d.error || "Could not delete module.");
      }
    } catch {
      setActionMsg("Could not reach the server.");
    }
  }

  function addLessonQuizQuestion() {
    setNewLessonQuestions((prev) => [...prev, { question: "", options: ["", "", "", ""], answer: "" }]);
  }

  function updateLessonQuizQuestion(qi: number, field: string, value: string | string[]) {
    setNewLessonQuestions((prev) => prev.map((q, i) => i === qi ? { ...q, [field]: value } as any : q));
  }

  function addLessonQuizOption(qi: number) {
    setNewLessonQuestions((prev) => prev.map((q, i) => i === qi ? { ...q, options: [...q.options, ""] } as any : q));
  }

  function removeLessonQuizOption(qi: number, oi: number) {
    setNewLessonQuestions((prev) => prev.map((q, i) => {
      if (i !== qi) return q;
      const options = q.options.filter((_, idx) => idx !== oi);
      const answer = q.answer === q.options[oi] ? "" : q.answer;
      return { ...q, options, answer };
    }));
  }

  function removeLessonQuizQuestion(qi: number) {
    setNewLessonQuestions((prev) => prev.filter((_, i) => i !== qi));
  }

  async function createLesson(moduleId: number) {
    if (!newLessonTitle.trim()) { setActionMsg("Lesson title is required."); return; }
setCreatingLesson(true);
    setActionMsg("");
    if (newLessonContentType === "quiz" && newLessonQuestions.length === 0) {
      setActionMsg("Add at least one quiz question.");
      setCreatingLesson(false);
      return;
    }
    try {
      const r = await fetch("/api/admin/lessons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          moduleId,
          title: newLessonTitle.trim(),
contentType: newLessonQuestions.length > 0 ? "quiz" : newLessonContentType,
          contentUrl: newLessonContentUrl.trim() || null,
          content: newLessonContent.trim() || null,
          durationMins: Number(newLessonDuration) || 5,
          order: Number(newLessonOrder) || 0,
        }),
      });
      const d = await r.json().catch(() => ({}));
      if (d.ok) {
        if (newLessonContentType === "quiz" && newLessonQuestions.length > 0) {
          const qr = await fetch("/api/admin/quiz", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, lessonId: d.lesson.id, questions: newLessonQuestions }),
          });
          const qd = await qr.json().catch(() => ({}));
          if (!qd.ok) {
            setActionMsg(qd.error || "Lesson created but the quiz could not be saved.");
            setCreatingLesson(false);
            return;
          }
        }
        setNewLessonTitle("");
        setNewLessonContentUrl("");
        setNewLessonContent("");
        setNewLessonQuizJson("");
        setNewLessonQuestions([]);
        setNewLessonDuration("5");
        setNewLessonOrder("0");
        setNewLessonModuleId(null);
        await loadModules(selectedCourse!.id, email);
      } else {
        setActionMsg(d.error || "Could not create lesson.");
      }
    } catch {
      setActionMsg("Could not reach the server.");
    } finally {
      setCreatingLesson(false);
    }
  }

  async function createModuleQuiz(moduleId: number) {
    if (!selectedCourse) return;
    setCreatingModuleQuiz(true);
    setActionMsg("");
    try {
      const r = await fetch("/api/admin/lessons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          moduleId,
          title: "Module Quiz",
          contentType: "quiz",
          contentUrl: null,
          content: null,
          durationMins: 5,
          order: 999,
        }),
      });
      const d = await r.json().catch(() => ({}));
      if (d.ok) {
        setCreatingModuleQuiz(false);
        setActionMsg("Module quiz created.");
        await loadModules(selectedCourse.id, email);
      } else {
        setActionMsg(d.error || "Could not create module quiz.");
        setCreatingModuleQuiz(false);
      }
    } catch {
      setActionMsg("Could not reach the server.");
      setCreatingModuleQuiz(false);
    }
  }

  async function saveModuleQuiz(moduleId: number) {
    const quizLesson = modules.find((m) => m.id === moduleId)?.lessons?.find((l) => l.contentType === "quiz");
    if (!quizLesson) { setActionMsg("Quiz lesson not found."); return; }
    try {
      if (moduleQuizQuestions.length === 0) { setActionMsg("Add at least one question."); return; }
      const r = await fetch("/api/admin/quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, lessonId: quizLesson.id, questions: moduleQuizQuestions }),
      });
      const d = await r.json().catch(() => ({}));
      if (d.ok) {
        setActionMsg("Quiz saved.");
        setEditingModuleQuizId(null);
        setModuleQuizQuestions([]);
        setModuleQuizLessonId(null);
        await loadModules(selectedCourse!.id, email);
      } else {
        setActionMsg(d.error || "Could not save quiz.");
      }
    } catch (err) {
      setActionMsg("Invalid quiz data.");
    }
  }

  async function loadModuleQuiz(module: ModuleItem) {
    const quizLesson = module.lessons?.find((l) => l.contentType === "quiz");
    if (!quizLesson) return;
    setModuleQuizLoading(true);
    try {
      const r = await fetch(`/api/admin/quiz?email=${encodeURIComponent(email)}&lessonId=${quizLesson.id}`);
      const d = await r.json().catch(() => ({}));
      if (d.ok && d.quiz) {
        setModuleQuizLessonId(quizLesson.id);
        setModuleQuizQuestions(d.quiz.questions.map((q: any) => ({ question: q.question, options: q.options, answer: q.answer })));
        setEditingModuleQuizId(module.id);
      }
    } catch {
      setActionMsg("Could not load quiz.");
    } finally {
      setModuleQuizLoading(false);
    }
  }

  function updateQuizQuestion(qi: number, field: string, value: string | string[]) {
    setModuleQuizQuestions((prev) => prev.map((q, i) => i === qi ? { ...q, [field]: value } as any : q));
  }

  function addQuizOption(qi: number) {
    setModuleQuizQuestions((prev) => prev.map((q, i) => i === qi ? { ...q, options: [...q.options, ""] } as any : q));
  }

  function removeQuizOption(qi: number, oi: number) {
    setModuleQuizQuestions((prev) => prev.map((q, i) => {
      if (i !== qi) return q;
      const options = q.options.filter((_, idx) => idx !== oi);
      const answer = q.answer === q.options[oi] ? "" : q.answer;
      return { ...q, options, answer };
    }));
  }

  function addQuizQuestion() {
    setModuleQuizQuestions((prev) => [...prev, { question: "", options: ["", "", "", ""], answer: "" }]);
  }

  function removeQuizQuestion(qi: number) {
    setModuleQuizQuestions((prev) => prev.filter((_, i) => i !== qi));
  }

  async function updateLesson(id: number) {
    try {
      const r = await fetch(`/api/admin/lessons/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          id,
          title: editLessonTitle.trim() || null,
          contentType: editLessonContentType || null,
          contentUrl: editLessonContentUrl.trim() || null,
          content: editLessonContent.trim() || null,
          durationMins: Number(editLessonDuration) || null,
          order: Number(editLessonOrder) || null,
        }),
      });
      const d = await r.json().catch(() => ({}));
      if (d.ok) {
        setEditingLessonId(null);
        setEditLessonTitle("");
        setEditLessonContentType("video");
        setEditLessonContentUrl("");
        setEditLessonContent("");
        setEditLessonDuration("5");
        setEditLessonOrder("0");
        await loadModules(selectedCourse!.id, email);
      } else {
        setActionMsg(d.error || "Could not update lesson.");
      }
    } catch {
      setActionMsg("Could not reach the server.");
    }
  }

  async function deleteLesson(id: number, title: string) {
    if (!window.confirm(`Delete lesson "${title}"?`)) return;
    setActionMsg("");
    try {
      const r = await fetch(`/api/admin/lessons/${id}?email=${encodeURIComponent(email)}`, { method: "DELETE" });
      const d = await r.json().catch(() => ({}));
      if (d.ok) {
        setActionMsg(`Deleted lesson "${title}".`);
        await loadModules(selectedCourse!.id, email);
      } else {
        setActionMsg(d.error || "Could not delete lesson.");
      }
    } catch {
      setActionMsg("Could not reach the server.");
    }
  }

  return (
    <div style={{ paddingBottom: 72 }} className="es-section-pad">
      <section style={{ background: "linear-gradient(135deg,#0a284e,#1d5da0)", color: "#fff", padding: "36px 20px 64px" }} className="es-section-pad">
        <div style={{ maxWidth: 1200, margin: "0 auto" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", marginBottom: 20 }}>
            <a href="/admin" style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "rgba(255,255,255,0.12)", border: "1px solid rgba(255,255,255,0.35)", color: "#fff", fontWeight: 700, fontSize: 13.5, padding: "8px 16px", borderRadius: 999, textDecoration: "none" }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <line x1="5" y1="12" x2="19" y2="12" />
                <polyline points="12 5 5 12 12 19" />
              </svg>
              ← Back to Admin
            </a>
            <button onClick={handleLogout} style={{ background: "transparent", color: "#fff", border: "1px solid rgba(255,255,255,0.5)", fontWeight: 700, fontSize: 13, padding: "8px 16px", borderRadius: 999, cursor: "pointer", fontFamily: "inherit", marginLeft: "auto" }}>Logout</button>
          </div>
          <p style={{ fontSize: 12, fontWeight: 700, letterSpacing: 2, color: "#cba96d", margin: "0 0 6px" }}>COURSE CONTENT BUILDER</p>
          <h1 style={{ fontSize: 34, fontWeight: 800, margin: "0 0 8px", letterSpacing: "-0.5px" }}>Build Course Content</h1>
          <p style={{ fontSize: 15, color: "#cbd5e1", margin: 0 }}>Create courses, add modules and lessons, paste text content, build quizzes.</p>
        </div>
      </section>

      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "0 20px" }}>
        {actionMsg && (
          <p role="status" style={{ background: "#e9eef3", border: "1px solid #dbe4ee", color: "#153b65", fontWeight: 500, fontSize: 14, padding: "12px 16px", borderRadius: 12, marginBottom: 20 }}>
            {actionMsg}
          </p>
        )}

{!selectedCourse && !searchParams.get("courseId") && (
<>
        <div style={{ ...cardStyle, padding: 24, marginBottom: 32 }}>
          <h2 style={{ fontSize: 20, fontWeight: 800, color: "#0f172a", margin: "0 0 16px" }}>Create a New Course</h2>
          <form onSubmit={createCourse} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: 16 }}>
            <div>
              <label style={labelStyle}>Course Title</label>
              <input required placeholder="e.g. Web Development Fundamentals" value={title} onChange={(e) => setTitle(e.target.value)} style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Tagline</label>
              <input required placeholder="Short description" value={tagline} onChange={(e) => setTagline(e.target.value)} style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Category</label>
              <input required placeholder="e.g. Development, Design, Marketing" value={category} onChange={(e) => setCategory(e.target.value)} style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Price</label>
              <input type="number" min="0" step="1" value={price} onChange={(e) => setPrice(e.target.value)} style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Rating</label>
              <input type="number" min="0" max="5" step="0.1" value={rating} onChange={(e) => setRating(e.target.value)} style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Students (display)</label>
              <input type="number" min="0" step="1" value={students} onChange={(e) => setStudents(e.target.value)} style={inputStyle} />
            </div>
            <div style={{ gridColumn: "1 / -1" }}>
              <button type="submit" disabled={creating} style={{ background: "#153b65", color: "#fff", fontWeight: 700, fontSize: 15, padding: "13px 24px", borderRadius: 999, border: "none", cursor: creating ? "wait" : "pointer", boxShadow: "0 10px 30px rgba(21,59,101,0.3)", fontFamily: "inherit", opacity: creating ? 0.7 : 1 }}>
                {creating ? "Creating..." : "Create Course"}
              </button>
            </div>
          </form>
          {formMsg && (
            <p role={formMsg.includes("successfully") ? "status" : "alert"} style={{ marginTop: 16, background: formMsg.includes("successfully") ? "#ecfdf5" : "#fef2f2", border: `1px solid ${formMsg.includes("successfully") ? "#a7f3d0" : "#fecaca"}`, color: formMsg.includes("successfully") ? "#065f34" : "#b91c1c", fontWeight: 500, fontSize: 14, padding: "12px 16px", borderRadius: 12 }}>
              {formMsg}
            </p>
          )}
        </div>

        <div style={{ ...cardStyle, padding: 24, marginBottom: 32 }}>
          <h2 style={{ fontSize: 20, fontWeight: 800, color: "#0f172a", margin: "0 0 16px" }}>All Courses</h2>
          <p style={{ fontSize: 13.5, color: "#64748b", margin: "0 0 16px" }}>Select a course to add modules and lessons.</p>
          <div style={{ borderTop: "1px solid #eef2f6" }}>
            {courses.length ? (
              courses.map((c) => (
                <div key={c.id} style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 12, padding: "16px 24px", borderTop: "1px solid #eef2f6", background: (selectedCourse as AdminCourse | null)?.id === c.id ? "#f8fafc" : "#fff" }}>
                  <div style={{ minWidth: 0 }}>
                    <p style={{ fontSize: 15, fontWeight: 700, color: "#0f172a", margin: "0 0 3px" }}>{c.title}</p>
                    <p style={{ fontSize: 12.5, color: "#94a3b8", margin: 0 }}>
                      {c.category} · /{c.slug} · {c.price > 0 ? `$${c.price}` : "Free"} · {c.enrollmentsCount} enrolled
                    </p>
                  </div>
                  <div style={{ display: "flex", flexDirection: "row", gap: 8, flexWrap: "wrap", flexShrink: 0 }} className="es-flex-col-mobile">
                    <button onClick={() => router.push(`/admin/users?courseId=${c.id}`)} style={{ background: "#e9eef3", color: "#153b65", fontWeight: 700, fontSize: 13, padding: "8px 14px", borderRadius: 999, border: "none", cursor: "pointer", fontFamily: "inherit" }} className="es-btn">
                      View Learners
                    </button>
                    <button onClick={() => selectCourse(c)} style={{ background: "#cba96d", color: "#0a284e", fontWeight: 700, fontSize: 13, padding: "8px 14px", borderRadius: 999, border: "none", cursor: "pointer", fontFamily: "inherit" }} className="es-btn">
                      Build Content
                    </button>
                    <button onClick={() => deleteCourse(c)} style={{ background: "#fff", color: "#b91c1c", border: "1px solid #fecaca", fontWeight: 700, fontSize: 13, padding: "8px 14px", borderRadius: 999, cursor: "pointer", fontFamily: "inherit" }} className="es-btn">
                      Delete
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <p style={{ padding: "20px 24px", color: "#64748b", fontSize: 14 }}>No courses yet. Create your first course above.</p>
            )}
          </div>
        </div>
        </>
      )}
{selectedCourse ? (
          <div style={{ ...cardStyle, padding: 0, overflow: "hidden" }}>
            <div style={{ padding: "24px 24px 8px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ fontSize: 13, fontWeight: 700, color: "#0f172a" }}>{selectedCourse.title}</span>
                <span style={{ fontSize: 12.5, color: "#64748b", fontWeight: 600, padding: "2px 8px", background: "#e9eef3", borderRadius: 999 }}>#{selectedCourse.id}</span>
              </div>
              <div style={{ display: "flex", gap: 8, flexDirection: "row" }} className="es-flex-col-mobile">
                <a href="/admin/content" style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "#fff", color: "#153b65", fontWeight: 700, fontSize: 13, padding: "8px 16px", borderRadius: 999, border: "1px solid #e2e8f0", textDecoration: "none", cursor: "pointer", fontFamily: "inherit" }}>
                  ← All Courses
                </a>
              </div>
            </div>
            <div style={{ padding: "8px 24px 16px" }}>
              <h3 style={{ fontSize: 18, fontWeight: 800, color: "#0f172a", margin: "0 0 12px" }}>Modules &amp; Lessons</h3>
              <p style={{ fontSize: 13.5, color: "#64748b", margin: "0 0 16px", maxWidth: 600 }}>Add modules, then add lessons to each module. Lessons can be videos, documents, text content, assignments or quizzes — paste the URL (YouTube, Vimeo, Google Drive, PDF, etc.).</p>
            </div>

              <div style={{ ...cardStyle, padding: 20, marginBottom: 20 }}>
                <h3 style={{ fontSize: 16, fontWeight: 700, color: "#0f172a", margin: "0 0 12px" }}>Add Module</h3>
                <form onSubmit={(e) => { e.preventDefault(); createModule(); }} style={{ display: "flex", flexDirection: "column", gap: 10, alignItems: "flex-start" }}>
                  <div>
                    <label style={labelStyle}>Module Title</label>
                    <input required placeholder="e.g. Getting Started" value={newModuleTitle} onChange={(e) => setNewModuleTitle(e.target.value)} style={inputStyle} />
                  </div>
                  <div style={{ width: "100%" }}>
                    <label style={labelStyle}>Order</label>
                    <input type="number" min="0" step="1" value={newModuleOrder} onChange={(e) => setNewModuleOrder(e.target.value)} style={inputStyle} />
                  </div>
                  <button type="submit" disabled={creatingModule || !newModuleTitle.trim()} style={{ background: "#153b65", color: "#fff", fontWeight: 700, fontSize: 14, padding: "12px 20px", borderRadius: 999, border: "none", cursor: creatingModule ? "wait" : "pointer", fontFamily: "inherit" }} className="es-btn">
                    {creatingModule ? "Adding…" : "Add Module"}
                  </button>
                </form>
              </div>

              <div style={{ marginBottom: 12 }}>
                <p style={{ fontSize: 13, fontWeight: 700, color: "#0f172a", margin: "0 0 10px" }}>Modules &amp; Lessons</p>
                {modulesLoading ? (
                  <p style={{ color: "#64748b", fontSize: 14 }}>Loading modules…</p>
                ) : modules.length === 0 ? (
                  <p style={{ color: "#64748b", fontSize: 14, padding: "16px 0", textAlign: "center" }}>No modules yet. Add your first module above.</p>
                ) : (
                  modules.map((m) => (
                    <div key={m.id} style={{ ...cardStyle, padding: 16, marginBottom: 12, display: "flex", flexDirection: "column", gap: 10 }}>
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
                          {editingModuleId === m.id ? (
                            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                              <input value={editModuleTitle || m.title} onChange={(e) => setEditModuleTitle(e.target.value)} style={{ ...inputStyle, width: 220 }} />
                              <input type="number" min="0" step="1" value={editModuleOrder || m.order} onChange={(e) => setEditModuleOrder(e.target.value)} style={{ ...inputStyle, width: 90 }} />
                              <button onClick={() => updateModule(m.id)} style={{ background: "#153b65", color: "#fff", fontWeight: 700, fontSize: 13, padding: "6px 14px", borderRadius: 8, border: "none", cursor: "pointer" }}>Save</button>
                              <button onClick={() => { setEditingModuleId(null); setEditModuleTitle(""); setEditModuleOrder(""); }} style={{ background: "#fff", color: "#64748b", border: "1px solid #e2e8f0", fontWeight: 700, fontSize: 13, padding: "6px 14px", borderRadius: 8, cursor: "pointer" }}>Cancel</button>
                            </div>
                          ) : (
                            <div style={{ minWidth: 0 }}>
                              <p style={{ fontSize: 15, fontWeight: 700, color: "#0f172a", margin: "0 0 2px" }}>{m.title}</p>
                              <p style={{ fontSize: 12.5, color: "#64748b", margin: 0 }}>Module #{m.order} · {m.lessonsCount} lesson${m.lessonsCount === 1 ? "" : "s"}</p>
                            </div>
                          )}
                        </div>
                        <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
                          <button onClick={() => { setEditingModuleId(m.id); setEditModuleTitle(m.title); setEditModuleOrder(String(m.order)); }} style={{ background: "#e9eef3", color: "#153b65", fontWeight: 700, fontSize: 12.5, padding: "6px 12px", borderRadius: 999, border: "none", cursor: "pointer" }}>Edit</button>
                          <button onClick={() => deleteModule(m.id, m.title)} style={{ background: "#fff", color: "#b91c1c", border: "1px solid #fecaca", fontWeight: 700, fontSize: 12.5, padding: "6px 12px", borderRadius: 999, cursor: "pointer" }}>Delete</button>
                        </div>
                      </div>

                      <div style={{ marginTop: 8, paddingLeft: 20, borderLeft: "3px solid #e9eef3", display: "flex", flexDirection: "column", gap: 8 }}>
                        <form onSubmit={(e) => { e.preventDefault(); createLesson(m.id); }} style={{ display: "flex", flexDirection: "column", gap: 8, alignItems: "stretch" }}>
                          <div>
                            <label style={{ ...labelStyle, fontSize: 12.5 }}>Lesson Title</label>
                            <input required placeholder="Lesson title" value={newLessonTitle} onChange={(e) => setNewLessonTitle(e.target.value)} style={{ ...inputStyle, fontSize: 13 }} />
                          </div>
                          <div style={{ width: "100%" }}>
                            <label style={{ ...labelStyle, fontSize: 12.5 }}>Type</label>
<select value={newLessonContentType} onChange={(e) => { setNewLessonContentType(e.target.value); if (e.target.value !== "quiz") setNewLessonQuestions([]); }} style={{ ...inputStyle, fontSize: 13 }}>
                              <option value="video">Video</option>
                              <option value="document">Document</option>
                              <option value="text">Text Content</option>
                              <option value="paragraph">Paragraph</option>
                              <option value="image">Image</option>
                              <option value="audio">Audio</option>
                              <option value="assignment">Assignment</option>
                              <option value="quiz">Quiz</option>
                            </select>
                          </div>
                          {(newLessonContentType === "text" || newLessonContentType === "assignment") && (
                            <div style={{ width: "100%" }}>
                              <label style={{ ...labelStyle, fontSize: 12.5 }}>Content (paste text here)</label>
                              <textarea
                                placeholder="Paste your lesson content here…"
                                value={newLessonContent}
                                onChange={(e) => setNewLessonContent(e.target.value)}
                                rows={6}
                                style={{ ...inputStyle, fontSize: 13, resize: "vertical", fontFamily: "inherit" }}
                              />
                            </div>
                          )}
<div style={{ width: "100%", display: "flex", flexDirection: "column", gap: 10 }}>
                              <label style={{ ...labelStyle, fontSize: 12.5, marginBottom: 0 }}>Quiz Questions (type each question, choices, and the correct answer)</label>
                              {newLessonQuestions.length === 0 ? (
                                <p style={hintStyle}>No questions yet. Click "Add Question" to start building the quiz.</p>
                              ) : (
                                newLessonQuestions.map((q, qi) => (
                                  <div key={qi} style={{ padding: 12, background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 10, display: "flex", flexDirection: "column", gap: 8 }}>
                                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                                      <span style={{ fontSize: 12, fontWeight: 800, color: "#153b65" }}>Question {qi + 1}</span>
                                      <button onClick={() => removeLessonQuizQuestion(qi)} style={{ background: "#fff", color: "#b91c1c", border: "1px solid #fecaca", fontWeight: 700, fontSize: 11, padding: "2px 8px", borderRadius: 6, cursor: "pointer" }}>Remove</button>
                                    </div>
                                    <textarea
                                      placeholder="Enter your question"
                                      value={q.question}
                                      onChange={(e) => updateLessonQuizQuestion(qi, "question", e.target.value)}
                                      rows={2}
                                      style={{ ...inputStyle, fontSize: 13, resize: "vertical", fontFamily: "inherit" }}
                                    />
                                    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                                      <span style={{ fontSize: 11.5, fontWeight: 700, color: "#475569" }}>Choices</span>
                                      {q.options.map((opt: string, oi: number) => (
                                        <div key={oi} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                          <input
                                            value={opt}
                                            onChange={(e) => updateLessonQuizQuestion(qi, "options", q.options.map((o, idx) => idx === oi ? e.target.value : o) as any)}
                                            placeholder={`Choice ${oi + 1}`}
                                            style={{ ...inputStyle, width: "100%", fontSize: 13 }}
                                          />
                                          <button onClick={() => removeLessonQuizOption(qi, oi)} style={{ background: "#fff", color: "#b91c1c", border: "1px solid #fecaca", fontWeight: 700, fontSize: 11, padding: "2px 8px", borderRadius: 6, cursor: "pointer", flexShrink: 0 }}>✕</button>
                                        </div>
                                      ))}
                                      <button onClick={() => addLessonQuizOption(qi)} style={{ background: "#e9eef3", color: "#153b65", fontWeight: 600, fontSize: 11.5, padding: "4px 10px", borderRadius: 6, border: "none", cursor: "pointer", width: "100%", textAlign: "left" }}>+ Add Choice</button>
                                      <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 4 }}>
                                        <label style={{ fontSize: 11.5, fontWeight: 700, color: "#475569" }}>Correct Answer:</label>
                                        <select
                                          value={q.answer}
                                          onChange={(e) => updateLessonQuizQuestion(qi, "answer", e.target.value)}
                                          style={{ ...inputStyle, width: "100%", fontSize: 13 }}
                                        >
                                          <option value="">-- Select correct answer --</option>
                                          {q.options.map((opt: string, oi: number) => (
                                            <option key={oi} value={opt}>{opt || `Choice ${oi + 1}`}</option>
                                          ))}
                                        </select>
                                      </div>
                                    </div>
                                  </div>
                                ))
                              )}
                              <button onClick={addLessonQuizQuestion} style={{ background: "#fff", color: "#153b65", fontWeight: 700, fontSize: 12, padding: "6px 14px", borderRadius: 8, border: "1px dashed #153b65", cursor: "pointer" }}>+ Add Question</button>
                              <p style={hintStyle}>Students are graded server-side. They need 80% or better to pass and continue.</p>
                            </div>
                          {newLessonContentType === "paragraph" && (
                            <div style={{ width: "100%" }}>
                              <label style={{ ...labelStyle, fontSize: 12.5 }}>Paragraph Content</label>
                              <textarea
                                placeholder="Write your paragraph here…"
                                value={newLessonContent}
                                onChange={(e) => setNewLessonContent(e.target.value)}
                                rows={6}
                                style={{ ...inputStyle, fontSize: 13, resize: "vertical", fontFamily: "inherit" }}
                              />
                              <p style={hintStyle}>This text will be displayed as a paragraph for students.</p>
                            </div>
                          )}
                          {newLessonContentType === "image" && (
                            <div style={{ width: "100%" }}>
                              <label style={{ ...labelStyle, fontSize: 12.5 }}>Image URL</label>
                              <input placeholder="https://…/image.jpg" value={newLessonContentUrl} onChange={(e) => setNewLessonContentUrl(e.target.value)} style={{ ...inputStyle, fontSize: 13 }} />
                              <p style={hintStyle}>Paste an image URL (jpg, png, gif, webp). You can also upload from your computer using the file picker on the student side.</p>
                            </div>
                          )}
                          {newLessonContentType === "audio" && (
                            <div style={{ width: "100%" }}>
                              <label style={{ ...labelStyle, fontSize: 12.5 }}>Audio URL</label>
                              <input placeholder="https://…/audio.mp3" value={newLessonContentUrl} onChange={(e) => setNewLessonContentUrl(e.target.value)} style={{ ...inputStyle, fontSize: 13 }} />
                              <p style={hintStyle}>Paste an audio file URL (mp3, wav, ogg).</p>
                            </div>
                          )}
                          <div style={{ width: "100%" }}>
                            <label style={{ ...labelStyle, fontSize: 12.5 }}>URL (optional)</label>
                            <input placeholder="https://…" value={newLessonContentUrl} onChange={(e) => setNewLessonContentUrl(e.target.value)} style={{ ...inputStyle, fontSize: 13 }} />
                          </div>
<button type="submit" disabled={creatingLesson || !newLessonTitle.trim() || newLessonModuleId !== null} style={{ background: "#cba96d", color: "#0a284e", fontWeight: 800, fontSize: 15, padding: "12px 24px", borderRadius: 999, border: "none", cursor: creatingLesson ? "wait" : "pointer", whiteSpace: "nowrap", alignSelf: "flex-start" }} className="es-btn">
                            {creatingLesson ? "Adding…" : "Add Lesson"}
                          </button>
                        </form>
                        {m.lessons && m.lessons.length ? (
                          <div style={{ paddingTop: 10, borderTop: "1px dashed #e2e8f0", display: "flex", flexDirection: "column", gap: 6 }}>
                            {m.lessons.map((l) => (
                              <div key={l.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, padding: "10px 12px", background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: 10, flexWrap: "wrap", boxShadow: "0 1px 2px rgba(0,0,0,0.03)", transition: "all 0.15s ease" }}>
                                <div style={{ minWidth: 0, display: "flex", alignItems: "center", gap: 10 }}>
                                  <div style={{ width: 34, height: 34, borderRadius: 8, background: "#e9eef3", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                                    {l.contentType === "video" ? (
                                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#153b65" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                        <polygon points="5 3 19 12 5 21 5 3" /><line x1="5" y1="3" x2="19" y2="12" /><line x1="5" y1="21" x2="19" y2="12" />
                                      </svg>
                                    ) : l.contentType === "document" ? (
                                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#153b65" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" />
                                      </svg>
                                    ) : l.contentType === "text" ? (
                                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#153b65" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                        <line x1="17" y1="10" x2="3" y2="10" /><line x1="21" y1="6" x2="3" y2="6" /><line x1="21" y1="14" x2="3" y2="14" /><line x1="17" y1="18" x2="3" y2="18" />
                                      </svg>
                                    ) : l.contentType === "assignment" ? (
                                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#153b65" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /><polyline points="10 9 9 9 8 9" />
                                      </svg>
                                    ) : l.contentType === "paragraph" ? (
                                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#153b65" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                        <line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="12" x2="15" y2="12" /><line x1="3" y1="18" x2="18" y2="18" />
                                      </svg>
                                    ) : l.contentType === "image" ? (
                                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#153b65" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                        <rect x="3" y="3" width="18" height="18" rx="2" ry="2" /><circle cx="8.5" cy="8.5" r="1.5" /><polyline points="21 15 16 10 5 21" />
                                      </svg>
                                    ) : l.contentType === "audio" ? (
                                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#153b65" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                        <polygon points="6 3 18 12 6 21 6 3" /><line x1="22" y1="9" x2="22" y2="15" /><line x1="19" y1="12" x2="19" y2="12" />
                                      </svg>
                                    ) : (
                                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#153b65" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                        <circle cx="12" cy="12" r="10" /><polygon points="12 6 12 12 16 14" />
                                      </svg>
                                    )}
                                  </div>
                                  <div style={{ minWidth: 0 }}>
                                    <span style={{ fontWeight: 600, fontSize: 13.5, color: "#0f172a", display: "block" }}>{l.title}</span>
                                    <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11.5, color: "#64748b", fontWeight: 600, marginTop: 2 }}>
                                      <span>{l.contentType}</span>
                                      <span>·</span>
                                      <span>{l.durationMins ?? 5} min</span>
                                    </div>
                                    {l.contentUrl && (
                                      <a href={l.contentUrl} target="_blank" rel="noopener noreferrer" style={{ fontSize: 11.5, color: "#153b65", fontWeight: 600, textDecoration: "underline", marginLeft: 6, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: 170 }}>{l.contentUrl.length > 40 ? l.contentUrl.slice(0, 37) + "…" : l.contentUrl}</a>
                                    )}
                                  </div>
                                </div>
                                <div style={{ display: "flex", gap: 6, flexDirection: "column", alignItems: "flex-start" }} className="es-flex-col-mobile">
                                  {editingLessonId === l.id ? (
                                    <div style={{ display: "flex", gap: 6, alignItems: "center", flexDirection: "column", width: "100%" }}>
                                      <input value={editLessonTitle || l.title} onChange={(e) => setEditLessonTitle(e.target.value)} style={{ ...inputStyle, width: "100%", fontSize: 12.5, marginBottom: 6 }} />
                                      <input value={editLessonContentUrl || (l.contentUrl || "")} onChange={(e) => setEditLessonContentUrl(e.target.value)} placeholder="URL" style={{ ...inputStyle, width: "100%", fontSize: 12.5, marginBottom: 6 }} />
<select value={editLessonContentType || l.contentType} onChange={(e) => setEditLessonContentType(e.target.value)} style={{ ...inputStyle, width: "100%", fontSize: 12.5, marginBottom: 6 }}>
                                        <option value="video">Video</option>
                                        <option value="document">Document</option>
                                        <option value="text">Text Content</option>
                                        <option value="paragraph">Paragraph</option>
                                        <option value="image">Image</option>
                                        <option value="audio">Audio</option>
                                        <option value="assignment">Assignment</option>
                                        <option value="quiz">Quiz</option>
                                      </select>
                                      {(editLessonContentType === "text" || editLessonContentType === "assignment" || editLessonContentType === "paragraph") && (
                                        <textarea
                                          value={editLessonContent || (l.content || "")}
                                          onChange={(e) => setEditLessonContent(e.target.value)}
                                          placeholder="Paste your lesson content here…"
                                          rows={5}
                                          style={{ ...inputStyle, width: "100%", fontSize: 12.5, marginBottom: 6, resize: "vertical", fontFamily: "inherit" }}
                                        />
                                      )}
                                      {editLessonContentType === "quiz" && (
                                        <textarea
                                          value={editLessonQuizJson}
                                          onChange={(e) => setEditLessonQuizJson(e.target.value)}
                                          placeholder='[{"question":"What is 2+2?","options":["3","4","5","6"],"answer":"4"}]'
                                          rows={5}
                                          style={{ ...inputStyle, width: "100%", fontSize: 12.5, marginBottom: 6, resize: "vertical", fontFamily: "monospace" }}
                                        />
                                      )}
                                      {editLessonContentType === "image" && (
                                        <input
                                          value={editLessonContentUrl || (l.contentUrl || "")}
                                          onChange={(e) => setEditLessonContentUrl(e.target.value)}
                                          placeholder="https://…/image.jpg"
                                          style={{ ...inputStyle, width: "100%", fontSize: 12.5, marginBottom: 6 }}
                                        />
                                      )}
                                      {editLessonContentType === "audio" && (
                                        <input
                                          value={editLessonContentUrl || (l.contentUrl || "")}
                                          onChange={(e) => setEditLessonContentUrl(e.target.value)}
                                          placeholder="https://…/audio.mp3"
                                          style={{ ...inputStyle, width: "100%", fontSize: 12.5, marginBottom: 6 }}
                                        />
                                      )}
                                      <input type="number" min="0" step="1" value={editLessonDuration || l.durationMins || 5} onChange={(e) => setEditLessonDuration(e.target.value)} style={{ ...inputStyle, width: "100%", fontSize: 12.5, marginBottom: 6 }} />
                                      <button onClick={() => updateLesson(l.id)} style={{ background: "#153b65", color: "#fff", fontWeight: 700, fontSize: 12, padding: "4px 10px", borderRadius: 6, border: "none", cursor: "pointer" }} className="es-btn">Save</button>
                                      <button onClick={() => { setEditingLessonId(null); setEditLessonTitle(""); setEditLessonContentUrl(""); setEditLessonContent(""); setEditLessonQuizJson(""); setEditLessonContentType("video"); setEditLessonDuration("5"); }} style={{ background: "#fff", color: "#64748b", border: "1px solid #e2e8f0", fontWeight: 700, fontSize: 12, padding: "4px 10px", borderRadius: 6, cursor: "pointer" }} className="es-btn">Cancel</button>
                                    </div>
                                  ) : (
                                    <div style={{ display: "flex", gap: 6, flexDirection: "row" }} className="es-flex-col-mobile">
                                      <button onClick={() => { setEditingLessonId(l.id); setEditLessonTitle(l.title); setEditLessonContentUrl(l.contentUrl || ""); setEditLessonContent(l.content || ""); setEditLessonContentType(l.contentType); setEditLessonDuration(String(l.durationMins || 5)); setEditLessonQuizJson(""); if (l.contentType === "quiz") { fetch(`/api/admin/quiz?email=${encodeURIComponent(email)}&lessonId=${l.id}`).then(r => r.json()).then(d => { if (d.ok && d.quiz) { setEditLessonQuizJson(JSON.stringify(d.quiz.questions, null, 2)); } }).catch(() => {}); } }} style={{ background: "#e9eef3", color: "#153b65", fontWeight: 700, fontSize: 12.5, padding: "6px 12px", borderRadius: 999, border: "none", cursor: "pointer" }} className="es-btn">Edit</button>
                                      <button onClick={() => deleteLesson(l.id, l.title)} style={{ background: "#fff", color: "#b91c1c", border: "1px solid #fecaca", fontWeight: 700, fontSize: 12.5, padding: "6px 12px", borderRadius: 999, cursor: "pointer" }} className="es-btn">Delete</button>
                                    </div>
                                  )}
                      </div>

                      {m.lessons.some((l) => l.contentType === "quiz") ? (
                        <div style={{ marginTop: 12, padding: 12, background: "#f8fafc", borderRadius: 10, border: "1px solid #e2e8f0" }}>
                          <p style={{ fontSize: 12.5, fontWeight: 700, color: "#0f172a", margin: "0 0 8px" }}>Module Quiz</p>
{editingModuleQuizId === m.id ? (
                            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                              <p style={{ fontSize: 12.5, fontWeight: 700, color: "#0f172a", margin: "0 0 4px" }}>Module Quiz Questions</p>
                              {moduleQuizPreview ? (
                                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                                  <p style={{ fontSize: 13, color: "#64748b", margin: 0 }}>Preview - review before posting:</p>
                                  {moduleQuizQuestions.map((q, qi) => (
                                    <div key={qi} style={{ padding: 12, background: "#fff", border: "1px solid #e2e8f0", borderRadius: 10 }}>
                                      <p style={{ fontWeight: 600, margin: "0 0 6px", fontSize: 13.5 }}>{qi + 1}. {q.question}</p>
                                      <ul style={{ margin: 0, paddingLeft: 20, listStyle: "disc" }}>
                                        {q.options.map((opt: string, oi: number) => (
                                          <li key={oi} style={{ fontSize: 13, color: opt === q.answer ? "#153b65" : "#475569", fontWeight: opt === q.answer ? 700 : 400 }}>
                                            {opt} {opt === q.answer ? "✓ (correct)" : ""}
                                          </li>
                                        ))}
                                      </ul>
                                    </div>
                                  ))}
                                  <div style={{ display: "flex", gap: 8 }}>
                                    <button onClick={() => saveModuleQuiz(m.id)} style={{ background: "#153b65", color: "#fff", fontWeight: 700, fontSize: 12, padding: "8px 16px", borderRadius: 8, border: "none", cursor: creatingModuleQuiz ? "wait" : "pointer" }}>
                                      {creatingModuleQuiz ? "Posting…" : "Post Quiz"}
                                    </button>
                                    <button onClick={() => setModuleQuizPreview(false)} style={{ background: "#fff", color: "#64748b", border: "1px solid #e2e8f0", fontWeight: 700, fontSize: 12, padding: "8px 16px", borderRadius: 8, cursor: "pointer" }}>Back to Edit</button>
                                  </div>
                                </div>
                              ) : moduleQuizLoading ? (
                                <p style={{ fontSize: 13, color: "#64748b" }}>Loading quiz…</p>
                              ) : moduleQuizQuestions.length === 0 ? (
                                <p style={{ fontSize: 13, color: "#64748b" }}>No questions yet. Click "Add Question" to add one.</p>
                              ) : (
                                moduleQuizQuestions.map((q, qi) => (
                                  <div key={qi} style={{ padding: 12, background: "#fff", border: "1px solid #e2e8f0", borderRadius: 10, display: "flex", flexDirection: "column", gap: 8 }}>
                                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                                      <span style={{ fontSize: 12, fontWeight: 800, color: "#153b65" }}>Question {qi + 1}</span>
                                      <button onClick={() => removeQuizQuestion(qi)} style={{ background: "#fff", color: "#b91c1c", border: "1px solid #fecaca", fontWeight: 700, fontSize: 11, padding: "2px 8px", borderRadius: 6, cursor: "pointer" }}>Remove</button>
                                    </div>
                                    <textarea
                                      placeholder="Enter your question"
                                      value={q.question}
                                      onChange={(e) => updateQuizQuestion(qi, "question", e.target.value)}
                                      rows={2}
                                      style={{ ...inputStyle, width: "100%", fontSize: 13, resize: "vertical", fontFamily: "inherit" }}
                                    />
                                      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                                        <span style={{ fontSize: 11.5, fontWeight: 700, color: "#475569" }}>Choices (select the correct one from the dropdown)</span>
                                        {q.options.map((opt: string, oi: number) => (
                                          <div key={oi} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                            <input
                                              value={opt}
                                              onChange={(e) => updateQuizQuestion(qi, "options", q.options.map((o, idx) => idx === oi ? e.target.value : o) as any)}
                                              placeholder={`Choice ${oi + 1}`}
                                              style={{ ...inputStyle, width: "100%", fontSize: 13 }}
                                            />
                                            <button onClick={() => removeQuizOption(qi, oi)} style={{ background: "#fff", color: "#b91c1c", border: "1px solid #fecaca", fontWeight: 700, fontSize: 11, padding: "2px 8px", borderRadius: 6, cursor: "pointer", flexShrink: 0 }}>✕</button>
                                          </div>
                                        ))}
                                        <button onClick={() => addQuizOption(qi)} style={{ background: "#e9eef3", color: "#153b65", fontWeight: 600, fontSize: 11.5, padding: "4px 10px", borderRadius: 6, border: "none", cursor: "pointer", width: "100%", textAlign: "left" }}>+ Add Choice</button>
                                        <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 4 }}>
                                          <label style={{ fontSize: 11.5, fontWeight: 700, color: "#475569" }}>Correct Answer:</label>
                                          <select
                                            value={q.answer}
                                            onChange={(e) => updateQuizQuestion(qi, "answer", e.target.value)}
                                            style={{ ...inputStyle, width: "100%", fontSize: 13 }}
                                          >
                                            <option value="">-- Select correct answer --</option>
                                            {q.options.map((opt: string, oi: number) => (
                                              <option key={oi} value={opt}>{opt || `Choice ${oi + 1}`}</option>
                                            ))}
                                          </select>
                                        </div>
                                      </div>
                                  </div>
                                ))
                              )}
                              <button onClick={addQuizQuestion} style={{ background: "#fff", color: "#153b65", fontWeight: 700, fontSize: 12, padding: "6px 14px", borderRadius: 8, border: "1px dashed #153b65", cursor: "pointer" }}>+ Add Question</button>
                              <div style={{ display: "flex", gap: 8 }}>
                                <button onClick={() => setModuleQuizPreview(true)} style={{ background: "#cba96d", color: "#0a284e", fontWeight: 700, fontSize: 12, padding: "8px 16px", borderRadius: 8, border: "none", cursor: "pointer" }}>Preview Quiz</button>
                                <button onClick={() => { setEditingModuleQuizId(null); setModuleQuizQuestions([]); setModuleQuizLessonId(null); setModuleQuizPreview(false); }} style={{ background: "#fff", color: "#64748b", border: "1px solid #e2e8f0", fontWeight: 700, fontSize: 12, padding: "8px 16px", borderRadius: 8, cursor: "pointer" }}>Cancel</button>
                              </div>
                            </div>
                          ) : (
                            <button onClick={() => loadModuleQuiz(m)} style={{ background: "#e9eef3", color: "#153b65", fontWeight: 700, fontSize: 12, padding: "6px 14px", borderRadius: 8, border: "none", cursor: "pointer", width: "100%" }}>Edit Quiz</button>
                          )}
                        </div>
                      ) : (
                        <div style={{ marginTop: 12, padding: 12, background: "#f8fafc", borderRadius: 10, border: "1px solid #e2e8f0" }}>
                          <p style={{ fontSize: 12.5, fontWeight: 700, color: "#0f172a", margin: "0 0 8px" }}>Module Quiz</p>
                          <button onClick={() => createModuleQuiz(m.id)} style={{ background: "#cba96d", color: "#0a284e", fontWeight: 700, fontSize: 12, padding: "6px 14px", borderRadius: 8, border: "none", cursor: "pointer", width: "100%" }}>Add Module Quiz</button>
                        </div>
                      )}
                    </div>
                  ))}
                          </div>
                        ) : (
                          <p style={{ color: "#94a3b8", fontSize: 12.5, marginTop: 8, fontStyle: "italic" }}>No lessons yet. Add the first lesson for this module.</p>
                        )}
                      </div>
                    </div>
                  )))}
                </div>
               </div>
            ) : (
              <p style={{ padding: "24px 0", color: "#64748b", fontSize: 14, textAlign: "center" }}>Loading course content…</p>
            )}
          </div>
        </div>
  );
}

export default function ContentPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <ContentPageInner />
    </Suspense>
  );
}



