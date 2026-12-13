"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const r = await fetch("/api/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) });
    const d = await r.json();
    if (d.ok) { localStorage.setItem("user", d.name); localStorage.setItem("email", email); router.push("/dashboard"); }
    else setMsg(d.error);
  }
  return (
    <div style={{ maxWidth: 400, margin: "60px auto", padding: 24, background: "#111827", borderRadius: 16, border: "1px solid #1f2937" }}>
      <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 16 }}>Log In</h1>
      <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <input placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} style={{ padding: 10, borderRadius: 8, border: "1px solid #374151", background: "#0a0a0f", color: "#fff" }} />
        <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} style={{ padding: 10, borderRadius: 8, border: "1px solid #374151", background: "#0a0a0f", color: "#fff" }} />
        <button type="submit" style={{ background: "#34d399", color: "#000", fontWeight: 600, padding: 10, borderRadius: 8, border: "none" }}>Log In</button>
      </form>
      {msg && <p style={{ marginTop: 12, color: "#9ca3af" }}>{msg}</p>}
      <p style={{ marginTop: 12, fontSize: 13, color: "#6b7280" }}>No account? <a href="/signup" style={{ color: "#34d399" }}>Sign up</a></p>
    </div>
  );
}
