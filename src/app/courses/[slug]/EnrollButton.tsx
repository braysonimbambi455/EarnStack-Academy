"use client";
import { useEffect, useState } from "react";
import { userKey } from "@/lib/userStorage";

export default function EnrollButton({ slug, price }: { slug: string; price: number }) {
  const [state, setState] = useState<"checking" | "available" | "enrolled" | "login">("checking");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const email = localStorage.getItem("email");
    if (!email || !localStorage.getItem("user")) {
      setState("login");
      return;
    }
    fetch(`/api/enrollments?email=${encodeURIComponent(email)}`)
      .then((r) => r.json().catch(() => ({})))
      .then((d) => {
        if (Array.isArray(d.slugs) && d.slugs.includes(slug)) setState("enrolled");
        else setState("available");
      })
      .catch(() => setState("available"));
  }, [slug]);

  async function enroll() {
    const email = localStorage.getItem("email") || "";
    setBusy(true);
    setMsg("");
    try {
      const r = await fetch("/api/enrollments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, slug }),
      });
      const d = await r.json().catch(() => ({}));
      if (d.ok) {
        setState("enrolled");
        const current: string[] = JSON.parse(localStorage.getItem(userKey("enrolled")) || "[]");
        if (!current.includes(slug)) localStorage.setItem(userKey("enrolled"), JSON.stringify([...current, slug]));
      } else {
        setMsg(d.error || "Something went wrong. Please try again.");
      }
    } catch {
      setMsg("Could not reach the server. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  if (state === "checking") {
    return <span style={{ display: "inline-block", color: "#64748b", fontSize: 14, marginBottom: 24 }}>Checking enrollment…</span>;
  }

  if (state === "login") {
    return (
      <div style={{ marginBottom: 24 }}>
        <a href="/login" style={{ display: "inline-block", background: "#153b65", color: "#fff", fontWeight: 600, padding: "12px 24px", borderRadius: 10, textDecoration: "none" }}>
          Log in to Enroll{price > 0 ? ` $${price}` : " (Free)"}
        </a>
      </div>
    );
  }

  if (state === "enrolled") {
    return (
      <div style={{ marginBottom: 24, display: "flex", flexWrap: "wrap", alignItems: "center", gap: 14 }}>
        <span style={{ display: "inline-block", background: "#153b65", color: "#fff", fontWeight: 700, padding: "12px 24px", borderRadius: 10 }}>
          ✓ Enrolled
        </span>
        <a href="/dashboard" style={{ color: "#153b65", fontWeight: 700, fontSize: 14.5, textDecoration: "none" }}>Go to Dashboard →</a>
      </div>
    );
  }

  return (
    <div style={{ marginBottom: 24 }}>
      <button
        onClick={enroll}
        disabled={busy}
        style={{ display: "inline-block", background: "#153b65", color: "#fff", fontWeight: 600, fontSize: 15, padding: "12px 24px", borderRadius: 10, border: "none", cursor: busy ? "wait" : "pointer", fontFamily: "inherit", opacity: busy ? 0.7 : 1 }}
      >
        {busy ? "Enrolling..." : `Enroll Now ${price > 0 ? `$${price}` : "(Free)"}`}
      </button>
      {msg && <p role="alert" style={{ color: "#b91c1c", fontSize: 14, fontWeight: 500, marginTop: 12 }}>{msg}</p>}
    </div>
  );
}
