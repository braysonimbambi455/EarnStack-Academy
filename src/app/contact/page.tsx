"use client";
import { useState } from "react";
export default function Contact() {
  const [msg, setMsg] = useState("");
  function submit(e: React.FormEvent) { e.preventDefault(); setMsg("Message sent! We'll get back to you."); }
  return (
    <div style={{ maxWidth: 768, margin: "0 auto", padding: "48px 16px" }}>
      <h1 style={{ fontSize: 32, fontWeight: 700, marginBottom: 8 }}>Contact Us</h1>
      <p style={{ color: "#9ca3af", marginBottom: 24 }}>Support phone: <strong style={{ color: "#34d399" }}>0790846942</strong></p>
      <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: 12, background: "#111827", padding: 24, borderRadius: 16, border: "1px solid #1f2937" }}>
        <input placeholder="Name" style={{ padding: 10, borderRadius: 8, border: "1px solid #374151", background: "#0a0a0f", color: "#fff" }} />
        <input placeholder="Email" style={{ padding: 10, borderRadius: 8, border: "1px solid #374151", background: "#0a0a0f", color: "#fff" }} />
        <textarea placeholder="Message" rows={4} style={{ padding: 10, borderRadius: 8, border: "1px solid #374151", background: "#0a0a0f", color: "#fff" }} />
        <button type="submit" style={{ background: "#34d399", color: "#000", fontWeight: 600, padding: 10, borderRadius: 8, border: "none" }}>Send</button>
      </form>
      {msg && <p style={{ marginTop: 12, color: "#9ca3af" }}>{msg}</p>}
    </div>
  );
}
