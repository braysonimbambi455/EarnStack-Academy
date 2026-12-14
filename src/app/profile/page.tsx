"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
export default function Profile() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");
  useEffect(() => {
    const u = localStorage.getItem("user");
    const e = localStorage.getItem("email");
    if (!u) { router.push("/login"); return; }
    setName(u); setEmail(e || "");
  }, [router]);
  function save(e: React.FormEvent) {
    e.preventDefault();
    localStorage.setItem("user", name);
    localStorage.setItem("email", email);
    setMsg("Profile updated!");
  }
  return (
    <div style={{ maxWidth: 400, margin: "60px auto", padding: 24, background: "#111827", borderRadius: 16, border: "1px solid #1f2937" }}>
      <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 16 }}>Edit Profile</h1>
      <form onSubmit={save} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <input value={name} onChange={(e) => setName(e.target.value)} style={{ padding: 10, borderRadius: 8, border: "1px solid #374151", background: "#0a0a0f", color: "#fff" }} />
        <input value={email} onChange={(e) => setEmail(e.target.value)} style={{ padding: 10, borderRadius: 8, border: "1px solid #374151", background: "#0a0a0f", color: "#fff" }} />
        <button type="submit" style={{ background: "#1d5da0", color: "#fff", fontWeight: 600, padding: 10, borderRadius: 8, border: "none" }}>Save</button>
      </form>
      {msg && <p style={{ marginTop: 12, color: "#9ca3af" }}>{msg}</p>}
    </div>
  );
}
