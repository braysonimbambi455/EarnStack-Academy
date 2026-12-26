"use client";
import { useEffect, useState } from "react";

export default function ThemeToggle() {
  const [dark, setDark] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const stored = localStorage.getItem("theme");
    const isDark = stored === "dark" || (!stored && window.matchMedia("(prefers-color-scheme: dark)").matches);
    setDark(isDark);
    document.documentElement.classList.toggle("dark", isDark);
  }, []);

  function toggle() {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("theme", next ? "dark" : "light");
  }

  if (!mounted) return null;

  return (
    <button
      onClick={toggle}
      aria-label="Toggle dark mode"
      style={{
        background: "none",
        border: "1px solid #e2e8f0",
        color: "#475569",
        fontWeight: 600,
        fontSize: 13,
        padding: "6px 12px",
        borderRadius: 999,
        cursor: "pointer",
        fontFamily: "inherit",
      }}
      className="es-btn"
    >
      {dark ? "☀ Light" : "🌙 Dark"}
    </button>
  );
}
