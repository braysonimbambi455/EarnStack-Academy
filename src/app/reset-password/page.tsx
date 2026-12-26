"use client";
import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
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

function ResetForm() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get("token") || "";
  const [newPassword, setNewPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [msg, setMsg] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!token) {
      setMsg("Missing reset token. Please request a new reset link.");
      setSuccess(false);
    }
  }, [token]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    setSuccess(false);
    if (newPassword !== confirm) {
      setMsg("Passwords do not match.");
      return;
    }
    if (newPassword.length < 6) {
      setMsg("Password must be at least 6 characters.");
      return;
    }
    setLoading(true);
    try {
      const r = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, newPassword }),
      });
      const d = await r.json().catch(() => ({}));
      if (d.ok) {
        setSuccess(true);
        setMsg(d.message || "Password reset successfully.");
        setTimeout(() => router.push("/login"), 2000);
      } else {
        setSuccess(false);
        setMsg(d.error || "Could not reset password.");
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
      <h1 style={{ fontSize: 28, fontWeight: 800, color: "#0f172a", margin: "0 0 8px" }}>Reset Password</h1>
      <p style={{ color: "#64748b", fontSize: 15, margin: "0 0 24px" }}>Enter your new password below.</p>

      <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <div>
          <label style={{ display: "block", fontSize: 14, fontWeight: 600, color: "#334155", marginBottom: 8 }}>New Password</label>
          <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required minLength={6} style={inputStyle} />
        </div>
        <div>
          <label style={{ display: "block", fontSize: 14, fontWeight: 600, color: "#334155", marginBottom: 8 }}>Confirm Password</label>
          <input type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} required minLength={6} style={inputStyle} />
        </div>
        <button type="submit" disabled={loading || !token} style={{ background: "#153b65", color: "#fff", fontWeight: 700, fontSize: 15, padding: "12px 24px", borderRadius: 999, border: "none", cursor: loading ? "wait" : "pointer", opacity: loading ? 0.7 : 1 }} className="es-btn">
          {loading ? "Resetting..." : "Reset Password"}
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

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div style={{ textAlign: "center", padding: 64, color: "#64748b" }}>Loading…</div>}>
      <ResetForm />
    </Suspense>
  );
}
