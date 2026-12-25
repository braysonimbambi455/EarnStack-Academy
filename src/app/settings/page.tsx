"use client";
import { useEffect, useState } from "react";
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

const cardStyle: React.CSSProperties = {
  background: "#fff",
  border: "1px solid #e2e8f0",
  borderRadius: 16,
  boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
  padding: 24,
};

export default function Settings() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pwMsg, setPwMsg] = useState("");
  const [pwSuccess, setPwSuccess] = useState(false);
  const [saving, setSaving] = useState(false);

  const [notifCourseUpdates, setNotifCourseUpdates] = useState(true);
  const [notifQuizResults, setNotifQuizResults] = useState(true);
  const [notifMarketing, setNotifMarketing] = useState(false);

  useEffect(() => {
    const e = localStorage.getItem("email") || "";
    if (!e) { router.push("/login"); return; }
    setEmail(e);
    setName(localStorage.getItem("user") || "");
    try {
      const n = JSON.parse(localStorage.getItem("notifPrefs") || "{}");
      setNotifCourseUpdates(n.courseUpdates ?? true);
      setNotifQuizResults(n.quizResults ?? true);
      setNotifMarketing(n.marketing ?? false);
    } catch {}
  }, [router]);

  function saveNotifPrefs() {
    localStorage.setItem("notifPrefs", JSON.stringify({
      courseUpdates: notifCourseUpdates,
      quizResults: notifQuizResults,
      marketing: notifMarketing,
    }));
    setPwMsg("Notification preferences saved.");
    setPwSuccess(true);
  }

  async function changePassword(e: React.FormEvent) {
    e.preventDefault();
    setPwMsg("");
    setPwSuccess(false);
    if (newPassword !== confirmPassword) {
      setPwMsg("New passwords do not match.");
      return;
    }
    if (newPassword.length < 6) {
      setPwMsg("New password must be at least 6 characters.");
      return;
    }
    setSaving(true);
    try {
      const r = await fetch("/api/profile/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, currentPassword, newPassword }),
      });
      const d = await r.json().catch(() => ({}));
      if (d.ok) {
        setPwSuccess(true);
        setPwMsg("Password changed successfully.");
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
      } else {
        setPwSuccess(false);
        setPwMsg(d.error || "Could not change password.");
      }
    } catch {
      setPwSuccess(false);
      setPwMsg("Could not reach the server.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div style={{ maxWidth: 900, margin: "0 auto", padding: "32px 20px 80px" }}>
      <a href="/dashboard" style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "#fff", color: "#153b65", border: "1px solid #e2e8f0", fontWeight: 700, fontSize: 14, padding: "8px 16px", borderRadius: 999, textDecoration: "none", marginBottom: 20, boxShadow: "0 1px 2px rgba(0,0,0,0.03)" }} className="es-btn">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><line x1="19" y1="12" x2="5" y2="12" /><polyline points="12 19 5 12 12 5" /></svg>
        Back to Dashboard
      </a>
      <h1 style={{ fontSize: 30, fontWeight: 800, color: "#0f172a", margin: "0 0 8px" }}>Settings</h1>
      <p style={{ color: "#64748b", fontSize: 15, margin: "0 0 24px" }}>Manage your account, password, and notification preferences.</p>

      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        <section style={cardStyle}>
          <h2 style={{ fontSize: 20, fontWeight: 800, color: "#0f172a", margin: "0 0 16px" }}>Account</h2>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <div>
              <label style={labelStyle}>Name</label>
              <input value={name} readOnly style={{ ...inputStyle, background: "#f8fafc" }} />
            </div>
            <div>
              <label style={labelStyle}>Email</label>
              <input value={email} readOnly style={{ ...inputStyle, background: "#f8fafc" }} />
              <p style={{ fontSize: 12.5, color: "#94a3b8", margin: "6px 0 0" }}>To change your email, update it on your profile page.</p>
            </div>
            <a href="/profile" style={{ display: "inline-block", background: "#153b65", color: "#fff", fontWeight: 700, fontSize: 14, padding: "10px 20px", borderRadius: 999, textDecoration: "none", alignSelf: "flex-start" }} className="es-btn">Edit Profile</a>
          </div>
        </section>

        <section style={cardStyle}>
          <h2 style={{ fontSize: 20, fontWeight: 800, color: "#0f172a", margin: "0 0 16px" }}>Change Password</h2>
          <form onSubmit={changePassword} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div>
              <label style={labelStyle}>Current Password</label>
              <input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} style={inputStyle} required />
            </div>
            <div>
              <label style={labelStyle}>New Password</label>
              <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} style={inputStyle} required minLength={6} />
            </div>
            <div>
              <label style={labelStyle}>Confirm New Password</label>
              <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} style={inputStyle} required minLength={6} />
            </div>
            <button type="submit" disabled={saving} style={{ background: "#153b65", color: "#fff", fontWeight: 700, fontSize: 15, padding: "12px 24px", borderRadius: 999, border: "none", cursor: saving ? "wait" : "pointer", alignSelf: "flex-start", opacity: saving ? 0.7 : 1 }} className="es-btn">
              {saving ? "Changing..." : "Change Password"}
            </button>
            {pwMsg && (
              <p role={pwSuccess ? "status" : "alert"} style={{ background: pwSuccess ? "#ecfdf5" : "#fef2f2", border: `1px solid ${pwSuccess ? "#a7f3d0" : "#fecaca"}`, color: pwSuccess ? "#065f34" : "#b91c1c", fontWeight: 500, fontSize: 14, padding: "12px 16px", borderRadius: 12, margin: 0 }}>
                {pwMsg}
              </p>
            )}
          </form>
        </section>

        <section style={cardStyle}>
          <h2 style={{ fontSize: 20, fontWeight: 800, color: "#0f172a", margin: "0 0 16px" }}>Notification Preferences</h2>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <label style={{ display: "flex", alignItems: "center", gap: 12, cursor: "pointer" }}>
              <input type="checkbox" checked={notifCourseUpdates} onChange={(e) => setNotifCourseUpdates(e.target.checked)} style={{ width: 18, height: 18, accentColor: "#153b65" }} />
              <span style={{ fontSize: 14.5, color: "#0f172a", fontWeight: 600 }}>Course updates and new lessons</span>
            </label>
            <label style={{ display: "flex", alignItems: "center", gap: 12, cursor: "pointer" }}>
              <input type="checkbox" checked={notifQuizResults} onChange={(e) => setNotifQuizResults(e.target.checked)} style={{ width: 18, height: 18, accentColor: "#153b65" }} />
              <span style={{ fontSize: 14.5, color: "#0f172a", fontWeight: 600 }}>Quiz results and grading</span>
            </label>
            <label style={{ display: "flex", alignItems: "center", gap: 12, cursor: "pointer" }}>
              <input type="checkbox" checked={notifMarketing} onChange={(e) => setNotifMarketing(e.target.checked)} style={{ width: 18, height: 18, accentColor: "#153b65" }} />
              <span style={{ fontSize: 14.5, color: "#0f172a", fontWeight: 600 }}>Product updates and promotions</span>
            </label>
            <button type="button" onClick={saveNotifPrefs} style={{ background: "#153b65", color: "#fff", fontWeight: 700, fontSize: 14, padding: "10px 20px", borderRadius: 999, border: "none", cursor: "pointer", alignSelf: "flex-start" }} className="es-btn">
              Save Preferences
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
