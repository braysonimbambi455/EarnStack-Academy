"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { courses } from "@/data/courses";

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
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("") || "?";
}

function Avatar({ src, name, size }: { src: string | null; name: string; size: number }) {
  if (src) {
    return (
      <img
        src={src}
        alt={name}
        style={{ width: size, height: size, borderRadius: "50%", objectFit: "cover", display: "block", border: "3px solid #e9eef3" }}
      />
    );
  }
  return (
    <span
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        background: "#153b65",
        color: "#cba96d",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontWeight: 800,
        fontSize: Math.round(size * 0.36),
        border: "3px solid #e9eef3",
        flexShrink: 0,
      }}
    >
      {initials(name)}
    </span>
  );
}

function Chips({ value, tone }: { value: string | null; tone: "blue" | "gold" }) {
  const items = (value || "").split(",").map((s) => s.trim()).filter(Boolean);
  if (!items.length) return null;
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 8, justifyContent: "center" }}>
      {items.map((item) => (
        <span
          key={item}
          style={{
            background: tone === "gold" ? "#f5f4f2" : "#e9eef3",
            color: tone === "gold" ? "#8a6d2f" : "#153b65",
            border: tone === "gold" ? "1px solid #e6dbc5" : "1px solid #dbe4ee",
            fontSize: 12.5,
            fontWeight: 600,
            padding: "5px 12px",
            borderRadius: 999,
          }}
        >
          {item}
        </span>
      ))}
    </div>
  );
}

const cardStyle: React.CSSProperties = {
  background: "#fff",
  border: "1px solid #e2e8f0",
  borderRadius: 16,
  boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
};

export default function Dashboard() {
  const router = useRouter();
  const [user, setUser] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [enrolled, setEnrolled] = useState<string[]>([]);
  const [profile, setProfile] = useState<Profile | null>(null);

  useEffect(() => {
    const u = localStorage.getItem("user");
    if (!u) { router.push("/login"); return; }
    const e = localStorage.getItem("email") || "";
    setUser(u);
    setEmail(e);
    setEnrolled(JSON.parse(localStorage.getItem("enrolled") || "[]"));

    if (e) {
      fetch(`/api/profile?email=${encodeURIComponent(e)}`)
        .then((r) => r.json().catch(() => ({})))
        .then((d) => {
          if (d.ok && d.profile) {
            setProfile(d.profile);
            const display = d.profile.fullName || d.profile.name;
            localStorage.setItem("user", display);
            if (d.profile.profileImage) localStorage.setItem("avatar", d.profile.profileImage);
          }
        })
        .catch(() => {});
    }
  }, [router]);

  function logout() {
    localStorage.removeItem("user");
    localStorage.removeItem("email");
    localStorage.removeItem("avatar");
    router.push("/");
  }

  function enroll(slug: string) {
    const next = [...enrolled, slug];
    setEnrolled(next);
    localStorage.setItem("enrolled", JSON.stringify(next));
  }

  if (!user) return null;

  const enrolledCourses = courses.filter((c) => enrolled.includes(c.slug));
  const available = courses.filter((c) => !enrolled.includes(c.slug));
  const enrolledTopics = new Set(enrolledCourses.map((c) => c.category)).size;
  const displayName = profile?.fullName || profile?.name || user;
  const firstName = displayName.split(/\s+/)[0];
  const memberSince = profile?.createdAt
    ? new Date(profile.createdAt).toLocaleDateString("en-US", { month: "short", year: "numeric" })
    : null;

  const stats = [
    { value: `${enrolledCourses.length}`, label: "Enrolled courses" },
    { value: `${available.length}`, label: "Available courses" },
    { value: `${enrolledTopics}`, label: "Topics you are learning" },
    { value: memberSince || "—", label: "Member since" },
  ];

  const courseCard = (c: (typeof courses)[number], enrolledFlag: boolean) => (
    <div key={c.id} style={{ ...cardStyle, padding: 20, display: "flex", flexDirection: "column", gap: 8 }}>
      <span style={{ alignSelf: "flex-start", background: "#e9eef3", color: "#153b65", fontWeight: 600, fontSize: 12, padding: "4px 10px", borderRadius: 999 }}>
        {c.category}
      </span>
      <h3 style={{ fontWeight: 700, margin: 0, color: "#0f172a", fontSize: 17 }}>{c.title}</h3>
      <p style={{ margin: 0, color: "#64748b", fontSize: 13.5, lineHeight: 1.55 }}>{c.tagline}</p>
      <p style={{ margin: 0, color: "#94a3b8", fontSize: 12.5 }}>★ {c.rating} · {c.students.toLocaleString("en-US")} students</p>
      <div style={{ marginTop: "auto", paddingTop: 6, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
        {enrolledFlag ? (
          <>
            <span style={{ color: "#153b65", fontSize: 13, fontWeight: 700 }}>Enrolled</span>
            <a href={`/courses/${c.slug}`} style={{ color: "#153b65", fontSize: 13, fontWeight: 600, textDecoration: "none" }}>View course →</a>
          </>
        ) : (
          <>
            <span style={{ color: "#cba96d", fontWeight: 800, fontSize: 13 }}>FREE</span>
            <button onClick={() => enroll(c.slug)} style={{ background: "#153b65", color: "#fff", fontWeight: 600, padding: "8px 16px", borderRadius: 10, border: "none", cursor: "pointer", fontFamily: "inherit", fontSize: 13.5 }}>
              Enroll (Free)
            </button>
          </>
        )}
      </div>
    </div>
  );

  return (
    <div style={{ maxWidth: 1200, margin: "0 auto", padding: "36px 20px 64px" }}>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-start", justifyContent: "space-between", gap: 16, marginBottom: 28 }}>
        <div>
          <h1 style={{ fontSize: 32, fontWeight: 800, color: "#0f172a", margin: "0 0 6px", letterSpacing: "-0.5px" }}>Welcome, {firstName}</h1>
          <p style={{ color: "#64748b", fontSize: 15, margin: 0 }}>
            {profile?.username ? `@${profile.username} · ` : ""}
            {email || profile?.email || ""}
          </p>
        </div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <a href="/profile" style={{ background: "#153b65", color: "#fff", fontWeight: 600, fontSize: 14, padding: "10px 20px", borderRadius: 999, textDecoration: "none" }}>
            Edit Profile
          </a>
          <button onClick={logout} style={{ background: "#fff", color: "#b91c1c", border: "1px solid #fecaca", fontWeight: 600, fontSize: 14, padding: "10px 20px", borderRadius: 999, cursor: "pointer", fontFamily: "inherit" }}>
            Logout
          </button>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(320px,1fr))", gap: 24, alignItems: "start" }}>
        <aside style={{ ...cardStyle, padding: 28, textAlign: "center" }}>
          <div style={{ display: "flex", justifyContent: "center", marginBottom: 14 }}>
            <Avatar src={profile?.profileImage || localStorage.getItem("avatar")} name={displayName} size={104} />
          </div>
          <h2 style={{ fontSize: 21, fontWeight: 800, color: "#0f172a", margin: "0 0 4px" }}>{displayName}</h2>
          {profile?.username && <p style={{ fontSize: 14, fontWeight: 600, color: "#cba96d", margin: "0 0 4px" }}>@{profile.username}</p>}
          <p style={{ fontSize: 13.5, color: "#64748b", margin: "0 0 4px" }}>{profile?.email || email}</p>
          {profile?.country && <p style={{ fontSize: 13.5, color: "#475569", fontWeight: 500, margin: "0 0 12px" }}>{profile.country}</p>}
          {profile?.bio && <p style={{ fontSize: 14, lineHeight: 1.65, color: "#334155", margin: "0 0 16px" }}>{profile.bio}</p>}

          {profile?.interests && (
            <div style={{ marginBottom: 16 }}>
              <p style={{ fontSize: 11.5, fontWeight: 700, letterSpacing: 1, color: "#94a3b8", margin: "0 0 10px" }}>INTERESTS</p>
              <Chips value={profile.interests} tone="blue" />
            </div>
          )}
          {profile?.hobbies && (
            <div style={{ marginBottom: 16 }}>
              <p style={{ fontSize: 11.5, fontWeight: 700, letterSpacing: 1, color: "#94a3b8", margin: "0 0 10px" }}>HOBBIES</p>
              <Chips value={profile.hobbies} tone="gold" />
            </div>
          )}

          <a href="/profile" style={{ display: "block", background: "#153b65", color: "#fff", fontWeight: 700, fontSize: 14.5, padding: "12px 20px", borderRadius: 999, textDecoration: "none", marginTop: 8 }}>
            Edit Profile
          </a>
          <p style={{ fontSize: 12.5, color: "#94a3b8", margin: "12px 0 0" }}>
            {profile?.fullName ? "Your full name will appear on your certificates." : "Add your full name so it can appear on your certificates."}
          </p>
        </aside>

        <main>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))", gap: 16, marginBottom: 28 }}>
            {stats.map((s) => (
              <div key={s.label} style={{ ...cardStyle, padding: "18px 16px", textAlign: "center" }}>
                <p style={{ fontSize: 24, fontWeight: 800, color: "#153b65", margin: "0 0 4px" }}>{s.value}</p>
                <p style={{ fontSize: 12.5, color: "#64748b", margin: 0 }}>{s.label}</p>
              </div>
            ))}
          </div>

          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
            <h2 style={{ fontSize: 21, fontWeight: 800, color: "#0f172a", margin: 0 }}>My Courses</h2>
            <span style={{ fontSize: 13, fontWeight: 600, color: "#153b65", background: "#e9eef3", padding: "4px 12px", borderRadius: 999 }}>{enrolledCourses.length} enrolled</span>
          </div>
          {enrolledCourses.length ? (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(260px,1fr))", gap: 16, marginBottom: 36 }}>
              {enrolledCourses.map((c) => courseCard(c, true))}
            </div>
          ) : (
            <div style={{ border: "1.5px dashed #cbd5e1", borderRadius: 16, padding: "28px 20px", textAlign: "center", marginBottom: 36, background: "#fff" }}>
              <p style={{ color: "#64748b", fontSize: 15, margin: "0 0 14px" }}>No courses yet. Enroll in a free course below to get started.</p>
              <a href="/courses" style={{ color: "#153b65", fontWeight: 700, fontSize: 14, textDecoration: "none" }}>Browse all courses →</a>
            </div>
          )}

          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
            <h2 style={{ fontSize: 21, fontWeight: 800, color: "#0f172a", margin: 0 }}>Available Courses</h2>
            <span style={{ fontSize: 13, fontWeight: 600, color: "#8a6d2f", background: "#f5f4f2", border: "1px solid #e6dbc5", padding: "4px 12px", borderRadius: 999 }}>{available.length} free</span>
          </div>
          {available.length ? (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(260px,1fr))", gap: 16 }}>
              {available.map((c) => courseCard(c, false))}
            </div>
          ) : (
            <p style={{ color: "#64748b", fontSize: 15 }}>You are enrolled in every available course.</p>
          )}
        </main>
      </div>
    </div>
  );
}
