"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useDb } from "@/components/db-provider";
import { addNotification } from "@/lib/notifications";
import { userKey, clearUserStorage } from "@/lib/userStorage";

type CourseItem = {
  id: number;
  slug: string;
  title: string;
  tagline: string;
  category: string;
  price: number;
  rating: number;
  students: number;
  totalLessons?: number;
  totalMinutes?: number;
};

type Profile = {
  name: string;
  email: string;
  username: string | null;
  fullName: string | null;
  country: string | null;
  interests: string | null;
  hobbies: string | null;
  bio: string | null;
  profileImage: string | null;
  createdAt: string;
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

function splitList(value: string | null | undefined): string[] {
  return (value || "").split(",").map((s) => s.trim()).filter(Boolean);
}

const cardStyle: React.CSSProperties = {
  background: "#fff",
  border: "1px solid #e2e8f0",
  borderRadius: 16,
  boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
};

export default function Dashboard({ email: serverEmail }: { email: string }) {
  const router = useRouter();
  const { setDbHealth } = useDb();
  const [user, setUser] = useState<string | null>(null);
  const [email, setEmail] = useState(serverEmail || "");
  const [enrolled, setEnrolled] = useState<string[]>([]);
  const [courses, setCourses] = useState<CourseItem[]>([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [progress, setProgress] = useState<Record<string, number>>({});

  useEffect(() => {
    const u = localStorage.getItem("user");
    const lsEmail = localStorage.getItem("email") || "";
    const e = serverEmail || lsEmail || "";
    if (!e) { router.push("/login"); return; }

    // Strict isolation: the cookie (serverEmail) and localStorage email must
    // belong to the same account. If a stale cookie from another user is
    // present, clear everything and force a fresh login.
    if (serverEmail && lsEmail && serverEmail !== lsEmail) {
      clearUserStorage();
      router.push("/login");
      return;
    }

    setUser(u || e);
    setEmail(e);
    localStorage.setItem("email", e);

    if (e) {
      const setDbOk = () => setDbHealth({ status: "ok", message: null });
      const setDbDown = (msg: string) => setDbHealth({ status: "down", message: msg });

      fetch(`/api/profile?email=${encodeURIComponent(e)}`)
        .then((r) => r.json().catch(() => ({})))
        .then((d) => {
          setDbOk();
          if (d.ok && d.profile) {
            setProfile(d.profile);
            localStorage.setItem("user", d.profile.fullName || d.profile.name);
            if (d.profile.profileImage) localStorage.setItem("avatar", d.profile.profileImage);
          }
        })
        .catch(() => setDbDown("Unable to reach the database. Please try again."));

      fetch("/api/courses")
        .then((r) => r.json().catch(() => ({})))
        .then((d) => {
          setDbOk();
          if (d.ok && Array.isArray(d.courses)) {
            const mapped = d.courses.map((c: any) => ({
              ...c,
              totalLessons: (c.modules || []).reduce((a: number, m: any) => a + (m.lessons?.length || 0), 0),
              totalMinutes: (c.modules || []).reduce((a: number, m: any) => a + (m.lessons || []).reduce((b: number, l: any) => b + (l.durationMins || 5), 0), 0),
            }));
            setCourses(mapped);
            // Load progress from DB (server-side source of truth)
            fetch("/api/progress")
              .then((r) => r.json().catch(() => ({})))
              .then((p) => {
                if (p.ok && p.completed) {
                  const completedSet = new Set<number>(Array.isArray(p.completed) ? p.completed : []);
                  const prog: Record<string, number> = {};
                  for (const c of mapped) {
                    const total = c.totalLessons || 0;
                    if (total === 0) { prog[c.slug] = 0; continue; }
                    // Count completed lessons for this course
                    const courseLessons = (c.modules || []).flatMap((m: any) => (m.lessons || []).map((l: any) => l.id));
                    const done = courseLessons.filter((id: number) => completedSet.has(id)).length;
                    prog[c.slug] = done;
                  }
                  setProgress(prog);
                  // Cache locally
                  try {
                    for (const c of mapped) {
                      const courseLessons = (c.modules || []).flatMap((m: any) => (m.lessons || []).map((l: any) => l.id));
                      const done = courseLessons.filter((id: number) => completedSet.has(id)).length;
                    }
                  } catch {}

                  // Notifications: new courses + completions
                  if (e) {
                    const seen: string[] = JSON.parse(localStorage.getItem(userKey("seen-courses")) || "[]");
                    const newOnes = mapped.filter((c: any) => !seen.includes(c.slug));
                    for (const c of newOnes) addNotification(e, { title: "New course available", body: c.title });
                    localStorage.setItem(userKey("seen-courses"), JSON.stringify(mapped.map((c: any) => c.slug)));
                    const notified: string[] = JSON.parse(localStorage.getItem(userKey("completed-notified")) || "[]");
                    for (const c of mapped) {
                      const done = prog[c.slug] || 0;
                      const total = c.totalLessons || 0;
                      if (total > 0 && done >= total && !notified.includes(c.slug)) {
                        addNotification(e, { title: "Course completed", body: `You finished ${c.title}` });
                        notified.push(c.slug);
                      }
                    }
                    localStorage.setItem(userKey("completed-notified"), JSON.stringify(notified));
                  }
                }
              })
              .catch(() => {
                // Fall back to localStorage cache
                const p: Record<string, number> = {};
                for (const c of mapped) {
                  try {
                    const saved = localStorage.getItem(userKey(`course-progress-${c.slug}`));
                    const arr = saved ? JSON.parse(saved) : [];
                    p[c.slug] = Array.isArray(arr) ? arr.length : 0;
                  } catch { p[c.slug] = 0; }
                }
                setProgress(p);
              });

          }
        })
        .catch(() => setDbDown("Unable to reach the database. Please try again."));

      fetch(`/api/admin/check?email=${encodeURIComponent(e)}`)
        .then((r) => r.json().catch(() => ({})))
        .then((d) => {
          setDbOk();
          setIsAdmin(!!d.isAdmin);
        })
        .catch(() => setDbDown("Unable to reach the database. Please try again."));

      fetch(`/api/enrollments?email=${encodeURIComponent(e)}`)
        .then(async (r) => {
          const d = await r.json().catch(() => ({}));
          setDbOk();
          if (!d.ok) return;
          const slugs: string[] = Array.isArray(d.slugs) ? d.slugs : [];
          localStorage.setItem(userKey("enrolled"), JSON.stringify(slugs));
          setEnrolled(slugs);
        })
        .catch(() => setDbDown("Unable to reach the database. Please try again."));
    }
  }, [router]);

  function logout() {
    clearUserStorage();
    document.cookie = "es_auth=; path=/; max-age=0";
    router.push("/");
  }

  async function enroll(slug: string) {
    const next = [...enrolled, slug];
    setEnrolled(next);
    localStorage.setItem(userKey("enrolled"), JSON.stringify(next));
    if (email) {
      try {
        const r = await fetch("/api/enrollments", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, slug }),
        });
        const d = await r.json().catch(() => ({}));
        if (!d.ok) throw new Error(d.error || "Enroll failed");
        setCourses((prev) => prev.map((c) => (c.slug === slug ? { ...c, students: c.students + 1 } : c)));
      } catch {
        setDbHealth({ status: "down", message: "Unable to reach the database. Please try again." });
      }
    }
  }

  async function unenroll(slug: string) {
    if (!window.confirm(`Unenroll from this course? You will lose access to its lessons.`)) return;
    const next = enrolled.filter((s) => s !== slug);
    setEnrolled(next);
    localStorage.setItem(userKey("enrolled"), JSON.stringify(next));
    if (email) {
      try {
        const r = await fetch(`/api/enrollments?email=${encodeURIComponent(email)}&slug=${encodeURIComponent(slug)}`, {
          method: "DELETE",
        });
        const d = await r.json().catch(() => ({}));
        if (!d.ok) throw new Error(d.error || "Unenroll failed");
        setCourses((prev) => prev.map((c) => (c.slug === slug ? { ...c, students: Math.max(0, c.students - 1) } : c)));
      } catch {
        setDbHealth({ status: "down", message: "Unable to reach the database. Please try again." });
      }
    }
  }

  if (!user) return null;

  const enrolledCourses = courses.filter((c) => enrolled.includes(c.slug));
const completedCourses = enrolledCourses.filter((c) => {
  const done = progress[c.slug] || 0;
  const total = c.totalLessons || 0;
  return total > 0 && done >= total;
});
  const available = courses.filter((c) => !enrolled.includes(c.slug));
  const enrolledTopics = new Set(enrolledCourses.map((c) => c.category)).size;
  const displayName = profile?.fullName || profile?.name || user;
  const firstName = displayName.split(/\s+/)[0];
  const avatarSrc = profile?.profileImage || localStorage.getItem("avatar");
  const memberSince = profile?.createdAt
    ? new Date(profile.createdAt).toLocaleDateString("en-US", { month: "short", year: "numeric" })
    : null;

  const interests = splitList(profile?.interests);
  const hobbies = splitList(profile?.hobbies);

  const stats = [
    { value: `${enrolledCourses.length}`, label: "Enrolled courses" },
    { value: `${available.length}`, label: "Available courses" },
    { value: `${enrolledTopics}`, label: "Topics in progress" },
    { value: memberSince || "—", label: "Member since" },
  ];

  const courseCard = (c: CourseItem, enrolledFlag: boolean) => (
    <div key={c.id} style={{ ...cardStyle, padding: 22, display: "flex", flexDirection: "column", gap: 8 }}>
      <span style={{ alignSelf: "flex-start", background: "#e9eef3", color: "#153b65", fontWeight: 600, fontSize: 12, padding: "4px 10px", borderRadius: 999 }}>
        {c.category}
      </span>
      <h3 style={{ fontWeight: 700, margin: 0, color: "#0f172a", fontSize: 17 }}>{c.title}</h3>
      <p style={{ margin: 0, color: "#64748b", fontSize: 13.5, lineHeight: 1.55 }}>{c.tagline}</p>
      {c.totalMinutes ? <p style={{ margin: 0, color: "#94a3b8", fontSize: 12.5 }}>{c.totalLessons || 0} lessons · ~{Math.round(c.totalMinutes / 60)}h</p> : null}
      <p style={{ margin: 0, color: "#94a3b8", fontSize: 12.5 }}>{c.students.toLocaleString("en-US")} students</p>
      <div style={{ marginTop: "auto", paddingTop: 8, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
        {enrolledFlag ? (
          <>
            <span style={{ background: "#153b65", color: "#fff", fontSize: 12.5, fontWeight: 700, padding: "5px 12px", borderRadius: 999 }}>Enrolled</span>
            {(() => {
              const done = progress[c.slug] || 0;
              const total = c.totalLessons || 0;
              const pct = total > 0 ? Math.round((done / total) * 100) : 0;
              return total > 0 ? (
                <div style={{ width: "100%", marginTop: 4 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "#64748b", marginBottom: 4 }}>
                    <span>Progress</span>
                    <span style={{ fontWeight: 600, color: "#153b65" }}>{done}/{total} · {pct}%</span>
                  </div>
                  <div style={{ height: 6, background: "#e2e8f0", borderRadius: 999, overflow: "hidden" }}>
                    <div style={{ height: "100%", width: `${pct}%`, background: "linear-gradient(90deg, #153b65, #cba96d)", borderRadius: 999 }} />
                  </div>
                </div>
              ) : null;
            })()}
            <button onClick={() => unenroll(c.slug)} style={{ background: "transparent", color: "#b91c1c", border: "1px solid #fecaca", fontWeight: 600, padding: "5px 12px", borderRadius: 999, cursor: "pointer", fontFamily: "inherit", fontSize: 12.5 }}>
              Unenroll
            </button>
            <a href={`/courses/${c.slug}`} style={{ color: "#153b65", fontSize: 13.5, fontWeight: 700, textDecoration: "none" }}>Continue →</a>
          </>
        ) : (
          <>
            <span style={{ color: "#8a6d2f", fontWeight: 800, fontSize: 13 }}>{c.price > 0 ? `$${c.price}` : "FREE"}</span>
            <button onClick={() => enroll(c.slug)} style={{ background: "#153b65", color: "#fff", fontWeight: 600, padding: "9px 18px", borderRadius: 10, border: "none", cursor: "pointer", fontFamily: "inherit", fontSize: 13.5, flex: 1 }} className="es-btn">
              Enroll (Free)
            </button>
          </>
        )}
      </div>
    </div>
  );

  return (
    <div style={{ paddingBottom: 72 }} className="es-section-pad">
      <section style={{ background: "linear-gradient(135deg,#0a284e,#1d5da0)", color: "#fff", padding: "40px 20px 76px" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto" }}>
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 20 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 20, minWidth: 0 }}>
              {avatarSrc ? (
                <img src={avatarSrc} alt={displayName} style={{ width: 92, height: 92, borderRadius: "50%", objectFit: "cover", display: "block", border: "3px solid #cba96d", flexShrink: 0 }} className="es-dash-avatar" />
              ) : (
                <span style={{ width: 92, height: 92, borderRadius: "50%", background: "#cba96d", color: "#0a284e", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 34, border: "3px solid rgba(255,255,255,0.35)", flexShrink: 0 }} className="es-dash-avatar">
                  {initials(displayName)}
                </span>
              )}
              <div style={{ minWidth: 0 }}>
                <p style={{ fontSize: 12, fontWeight: 700, letterSpacing: 2, color: "#cba96d", margin: "0 0 6px" }}>MY DASHBOARD</p>
                <h1 style={{ fontSize: 32, fontWeight: 800, margin: "0 0 6px", letterSpacing: "-0.5px" }} className="es-h1">Welcome back, {firstName}</h1>
                <p style={{ fontSize: 14.5, color: "#cbd5e1", margin: 0 }}>
                  {profile?.username ? `@${profile.username}` : email || profile?.email}
                  {profile?.country ? ` · ${profile.country}` : ""}
                </p>
              </div>
            </div>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", flexDirection: "row", alignItems: "center" }} className="es-flex-col-mobile">
              <a href="/profile" style={{ background: "#cba96d", color: "#0a284e", fontWeight: 700, fontSize: 14.5, padding: "11px 22px", borderRadius: 999, textDecoration: "none" }} className="es-btn">
                Edit Profile
              </a>
              {isAdmin && (
                <a href="/admin" style={{ background: "#fff", color: "#0a284e", fontWeight: 700, fontSize: 14.5, padding: "11px 22px", borderRadius: 999, textDecoration: "none" }} className="es-btn">
                  Admin Panel
                </a>
              )}
              <button onClick={logout} style={{ background: "transparent", color: "#fff", border: "1px solid rgba(255,255,255,0.55)", fontWeight: 600, fontSize: 14.5, padding: "11px 22px", borderRadius: 999, cursor: "pointer", fontFamily: "inherit" }} className="es-btn">
                Logout
              </button>
            </div>
          </div>

          {profile?.bio && (
            <p style={{ fontSize: 15, lineHeight: 1.65, color: "#e2e8f0", maxWidth: 680, margin: "20px 0 0" }}>{profile.bio}</p>
          )}

          {(interests.length > 0 || hobbies.length > 0) && (
            <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 18 }}>
              {interests.length > 0 && (
                <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
                  <span style={{ fontSize: 11.5, fontWeight: 700, letterSpacing: 1, color: "#93c5fd" }}>INTERESTS</span>
                  {interests.map((v) => (
                    <span key={v} style={{ background: "rgba(255,255,255,0.14)", border: "1px solid rgba(255,255,255,0.25)", color: "#fff", fontSize: 12.5, fontWeight: 600, padding: "4px 11px", borderRadius: 999 }}>{v}</span>
                  ))}
                </div>
              )}
              {hobbies.length > 0 && (
                <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
                  <span style={{ fontSize: 11.5, fontWeight: 700, letterSpacing: 1, color: "#cba96d" }}>HOBBIES</span>
                  {hobbies.map((v) => (
                    <span key={v} style={{ background: "rgba(203,169,109,0.18)", border: "1px solid rgba(203,169,109,0.45)", color: "#f5e6c8", fontSize: 12.5, fontWeight: 600, padding: "4px 11px", borderRadius: 999 }}>{v}</span>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "0 20px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: 16, marginTop: -48, position: "relative", zIndex: 1, marginBottom: 40 }} className="es-stats-grid">
          {stats.map((s) => (
            <div key={s.label} style={{ ...cardStyle, padding: "20px 16px", textAlign: "center", boxShadow: "0 12px 28px rgba(15,23,42,0.12)" }}>
              <p style={{ fontSize: 26, fontWeight: 800, color: "#153b65", margin: "0 0 4px" }}>{s.value}</p>
              <p style={{ fontSize: 13, color: "#64748b", margin: 0 }}>{s.label}</p>
            </div>
          ))}
        </div>

        {(() => {
          const inProgress = enrolledCourses.find((c) => {
            const done = progress[c.slug] || 0;
            const total = c.totalLessons || 0;
            return total > 0 && done > 0 && done < total;
          }) || enrolledCourses.find((c) => {
            const done = progress[c.slug] || 0;
            const total = c.totalLessons || 0;
            return total > 0 && done < total;
          });
          if (!inProgress) return null;
          const done = progress[inProgress.slug] || 0;
          const total = inProgress.totalLessons || 0;
          const pct = total > 0 ? Math.round((done / total) * 100) : 0;
          return (
            <a href={`/courses/${inProgress.slug}`} style={{ display: "block", background: "linear-gradient(135deg,#153b65,#1d5da0)", color: "#fff", borderRadius: 20, padding: "24px 28px", marginBottom: 28, textDecoration: "none", boxShadow: "0 14px 36px rgba(21,59,101,0.25)" }}>
              <p style={{ margin: 0, fontSize: 13, fontWeight: 700, letterSpacing: 1, opacity: 0.85, textTransform: "uppercase" }}>Continue where you left off</p>
              <h2 style={{ margin: "6px 0 8px", fontSize: 22, fontWeight: 800 }}>{inProgress.title}</h2>
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
                <div style={{ flex: 1, height: 8, background: "rgba(255,255,255,0.25)", borderRadius: 999, overflow: "hidden" }}>
                  <div style={{ height: "100%", width: `${pct}%`, background: "#cba96d", borderRadius: 999 }} />
                </div>
                <span style={{ fontSize: 13, fontWeight: 700 }}>{done}/{total} lessons · {pct}%</span>
              </div>
              <span style={{ fontWeight: 700, fontSize: 14 }}>Resume learning →</span>
            </a>
          );
        })()}

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, marginBottom: 16, flexWrap: "wrap" }}>
          <h2 style={{ fontSize: 22, fontWeight: 800, color: "#0f172a", margin: 0 }} className="es-h2">My Courses</h2>
          <span style={{ fontSize: 13, fontWeight: 600, color: "#153b65", background: "#e9eef3", padding: "4px 12px", borderRadius: 999 }}>{enrolledCourses.length} enrolled</span>
        </div>
        {enrolledCourses.length ? (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(260px,1fr))", gap: 16, marginBottom: 44 }} className="es-course-card">
            {enrolledCourses.map((c) => courseCard(c, true))}
          </div>
        ) : (
          <div style={{ border: "1.5px dashed #cbd5e1", borderRadius: 16, padding: "32px 20px", textAlign: "center", marginBottom: 44, background: "#fff" }}>
            <p style={{ color: "#64748b", fontSize: 15, margin: "0 0 14px" }}>No courses yet. Enroll in a free course below to get started.</p>
            <a href="/courses" style={{ color: "#153b65", fontWeight: 700, fontSize: 14, textDecoration: "none" }}>Browse all courses →</a>
          </div>
        )}

        {completedCourses.length > 0 && (
          <>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, marginBottom: 16, flexWrap: "wrap" }}>
              <h2 style={{ fontSize: 22, fontWeight: 800, color: "#0f172a", margin: 0 }} className="es-h2">My Certificates</h2>
              <span style={{ fontSize: 13, fontWeight: 600, color: "#8a6d2f", background: "#f5f4f2", border: "1px solid #e6dbc5", padding: "4px 12px", borderRadius: 999 }}>{completedCourses.length} earned</span>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(260px,1fr))", gap: 16, marginBottom: 44 }} className="es-course-card">
              {completedCourses.map((c) => (
                <div key={c.id} style={{ ...cardStyle, padding: 22, display: "flex", flexDirection: "column", gap: 8 }}>
                  <span style={{ alignSelf: "flex-start", background: "#f5f4f2", color: "#8a6d2f", fontWeight: 600, fontSize: 12, padding: "4px 10px", borderRadius: 999, border: "1px solid #e6dbc5" }}>Certificate</span>
                  <h3 style={{ fontWeight: 700, margin: 0, color: "#0f172a", fontSize: 17 }}>{c.title}</h3>
                  <p style={{ margin: 0, color: "#64748b", fontSize: 13.5 }}>Course completed</p>
                  <a href={`/certificate/${c.slug}`} style={{ marginTop: "auto", paddingTop: 8, color: "#153b65", fontSize: 13.5, fontWeight: 700, textDecoration: "none" }}>Claim & Download →</a>
                </div>
              ))}
            </div>
          </>
        )}

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, marginBottom: 16, flexWrap: "wrap" }}>
          <h2 style={{ fontSize: 22, fontWeight: 800, color: "#0f172a", margin: 0 }} className="es-h2">Available Courses</h2>
          <span style={{ fontSize: 13, fontWeight: 600, color: "#8a6d2f", background: "#f5f4f2", border: "1px solid #e6dbc5", padding: "4px 12px", borderRadius: 999 }}>{available.length} free</span>
        </div>
        {available.length ? (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(260px,1fr))", gap: 16 }} className="es-course-card">
            {available.map((c) => courseCard(c, false))}
          </div>
        ) : (
          <p style={{ color: "#64748b", fontSize: 15 }}>You are enrolled in every available course.</p>
        )}
      </div>
    </div>
  );
}
