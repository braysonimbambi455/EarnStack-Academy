"use client";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useDb } from "@/components/db-provider";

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

type AdminUser = {
  id: number;
  name: string;
  email: string;
  username: string | null;
  fullName: string | null;
  country: string | null;
  createdAt: string;
  enrollmentsCount: number;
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
  const { setDbHealth } = useDb();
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
  const [tab, setTab] = useState<"learners" | "content" | "users">("learners");

  const [learners, setLearners] = useState<Learner[]>([]);
  const [learnersLoading, setLearnersLoading] = useState(false);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [usersLoading, setUsersLoading] = useState(false);

  const [modules, setModules] = useState<ModuleItem[]>([]);
  const [modulesLoading, setModulesLoading] = useState(false);

  const [newModuleTitle, setNewModuleTitle] = useState("");
  const [newModuleOrder, setNewModuleOrder] = useState("0");
  const [creatingModule, setCreatingModule] = useState(false);

  const [newLessonTitle, setNewLessonTitle] = useState("");
  const [newLessonContentType, setNewLessonContentType] = useState("video");
  const [newLessonContentUrl, setNewLessonContentUrl] = useState("");
  const [newLessonContent, setNewLessonContent] = useState("");
  const [newLessonDuration, setNewLessonDuration] = useState("5");
  const [newLessonQuizJson, setNewLessonQuizJson] = useState("");
  const [newLessonOrder, setNewLessonOrder] = useState("0");
  const [creatingLesson, setCreatingLesson] = useState(false);
  const [newLessonModuleId, setNewLessonModuleId] = useState<number | null>(null);

  const [editingModuleId, setEditingModuleId] = useState<number | null>(null);
  const [editModuleTitle, setEditModuleTitle] = useState("");
  const [editModuleOrder, setEditModuleOrder] = useState("");

  const [editingLessonId, setEditingLessonId] = useState<number | null>(null);
  const [editLessonTitle, setEditLessonTitle] = useState("");
  const [editLessonContentType, setEditLessonContentType] = useState("video");
  const [editLessonContentUrl, setEditLessonContentUrl] = useState("");
  const [editLessonContent, setEditLessonContent] = useState("");
  const [editLessonQuizJson, setEditLessonQuizJson] = useState("");
  const [editLessonDuration, setEditLessonDuration] = useState("5");
  const [editLessonOrder, setEditLessonOrder] = useState("0");

  const [actionMsg, setActionMsg] = useState("");

  const loadCourses = useCallback(async (adminEmail: string) => {
    try {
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
    } catch {
      setDbHealth({ status: "down", message: "Unable to reach the database. Please try again." });
      setLoading(false);
      return false;
    }
  }, []);

  const loadModules = useCallback(async (courseId: number) => {
    setModulesLoading(true);
    try {
      const r = await fetch(`/api/admin/modules?email=${encodeURIComponent(email)}&courseId=${courseId}`);
      const d = await r.json().catch(() => ({}));
      if (d.ok) setModules(d.modules);
      else setActionMsg(d.error || "Could not load modules.");
    } catch {
      setActionMsg("Could not reach the server.");
    } finally {
      setModulesLoading(false);
    }
  }, [email]);

  // Users loaded via refresh button

  useEffect(() => {
    const u = localStorage.getItem("user");
    const e = localStorage.getItem("email") || "";
    if (!u || !e) { router.push("/login"); return; }
    setEmail(e);
    loadCourses(e);
  }, [router, loadCourses]);

  async function viewLearners(course: AdminCourse) {
    setSelected(course);
    setTab("learners");
    setModules([]);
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

  async function loadUsers() {
    setUsersLoading(true);
    setActionMsg("");
    try {
      const r = await fetch(`/api/admin/users?email=${encodeURIComponent(email)}`);
      const d = await r.json().catch(() => ({}));
      if (d.ok) setUsers(d.users);
      else setActionMsg(d.error || "Could not load users.");
    } catch {
      setActionMsg("Could not reach the server.");
    } finally {
      setUsersLoading(false);
    }
  }

  async function deleteUser(id: number, name: string) {
    if (!window.confirm(`Delete user "${name}"? This will remove their account and all enrollments. This cannot be undone.`)) return;
    setActionMsg("");
    try {
      const r = await fetch(`/api/admin/users?email=${encodeURIComponent(email)}&id=${id}`, { method: "DELETE" });
      const d = await r.json().catch(() => ({}));
      if (d.ok) {
        setActionMsg(`Deleted user "${name}".`);
        await loadUsers();
      } else {
        setActionMsg(d.error || "Could not delete user.");
      }
    } catch {
      setActionMsg("Could not reach the server.");
    }
  }

  async function buildContent(course: AdminCourse) {
    setSelected(course);
    setTab("content");
    setLearners([]);
    setActionMsg("");
    setModulesLoading(true);
    try {
      const r = await fetch(`/api/admin/modules?email=${encodeURIComponent(email)}&courseId=${course.id}`);
      const d = await r.json().catch(() => ({}));
      if (d.ok) setModules(d.modules);
      else setActionMsg(d.error || "Could not load modules.");
    } catch {
      setActionMsg("Could not reach the server.");
    } finally {
      setModulesLoading(false);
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
    if (!window.confirm(`Delete "${course.title}"? This will also remove all enrollments, modules and lessons for this course. This cannot be undone.`)) return;
    setActionMsg("");
    try {
      const r = await fetch(`/api/admin/courses?email=${encodeURIComponent(email)}&id=${course.id}`, { method: "DELETE" });
      const d = await r.json().catch(() => ({}));
      if (d.ok) {
        setActionMsg(`Deleted "${course.title}".`);
        if (selected?.id === course.id) {
          setSelected(null);
          setLearners([]);
          setModules([]);
        }
        await loadCourses(email);
      } else {
        setActionMsg(d.error || "Could not delete this course.");
      }
    } catch {
      setActionMsg("Could not reach the server.");
    }
  }

  async function createModule() {
    if (!newModuleTitle.trim()) { setActionMsg("Module title is required."); return; }
    setCreatingModule(true);
    setActionMsg("");
    try {
      const r = await fetch("/api/admin/modules", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          courseId: selected!.id,
          title: newModuleTitle.trim(),
          order: Number(newModuleOrder) || 0,
        }),
      });
      const d = await r.json().catch(() => ({}));
      if (d.ok) {
        setNewModuleTitle("");
        setNewModuleOrder("0");
        await loadModules(selected!.id);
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
    const title = editModuleTitle.trim();
    const order = Number(editModuleOrder) || 0;
    setActionMsg("");
    try {
      const r = await fetch("/api/admin/modules/" + id, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, id, title, order }),
      });
      const d = await r.json().catch(() => ({}));
      if (d.ok) {
        setEditingModuleId(null);
        setEditModuleTitle("");
        setEditModuleOrder("");
        await loadModules(selected!.id);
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
      const r = await fetch(`/api/admin/modules?email=${encodeURIComponent(email)}&id=${id}`, { method: "DELETE" });
      const d = await r.json().catch(() => ({}));
      if (d.ok) {
        setActionMsg(`Deleted module "${title}".`);
        await loadModules(selected!.id);
      } else {
        setActionMsg(d.error || "Could not delete module.");
      }
    } catch {
      setActionMsg("Could not reach the server.");
    }
  }

  async function createLesson(moduleId: number) {
    if (!newLessonTitle.trim()) { setActionMsg("Lesson title is required."); return; }
    setCreatingLesson(true);
    setActionMsg("");
    try {
      const r = await fetch("/api/admin/lessons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          moduleId,
           title: newLessonTitle.trim(),
           contentType: newLessonContentType,
           contentUrl: newLessonContentUrl.trim() || null,
           content: newLessonContent.trim() || null,
           durationMins: Number(newLessonDuration) || 5,
          order: Number(newLessonOrder) || 0,
        }),
      });
      const d = await r.json().catch(() => ({}));
      if (d.ok) {
        // If quiz type, create quiz questions
        if (newLessonContentType === "quiz" && newLessonQuizJson.trim()) {
          try {
            const questions = JSON.parse(newLessonQuizJson);
            await fetch("/api/admin/quiz", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ email, lessonId: d.lesson.id, questions }),
            });
          } catch {
            setActionMsg("Lesson created but quiz questions failed to save.");
          }
        }
        setNewLessonTitle("");
        setNewLessonContentUrl("");
        setNewLessonContent("");
        setNewLessonQuizJson("");
        setNewLessonDuration("5");
        setNewLessonOrder("0");
        setNewLessonModuleId(null);
        await loadModules(selected!.id);
      } else {
        setActionMsg(d.error || "Could not create lesson.");
      }
    } catch {
      setActionMsg("Could not reach the server.");
    } finally {
      setCreatingLesson(false);
    }
  }

  async function updateLesson(id: number) {
    setActionMsg("");
    try {
      const r = await fetch("/api/admin/lessons/" + id, {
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
        if (editLessonContentType === "quiz" && editLessonQuizJson.trim()) {
          try {
            const questions = JSON.parse(editLessonQuizJson);
            await fetch("/api/admin/quiz", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ email, lessonId: id, questions }),
            });
          } catch {
            setActionMsg("Lesson updated but quiz questions failed to save.");
          }
        }
        setEditingLessonId(null);
        setEditLessonTitle("");
        setEditLessonContentType("video");
        setEditLessonContentUrl("");
        setEditLessonDuration("5");
        setEditLessonOrder("0");
        await loadModules(selected!.id);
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
      const r = await fetch(`/api/admin/lessons?email=${encodeURIComponent(email)}&id=${id}`, { method: "DELETE" });
      const d = await r.json().catch(() => ({}));
      if (d.ok) {
        setActionMsg(`Deleted lesson "${title}".`);
        await loadModules(selected!.id);
      } else {
        setActionMsg(d.error || "Could not delete lesson.");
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
    <div style={{ paddingBottom: 72 }} className="es-section-pad">
      <section style={{ background: "linear-gradient(135deg,#0a284e,#1d5da0)", color: "#fff", padding: "36px 20px 64px" }} className="es-section-pad">
        <div style={{ maxWidth: 1200, margin: "0 auto" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20, flexWrap: "wrap", gap: 10 }}>
            <a href="/dashboard" style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "rgba(255,255,255,0.12)", border: "1px solid rgba(255,255,255,0.35)", color: "#fff", fontWeight: 700, fontSize: 13.5, padding: "8px 16px", borderRadius: 999, textDecoration: "none" }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <line x1="19" y1="12" x2="5" y2="12" />
                <polyline points="12 19 5 12 12 5" />
              </svg>
              Back to Dashboard
            </a>
            <a href="/admin/users" style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "#cba96d", color: "#0a284e", fontWeight: 700, fontSize: 13.5, padding: "8px 16px", borderRadius: 999, textDecoration: "none" }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#0a284e" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <polyline points="23 21 23 14 26 8 29 23" />
                <line x1="21" y1="12" x2="23" y2="12" />
              </svg>
              Manage Users
            </a>
            <button onClick={() => { localStorage.removeItem("user"); localStorage.removeItem("email"); localStorage.removeItem("avatar"); window.location.href = "/"; }} style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "rgba(255,255,255,0.12)", border: "1px solid rgba(255,255,255,0.35)", color: "#fff", fontWeight: 700, fontSize: 13.5, padding: "8px 16px", borderRadius: 999, cursor: "pointer", fontFamily: "inherit" }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M9 21H5a2 2 0 0 0-2 2V5a2 2 0 0 0 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
              Logout
            </button>
          </div>
          <p style={{ fontSize: 12, fontWeight: 700, letterSpacing: 2, color: "#cba96d", margin: "0 0 6px" }}>ADMIN PANEL</p>
          <h1 style={{ fontSize: 34, fontWeight: 800, margin: "0 0 8px", letterSpacing: "-0.5px" }}>Manage Courses &amp; Learners</h1>
          <p style={{ fontSize: 15, color: "#cbd5e1", margin: 0 }}>Signed in as {email}</p>
        </div>
      </section>

      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "0 20px" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: 16, marginTop: -40, position: "relative", zIndex: 1, marginBottom: 32 }} className="es-stats-grid">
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

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(340px,1fr))", gap: 24, alignItems: "start", marginBottom: 28 }} className="es-grid-2">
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
              <p style={{ fontSize: 13.5, color: "#64748b", margin: 0 }}>View learners, build course content (modules + lessons), or delete a course.</p>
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
                  <div style={{ display: "flex", flexDirection: "row", gap: 8, flexWrap: "wrap", flexShrink: 0 }} className="es-flex-col-mobile">
                    <button onClick={() => viewLearners(c)} style={{ background: "#e9eef3", color: "#153b65", fontWeight: 700, fontSize: 13, padding: "8px 14px", borderRadius: 999, border: "none", cursor: "pointer", fontFamily: "inherit" }} className="es-btn">
                      View Learners
                    </button>
                    <button onClick={() => buildContent(c)} style={{ background: "#fff", color: "#cba96d", border: "1px solid #e6dbc5", fontWeight: 700, fontSize: 13, padding: "8px 14px", borderRadius: 999, cursor: "pointer", fontFamily: "inherit" }} className="es-btn">
                      Build Content
                    </button>
                    <button onClick={() => deleteCourse(c)} style={{ background: "#fff", color: "#b91c1c", border: "1px solid #fecaca", fontWeight: 700, fontSize: 13, padding: "8px 14px", borderRadius: 999, cursor: "pointer", fontFamily: "inherit" }} className="es-btn">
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

        <div style={{ ...cardStyle, padding: 0, overflow: "hidden", marginBottom: 28 }}>
          <div style={{ padding: "20px 24px 8px" }}>
            <h2 style={{ fontSize: 20, fontWeight: 800, color: "#0f172a", margin: "0 0 6px" }}>Manage Users</h2>
            <p style={{ fontSize: 13.5, color: "#64748b", margin: 0 }}>View and delete registered users. Admin users cannot be deleted.</p>
          </div>
          <div style={{ padding: "8px 24px 16px", display: "flex", justifyContent: "flex-end" }}>
            <button onClick={loadUsers} disabled={usersLoading} style={{ background: "#e9eef3", color: "#153b65", fontWeight: 700, fontSize: 13, padding: "8px 14px", borderRadius: 999, border: "none", cursor: usersLoading ? "wait" : "pointer", fontFamily: "inherit" }} className="es-btn">
              {usersLoading ? "Loading…" : "Refresh Users"}
            </button>
          </div>
          {usersLoading && <p style={{ padding: "20px 24px", color: "#64748b", fontSize: 14 }}>Loading users…</p>}
          {!usersLoading && users.length === 0 && <p style={{ padding: "20px 24px", color: "#64748b", fontSize: 14 }}>No users loaded. Click "Refresh Users" to load.</p>}
          {!usersLoading && users.length > 0 && (
            <div style={{ borderTop: "1px solid #eef2f6" }}>
              {users.map((u) => (
                <div key={u.id} style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 12, padding: "16px 24px", borderTop: "1px solid #eef2f6" }}>
                  <div style={{ minWidth: 0 }}>
                    <p style={{ fontSize: 15, fontWeight: 700, color: "#0f172a", margin: "0 0 3px" }}>{u.fullName || u.name}</p>
                    <p style={{ fontSize: 12.5, color: "#94a3b8", margin: 0 }}>
                      {u.email} · {u.country || "No country"} · {u.enrollmentsCount} enrollment{u.enrollmentsCount === 1 ? "" : "s"} · Joined {new Date(u.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <button onClick={() => deleteUser(u.id, u.fullName || u.name)} style={{ background: "#fff", color: "#b91c1c", border: "1px solid #fecaca", fontWeight: 700, fontSize: 13, padding: "8px 14px", borderRadius: 999, cursor: "pointer", fontFamily: "inherit" }} className="es-btn">
                    Delete
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {selected && (
          <section style={cardStyle}>
            <div style={{ padding: "24px 24px 8px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ fontSize: 13, fontWeight: 700, color: "#0f172a" }}>{selected.title}</span>
                <span style={{ fontSize: 12.5, color: "#64748b", fontWeight: 600, padding: "2px 8px", background: "#e9eef3", borderRadius: 999 }}>#{selected.id}</span>
              </div>
              <div style={{ display: "flex", gap: 8, flexDirection: "row" }} className="es-flex-col-mobile">
                <button
                  onClick={() => setTab("learners")}
                  style={{ background: tab === "learners" ? "#153b65" : "transparent", color: tab === "learners" ? "#fff" : "#475569", border: tab === "learners" ? "none" : "1px solid #e2e8f0", fontWeight: 700, fontSize: 13, padding: "8px 16px", borderRadius: 999, cursor: "pointer", fontFamily: "inherit", marginBottom: 6 }} className="es-btn"
                >
                  Learners
                </button>
                <button
                  onClick={() => setTab("content")}
                  style={{ background: tab === "content" ? "#153b65" : "transparent", color: tab === "content" ? "#fff" : "#475569", border: tab === "content" ? "none" : "1px solid #e2e8f0", fontWeight: 700, fontSize: 13, padding: "8px 16px", borderRadius: 999, cursor: "pointer", fontFamily: "inherit" }} className="es-btn"
                >
                  Course Content
                </button>
              </div>
              <a href="/dashboard" style={{ color: "#153b65", fontWeight: 700, fontSize: 13.5, textDecoration: "none" }}>
                ← All Courses
              </a>
            </div>

            {tab === "learners" && (
              <div style={{ padding: "8px 24px 24px" }}>
                <p style={{ fontSize: 13.5, color: "#64748b", margin: "0 0 10px" }}>{learnersLoading ? "Loading learners…" : `${learners.length} learner${learners.length === 1 ? "" : "s"} enrolled`}</p>
                <div>
                  {learners.map((l) => {
                    const display = l.fullName || l.name;
                    return (
                      <div key={l.id} style={{ display: "flex", alignItems: "center", gap: 14, padding: "14px 0", borderBottom: "1px solid #eef2f6" }}>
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
                    <p style={{ padding: "20px 0", color: "#64748b", fontSize: 14 }}>No learners have enrolled in this course yet.</p>
                  )}
                </div>
              </div>
            )}

            {tab === "content" && (
              <div style={{ padding: "8px 24px 24px" }}>
                <h2 style={{ fontSize: 18, fontWeight: 800, color: "#0f172a", margin: "0 0 12px" }}>Course Content Builder</h2>
                <p style={{ fontSize: 13.5, color: "#64748b", margin: "0 0 16px", maxWidth: 600 }}>Add modules, then add lessons to each module. Lessons can be videos, documents or quizzes — paste the URL (YouTube, Vimeo, Google Drive, PDF, etc.).</p>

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
                              <select value={newLessonContentType} onChange={(e) => setNewLessonContentType(e.target.value)} style={{ ...inputStyle, fontSize: 13 }}>
                                <option value="video">Video</option>
                                <option value="document">Document</option>
                                <option value="text">Text Content</option>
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
                            {newLessonContentType === "quiz" && (
                              <div style={{ width: "100%" }}>
                                <label style={{ ...labelStyle, fontSize: 12.5 }}>Quiz Questions (JSON format)</label>
                                <textarea
                                  placeholder='[{"question":"What is 2+2?","options":["3","4","5","6"],"answer":"4"}]'
                                  value={newLessonQuizJson}
                                  onChange={(e) => setNewLessonQuizJson(e.target.value)}
                                  rows={6}
                                  style={{ ...inputStyle, fontSize: 13, resize: "vertical", fontFamily: "monospace" }}
                                />
                                <p style={hintStyle}>Paste a JSON array of questions. Each question needs: question, options (array), answer (correct option).</p>
                              </div>
                            )}
                            <div style={{ width: "100%" }}>
                              <label style={{ ...labelStyle, fontSize: 12.5 }}>URL (optional for text)</label>
                              <input placeholder="https://…" value={newLessonContentUrl} onChange={(e) => setNewLessonContentUrl(e.target.value)} style={{ ...inputStyle, fontSize: 13 }} />
                            </div>
                            <button type="submit" disabled={creatingLesson || !newLessonTitle.trim() || newLessonModuleId !== null} style={{ background: "#cba96d", color: "#0a284e", fontWeight: 700, fontSize: 13, padding: "0 16px", borderRadius: 999, border: "none", cursor: creatingLesson ? "wait" : "pointer", whiteSpace: "nowrap" }} className="es-btn">
                              {creatingLesson ? "Adding…" : "Add Lesson"}
                            </button>
                          </form>
                          {m.lessons && m.lessons.length ? (
                            <div style={{ paddingTop: 10, borderTop: "1px dashed #e2e8f0", display: "flex", flexDirection: "column", gap: 6 }}>
                              {m.lessons.map((l) => (
                                <div key={l.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, padding: "8px 10px", background: "#f8fafc", borderRadius: 10, flexWrap: "wrap" }}>
                                  <div style={{ minWidth: 0, display: "flex", alignItems: "center", gap: 8 }}>
                                    {l.contentType === "video" ? (
                                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#153b65" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                        <polygon points="5 3 19 12 5 21 5 3" />
                                        <line x1="5" y1="3" x2="19" y2="12" />
                                        <line x1="5" y1="21" x2="19" y2="12" />
                                      </svg>
                                    ) : l.contentType === "document" ? (
                                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#153b65" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                        <polyline points="14 2 14 8 20 8" />
                                      </svg>
                                    ) : l.contentType === "text" ? (
                                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#153b65" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                        <line x1="17" y1="10" x2="3" y2="10" />
                                        <line x1="21" y1="6" x2="3" y2="6" />
                                        <line x1="21" y1="14" x2="3" y2="14" />
                                        <line x1="17" y1="18" x2="3" y2="18" />
                                      </svg>
                                    ) : l.contentType === "assignment" ? (
                                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#153b65" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                        <polyline points="14 2 14 8 20 8" />
                                        <line x1="16" y1="13" x2="8" y2="13" />
                                        <line x1="16" y1="17" x2="8" y2="17" />
                                        <polyline points="10 9 9 9 8 9" />
                                      </svg>
                                    ) : (
                                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#153b65" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                        <circle cx="12" cy="12" r="10" />
                                        <polygon points="12 6 12 12 16 14" />
                                      </svg>
                                    )}
                                    <span style={{ fontWeight: 600, fontSize: 13.5, color: "#0f172a" }}>{l.title}</span>
                                    {l.contentUrl && (
                                      <a href={l.contentUrl} target="_blank" rel="noopener noreferrer" style={{ fontSize: 12.5, color: "#153b65", fontWeight: 600, textDecoration: "underline", marginLeft: 6, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: 160 }}>{l.contentUrl.length > 40 ? l.contentUrl.slice(0, 37) + "…" : l.contentUrl}</a>
                                    )}
                                    <span style={{ fontSize: 11.5, color: "#94a3b8", fontWeight: 600, marginLeft: 8 }}>{l.durationMins ?? 5} min</span>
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
                                            <option value="assignment">Assignment</option>
                                            <option value="quiz">Quiz</option>
                                          </select>
                                          {(editLessonContentType === "text" || editLessonContentType === "assignment" || l.contentType === "text" || l.contentType === "assignment") && (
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
                                </div>
                              ))}
                            </div>
                          ) : (
                            <p style={{ color: "#94a3b8", fontSize: 12.5, marginTop: 8, fontStyle: "italic" }}>No lessons yet. Add the first lesson for this module.</p>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
}
