"use client";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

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

const cardStyle = {
  background: "#fff",
  border: "1px solid #e2e8f0",
  borderRadius: 16,
};

function isAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  const admins = ["braydenimbambi200@gmail.com", "admin@test.local"];
  return admins.includes(email);
}

export default function UsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionMsg, setActionMsg] = useState("");

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setActionMsg("");
    try {
      const email = localStorage.getItem("email") || "";
      const r = await fetch(`/api/admin/users?email=${encodeURIComponent(email)}`);
      const d = await r.json().catch(() => ({}));
      if (d.ok) setUsers(d.users);
      else setActionMsg(d.error || "Could not load users.");
    } catch {
      setActionMsg("Could not reach the server.");
    } finally {
      setLoading(false);
    }
  }, []);

  const deleteUser = async (id: number, name: string) => {
    if (!window.confirm(`Delete user "${name}"? This will remove their account and all enrollments. This cannot be undone.`)) return;
    setActionMsg("");
    try {
      const email = localStorage.getItem("email") || "";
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
  };

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  return (
    <div style={{ paddingBottom: 72 }} className="es-section-pad">
      <section style={{ background: "linear-gradient(135deg,#0a284e,#1d5da0)", color: "#fff", padding: "36px 20px 64px" }} className="es-section-pad">
        <div style={{ maxWidth: 1200, margin: "0 auto" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", marginBottom: 20 }}>
            <a href="/admin" style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "rgba(255,255,255,0.12)", border: "1px solid rgba(255,255,255,0.35)", color: "#fff", fontWeight: 700, fontSize: 13.5, padding: "8px 16px", borderRadius: 999, textDecoration: "none" }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <line x1="5" y1="12" x2="19" y2="12" />
                <polyline points="12 5 5 12 12 19" />
              </svg>
              ← Back to Admin
            </a>
          </div>
          <p style={{ fontSize: 12, fontWeight: 700, letterSpacing: 2, color: "#cba96d", margin: "0 0 6px" }}>USER MANAGEMENT</p>
          <h1 style={{ fontSize: 34, fontWeight: 800, margin: "0 0 8px", letterSpacing: "-0.5px" }}>Manage Users</h1>
          <p style={{ fontSize: 15, color: "#cbd5e1", margin: 0 }}>View and delete registered users. Admin accounts cannot be deleted.</p>
        </div>
      </section>

      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "0 20px" }}>
        {actionMsg && (
          <p role="status" style={{ background: "#e9eef3", border: "1px solid #dbe4ee", color: "#153b65", fontWeight: 500, fontSize: 14, padding: "12px 16px", borderRadius: 12, marginBottom: 20 }}>
            {actionMsg}
          </p>
        )}
        <div style={{ ...cardStyle, padding: 0, overflow: "hidden" }}>
          <div style={{ padding: "20px 24px 8px" }}>
            <h2 style={{ fontSize: 20, fontWeight: 800, color: "#0f172a", margin: "0 0 6px" }}>Registered Users</h2>
            <p style={{ fontSize: 13.5, color: "#64748b", margin: 0 }}>All users on EarnStack Academy with enrollment counts.</p>
          </div>
          <div style={{ padding: "8px 24px 16px", display: "flex", justifyContent: "flex-end" }}>
            <button onClick={loadUsers} disabled={loading} style={{ background: "#e9eef3", color: "#153b65", fontWeight: 700, fontSize: 13, padding: "8px 14px", borderRadius: 999, border: "none", cursor: loading ? "wait" : "pointer", fontFamily: "inherit" }} className="es-btn">
              {loading ? "Loading…" : "Refresh Users"}
            </button>
          </div>
          {loading && (
            <div style={{ padding: "60px 24px", textAlign: "center", color: "#64748b", fontSize: 14 }}>
              Loading users…
            </div>
          )}
          {!loading && users.length === 0 && (
            <div style={{ padding: "60px 24px", textAlign: "center", color: "#64748b", fontSize: 14 }}>
              No users found.
            </div>
          )}
          {!loading && users.length > 0 && (
            <div style={{ borderTop: "1px solid #eef2f6" }}>
              {users.map((u) => (
                <div key={u.id} style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 12, padding: "18px 24px", borderBottom: "1px solid #eef2f6" }}>
                  <div style={{ minWidth: 0 }}>
                    <p style={{ fontSize: 15, fontWeight: 700, color: "#0f172a", margin: "0 0 3px" }}>{u.fullName || u.name}</p>
                    <p style={{ fontSize: 12.5, color: "#94a3b8", margin: 0 }}>
                      {u.email} · {u.country || "No country"} · {u.enrollmentsCount} enrollment{u.enrollmentsCount === 1 ? "" : "s"} · Joined {new Date(u.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <button
                    onClick={() => deleteUser(u.id, u.fullName || u.name)}
                    disabled={isAdminEmail(u.email)}
                    style={{
                      background: "#fff",
                      color: isAdminEmail(u.email) ? "#94a3b8" : "#b91c1c",
                      border: `1px solid ${isAdminEmail(u.email) ? "#cbd5e1" : "#fecaca"}`,
                      fontWeight: 700,
                      fontSize: 13,
                      padding: "8px 14px",
                      borderRadius: 999,
                      cursor: isAdminEmail(u.email) ? "not-allowed" : "pointer",
                      fontFamily: "inherit",
                    }}
                    className="es-btn"
                    title={isAdminEmail(u.email) ? "Cannot delete admin user" : "Delete user"}
                  >
                    {isAdminEmail(u.email) ? "Admin" : "Delete"}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
