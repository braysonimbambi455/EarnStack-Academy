"use client";
import { useEffect, useState } from "react";
import ThemeToggle from "./ThemeToggle";
import { getNotifications, markAllRead, unreadCount, type Notification } from "@/lib/notifications";
import { clearUserStorage } from "@/lib/userStorage";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);
  const [email, setEmail] = useState("");
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifs, setNotifs] = useState<Notification[]>([]);
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    const check = () => {
      const e = localStorage.getItem("email") || "";
      setLoggedIn(!!e);
      setEmail(e);
      if (e) { setNotifs(getNotifications(e)); setUnread(unreadCount(e)); }
    };
    check();
    window.addEventListener("storage", check);
    return () => window.removeEventListener("storage", check);
  }, []);

  const toggleMenu = () => setMenuOpen((prev) => !prev);
  const closeMenu = () => setMenuOpen(false);
  const logout = () => {
    clearUserStorage();
    document.cookie = "es_auth=; path=/; max-age=0";
    setLoggedIn(false);
    window.location.href = "/";
  };
  const openNotifs = () => {
    setNotifOpen((v) => !v);
    if (email && !notifOpen) { markAllRead(email); setUnread(0); setNotifs(getNotifications(email)); }
  };

  const baseLinks = ["Courses:/courses", "About:/about", "Contact:/contact"];
  const authLinks = loggedIn
    ? ["Dashboard:/dashboard", "Settings:/settings"]
    : ["Log In:/login", "Sign Up:/signup"];

  return (
    <nav style={{ borderBottom: "1px solid #e2e8f0", background: "rgba(245,244,242,0.85)", backdropFilter: "blur(10px)", position: "sticky", top: 0, zIndex: 50 }}>
      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "6px 20px", display: "flex", flexWrap: "nowrap", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
        <a href="/" aria-label="EarnStack Academy home" style={{ display: "flex", alignItems: "center", gap: 10, textDecoration: "none" }}>
          <img src="/logo.jpg" alt="EarnStack Academy logo" style={{ height: 72, width: "auto", display: "block", borderRadius: 8 }} className="es-logo" />
          <span style={{ fontWeight: 800, fontSize: 22, color: "#153b65", letterSpacing: "-0.5px" }} className="es-brand">EarnStack Academy</span>
        </a>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginLeft: "auto" }}>
          <button onClick={toggleMenu} className="es-hamburger" aria-label="Toggle menu" aria-expanded={menuOpen}>
            <span></span>
            <span></span>
            <span></span>
          </button>
          <div className={`es-nav-links ${menuOpen ? "es-open" : ""}`} style={{ display: "flex", gap: 20, fontSize: 14, fontWeight: 500, alignItems: "center" }}>
            {[...baseLinks].map((x) => {
              const [label, href] = x.split(":");
              return <a key={href} href={href} onClick={closeMenu} style={{ color: "#475569", textDecoration: "none" }}>{label}</a>;
            })}
            <ThemeToggle />
            {loggedIn && (
              <div style={{ position: "relative" }}>
                <button onClick={openNotifs} aria-label="Notifications" style={{ background: "none", border: "none", cursor: "pointer", fontSize: 18, position: "relative", padding: 4 }}>
                  🔔
                  {unread > 0 && <span style={{ position: "absolute", top: 0, right: 0, background: "#b91c1c", color: "#fff", fontSize: 10, fontWeight: 700, borderRadius: 999, padding: "1px 5px" }}>{unread}</span>}
                </button>
                {notifOpen && (
                  <div style={{ position: "absolute", right: 0, top: 36, width: 300, maxHeight: 360, overflowY: "auto", background: "#fff", border: "1px solid #e2e8f0", borderRadius: 12, boxShadow: "0 8px 24px rgba(0,0,0,0.12)", zIndex: 100, padding: 8 }}>
                    {notifs.length === 0 ? (
                      <p style={{ color: "#64748b", fontSize: 13, padding: 12, margin: 0 }}>No notifications yet.</p>
                    ) : notifs.map((n) => (
                      <div key={n.id} style={{ padding: 10, borderBottom: "1px solid #f1f5f9" }}>
                        <p style={{ margin: 0, fontWeight: 700, fontSize: 13, color: "#0f172a" }}>{n.title}</p>
                        <p style={{ margin: "2px 0 0", fontSize: 12, color: "#64748b" }}>{n.body}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
            {[...authLinks].map((x) => {
              const [label, href] = x.split(":");
              if (label === "Sign Up") {
                return (
                  <a
                    key={href}
                    href={href}
                    onClick={closeMenu}
                    style={{
                      background: "#153b65",
                      color: "#fff",
                      fontWeight: 700,
                      fontSize: 14,
                      padding: "8px 18px",
                      borderRadius: 999,
                      textDecoration: "none",
                      boxShadow: "0 4px 12px rgba(21,59,101,0.25)",
                    }}
                    className="es-btn"
                  >
                    {label}
                  </a>
                );
              }
              return <a key={href} href={href} onClick={closeMenu} style={{ color: "#475569", textDecoration: "none" }}>{label}</a>;
            })}
            {loggedIn && (
              <button onClick={logout} style={{ background: "none", border: "none", color: "#b91c1c", fontWeight: 600, fontSize: 14, cursor: "pointer", fontFamily: "inherit", padding: 0 }}>Log Out</button>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
