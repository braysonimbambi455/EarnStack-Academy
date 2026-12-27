"use client";
import { useState } from "react";
import { clearUserStorage } from "@/lib/userStorage";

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

export default function Signup() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [msg, setMsg] = useState("");
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    try {
      const r = await fetch("/api/signup", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, email, password }) });
      const d = await r.json().catch(() => ({}));
      if (d.ok) { clearUserStorage(); localStorage.setItem("user", name); localStorage.setItem("email", email); setMsg("Account created! You can now log in."); }
      else setMsg(d.error || "Something went wrong. Please try again.");
    } catch {
      setMsg("Could not reach the server. Please try again.");
    }
  }
  const isSuccess = msg === "Account created! You can now log in.";
  return (
    <div style={{ maxWidth: 420, margin: "40px auto", padding: "24px 16px", background: "#fff", borderRadius: 16, border: "1px solid #e2e8f0", boxShadow: "0 4px 12px rgba(0,0,0,0.05)" }} className="es-form-card">
      <h1 style={{ fontSize: 24, fontWeight: 800, color: "#0f172a", margin: "0 0 8px", letterSpacing: "-0.5px" }}>Sign Up</h1>
      <p style={{ color: "#64748b", fontSize: 14, margin: "0 0 24px" }}>Create your free EarnStack Academy account.</p>
      <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <div>
          <label htmlFor="signup-name" style={labelStyle}>Name</label>
          <input id="signup-name" type="text" autoComplete="name" required placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} style={inputStyle} />
        </div>
        <div>
          <label htmlFor="signup-email" style={labelStyle}>Email</label>
          <input id="signup-email" type="email" autoComplete="email" required placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} style={inputStyle} />
        </div>
        <div>
          <label htmlFor="signup-password" style={labelStyle}>Password</label>
          <div style={{ position: "relative" }}>
            <input id="signup-password" type={showPw ? "text" : "password"} autoComplete="new-password" required placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} style={{ ...inputStyle, paddingRight: 44 }} />
            <button type="button" onClick={() => setShowPw((v) => !v)} aria-label={showPw ? "Hide password" : "Show password"} style={{ position: "absolute", right: 8, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "#64748b", padding: 4, display: "flex", alignItems: "center" }}>
              {showPw ? (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" /><line x1="1" y1="1" x2="23" y2="23" /></svg>
              ) : (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></svg>
              )}
            </button>
          </div>
        </div>
        <button type="submit" style={{ background: "#153b65", color: "#fff", fontWeight: 700, fontSize: 16, padding: "12px 28px", borderRadius: 999, border: "none", cursor: "pointer", boxShadow: "0 10px 30px rgba(21,59,101,0.3)", fontFamily: "inherit" }}>Create Account</button>
      </form>
      {msg && (
        <p
          role={isSuccess ? "status" : "alert"}
          style={{
            marginTop: 16,
            background: isSuccess ? "#ecfdf5" : "#fef2f2",
            border: `1px solid ${isSuccess ? "#a7f3d0" : "#fecaca"}`,
            color: isSuccess ? "#065f34" : "#b91c1c",
            fontWeight: 500,
            fontSize: 14,
            padding: "12px 16px",
            borderRadius: 12,
          }}
        >
          {msg}
        </p>
      )}
      <p style={{ marginTop: 16, fontSize: 14, color: "#64748b", textAlign: "center" }}>Already have an account? <a href="/login" style={{ color: "#153b65", fontWeight: 600, textDecoration: "none" }}>Log in</a></p>
    </div>
  );
}
