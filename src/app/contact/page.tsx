"use client";
import { useState } from "react";

const PHONE = "0790846942";
const WHATSAPP_URL =
  "https://wa.me/254790846942?text=Hello%20EarnStack%2C%20I%20need%20help%20with%20courses";

function DetailIcon({ children }: { children: React.ReactNode }) {
  return (
    <span
      style={{
        width: 44,
        height: 44,
        borderRadius: "50%",
        background: "rgba(203,169,109,0.18)",
        color: "#cba96d",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
      }}
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {children}
      </svg>
    </span>
  );
}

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

export default function Contact() {
  const [msg, setMsg] = useState("");

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMsg("Message sent! We'll get back to you.");
    e.currentTarget.reset();
  }

  return (
    <div>
      <section style={{ textAlign: "center", padding: "72px 20px 56px", background: "linear-gradient(135deg,#e9eef3,#f5f4f2)", borderBottom: "1px solid #e2e8f0" }} className="es-section-pad">
        <span style={{ display: "inline-block", background: "#fff", border: "1px solid #d8c5a2", color: "#153b65", fontWeight: 700, fontSize: 12, letterSpacing: 1.5, padding: "6px 14px", borderRadius: 999, marginBottom: 20 }}>
          GET IN TOUCH
        </span>
        <h1 style={{ fontSize: 48, fontWeight: 900, margin: 0, background: "linear-gradient(90deg,#153b65,#1d5da0)", WebkitBackgroundClip: "text", color: "transparent", letterSpacing: "-1.5px" }} className="es-h1">
          Contact Us
        </h1>
        <p style={{ color: "#475569", fontSize: 18, lineHeight: 1.6, maxWidth: 640, margin: "16px auto 0" }}>
          Questions about a course, your account, or learning with EarnStack? Reach out — we respond within hours.
        </p>
      </section>

      <section style={{ maxWidth: 1100, margin: "0 auto", padding: "56px 20px 80px" }} className="es-section-pad">
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(320px,1fr))", background: "#fff", border: "1px solid #e2e8f0", borderRadius: 32, overflow: "hidden", boxShadow: "0 20px 40px rgba(15,23,42,0.08)" }} className="es-grid-2">
          <div style={{ background: "#0a284e", color: "#fff", padding: "32px 24px" }}>
            <h2 style={{ fontSize: 30, fontWeight: 800, lineHeight: 1.25, margin: "0 0 16px", letterSpacing: "-0.5px" }}>
              Let&apos;s talk<br />learning &amp; earning
            </h2>
            <p style={{ color: "#cbd5e1", fontSize: 15, lineHeight: 1.7, margin: "0 0 8px" }}>
              Reach out for course questions, account help, or anything else — we respond within hours.
            </p>

            <div style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 28 }}>
              <DetailIcon>
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z" />
              </DetailIcon>
              <div>
                <p style={{ margin: 0, fontSize: 12, fontWeight: 700, letterSpacing: 1, color: "#94a3b8" }}>CALL US</p>
                <a href={`tel:${PHONE}`} style={{ color: "#cba96d", fontWeight: 600, fontSize: 16, textDecoration: "none" }}>{PHONE}</a>
              </div>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 24 }}>
              <DetailIcon>
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
              </DetailIcon>
              <div>
                <p style={{ margin: 0, fontSize: 12, fontWeight: 700, letterSpacing: 1, color: "#94a3b8" }}>RESPONSE TIME</p>
                <p style={{ margin: 0, fontWeight: 600, fontSize: 16 }}>Within hours, on business days</p>
              </div>
            </div>

            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              style={{ display: "inline-flex", alignItems: "center", gap: 10, background: "#25d366", color: "#fff", fontWeight: 700, fontSize: 15, textDecoration: "none", padding: "12px 24px", borderRadius: 999, marginTop: 36 }}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />
              </svg>
              Chat on WhatsApp
            </a>
            <p style={{ fontSize: 13, color: "#94a3b8", marginTop: 12 }}>Fast replies on WhatsApp</p>
          </div>

          <div style={{ padding: "32px 24px" }}>
            <h2 style={{ fontSize: 24, fontWeight: 800, color: "#0f172a", margin: "0 0 8px", letterSpacing: "-0.5px" }}>Send a message</h2>
            <p style={{ color: "#64748b", fontSize: 15, margin: "0 0 28px" }}>Fill out the form and we&apos;ll get back to you by email.</p>

            <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              <div>
                <label htmlFor="contact-name" style={labelStyle}>Full name</label>
                <input id="contact-name" name="name" type="text" autoComplete="name" placeholder="Your name" required style={inputStyle} />
              </div>
              <div>
                <label htmlFor="contact-email" style={labelStyle}>Email address</label>
                <input id="contact-email" name="email" type="email" autoComplete="email" placeholder="you@example.com" required style={inputStyle} />
              </div>
              <div>
                <label htmlFor="contact-message" style={labelStyle}>Message</label>
                <textarea id="contact-message" name="message" placeholder="Tell us how we can help..." rows={5} required style={{ ...inputStyle, resize: "vertical" }} />
              </div>
              <button
                type="submit"
                style={{ background: "#153b65", color: "#fff", fontWeight: 700, fontSize: 16, padding: "14px 28px", borderRadius: 999, border: "none", cursor: "pointer", boxShadow: "0 10px 30px rgba(21,59,101,0.3)", fontFamily: "inherit" }}
              >
                Send message →
              </button>
            </form>

            {msg && (
              <p role="status" style={{ marginTop: 20, background: "#e9eef3", border: "1px solid #c3d2e0", color: "#153b65", fontWeight: 500, fontSize: 14, padding: "12px 16px", borderRadius: 12 }}>
                {msg}
              </p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
