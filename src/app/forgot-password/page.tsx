"use client";
import { useState } from "react";
import Link from "next/link";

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

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    setSuccess(false);
    setLoading(true);
    try {
      const r = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const d = await r.json().catch(() => ({}));
      if (d.ok) {
setSuccess(true);
        setMsg(d.message || "If that email exists, a reset link has been sent.");
      } else {
        setSuccess(false);
        setMsg(d.error || "Something went wrong.");
      }
    } catch {
      setSuccess(false);
      setMsg("Could not reach the server.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ maxWidth: 480, margin: "80px auto", padding: "0 20px" }}>
      <h1 style={{ fontSize: 28, fontWeight: 800, color: "#0f172a", margin: "0 0 8px" }}>Forgot Password</h1>
      <p style={{ color: "#64748b", fontSize: 15, margin: "0 0 24px" }}>Enter your email and we'll generate a reset link.</p>

      <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <div>
          <label style={{ display: "block", fontSize: 14, fontWeight: 600, color: "#334155", marginBottom: 8 }}>Email</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required style={inputStyle} placeholder="you@example.com" />
        </div>
        <button type="submit" disabled={loading} style={{ background: "#153b65", color: "#fff", fontWeight: 700, fontSize: 15, padding: "12px 24px", borderRadius: 999, border: "none", cursor: loading ? "wait" : "pointer", opacity: loading ? 0.7 : 1 }} className="es-btn">
          {loading ? "Sending..." : "Send Reset Link"}
        </button>
      </form>

      {msg && (
        <p role={success ? "status" : "alert"} style={{ marginTop: 20, background: success ? "#ecfdf5" : "#fef2f2", border: `1px solid ${success ? "#a7f3d0" : "#fecaca"}`, color: success ? "#065f34" : "#b91c1c", fontWeight: 500, fontSize: 14, padding: "12px 16px", borderRadius: 12 }}>
          {msg}
        </p>
      )}

      <p style={{ marginTop: 24, fontSize: 14, color: "#64748b" }}>
        <Link href="/login" style={{ color: "#153b65", fontWeight: 600 }}>Back to Login</Link>
      </p>
    </div>
  );
}
