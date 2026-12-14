"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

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
    <div style={{ maxWidth: 420, margin: "60px auto", padding: 32, background: "#fff", borderRadius: 16, border: "1px solid #e2e8f0", boxShadow: "0 4px 12px rgba(0,0,0,0.05)" }}>
      <h1 style={{ fontSize: 24, fontWeight: 800, color: "#0f172a", margin: "0 0 8px", letterSpacing: "-0.5px" }}>Log In</h1>
      <p style={{ color: "#64748b", fontSize: 14, margin: "0 0 24px" }}>Welcome back to EarnStack Academy.</p>
      <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <div>
          <label htmlFor="login-email" style={labelStyle}>Email</label>
          <input id="login-email" type="email" autoComplete="email" required placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} style={inputStyle} />
        </div>
        <div>
          <label htmlFor="login-password" style={labelStyle}>Password</label>
          <input id="login-password" type="password" autoComplete="current-password" required placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} style={inputStyle} />
        </div>
        <button type="submit" style={{ background: "#6366f1", color: "#fff", fontWeight: 700, fontSize: 16, padding: "12px 28px", borderRadius: 999, border: "none", cursor: "pointer", boxShadow: "0 10px 30px rgba(99,102,241,0.3)", fontFamily: "inherit" }}>Log In</button>
      </form>
      {msg && <p role="alert" style={{ marginTop: 16, background: "#fef2f2", border: "1px solid #fecaca", color: "#b91c1c", fontWeight: 500, fontSize: 14, padding: "12px 16px", borderRadius: 12 }}>{msg}</p>}
      <p style={{ marginTop: 16, fontSize: 14, color: "#64748b", textAlign: "center" }}>No account? <a href="/signup" style={{ color: "#6366f1", fontWeight: 600, textDecoration: "none" }}>Sign up</a></p>
    </div>
  );
}
