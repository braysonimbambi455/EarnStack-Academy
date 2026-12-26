"use client";
import { useEffect, useState } from "react";
import ThemeToggle from "./ThemeToggle";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);

  useEffect(() => {
    const check = () => setLoggedIn(!!localStorage.getItem("email"));
    check();
    window.addEventListener("storage", check);
    return () => window.removeEventListener("storage", check);
  }, []);

  const toggleMenu = () => setMenuOpen((prev) => !prev);
  const closeMenu = () => setMenuOpen(false);
  const logout = () => {
    localStorage.removeItem("email");
    localStorage.removeItem("user");
    localStorage.removeItem("avatar");
    setLoggedIn(false);
    window.location.href = "/";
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
