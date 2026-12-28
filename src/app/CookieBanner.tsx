"use client";
import { useEffect, useState } from "react";

const KEY = "cookie-consent";

export default function CookieBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!localStorage.getItem(KEY)) setVisible(true);
  }, []);

  if (!visible) return null;

  function accept() {
    localStorage.setItem(KEY, "accepted");
    setVisible(false);
  }
  function decline() {
    localStorage.setItem(KEY, "declined");
    setVisible(false);
  }

  return (
    <div
      role="dialog"
      aria-label="Cookie consent"
      style={{
        position: "fixed",
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 100,
        background: "#0a284e",
        color: "#fff",
        padding: "16px 20px",
        display: "flex",
        flexWrap: "wrap",
        gap: 12,
        alignItems: "center",
        justifyContent: "space-between",
        boxShadow: "0 -4px 12px rgba(0,0,0,0.2)",
      }}
    >
      <p style={{ margin: 0, fontSize: 14, lineHeight: 1.5, flex: 1, minWidth: 260 }}>
        We use cookies and local storage to keep you signed in and remember your preferences. Read our{" "}
        <a href="/cookie-policy" style={{ color: "#cba96d", fontWeight: 600 }}>Cookie Policy</a>.
      </p>
      <div style={{ display: "flex", gap: 8 }}>
        <button
          onClick={decline}
          style={{ background: "transparent", color: "#fff", border: "1px solid rgba(255,255,255,0.4)", fontWeight: 600, fontSize: 13, padding: "8px 16px", borderRadius: 999, cursor: "pointer", fontFamily: "inherit" }}
        >
          Decline
        </button>
        <button
          onClick={accept}
          style={{ background: "#cba96d", color: "#0a284e", border: "none", fontWeight: 700, fontSize: 13, padding: "8px 16px", borderRadius: 999, cursor: "pointer", fontFamily: "inherit" }}
        >
          Accept
        </button>
      </div>
    </div>
  );
}