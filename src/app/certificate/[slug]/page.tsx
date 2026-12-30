"use client";
import { useEffect, useState, useRef } from "react";
import { useRouter, useParams } from "next/navigation";

import { userKey } from "@/lib/userStorage";

export default function Certificate() {
  const router = useRouter();
  const params = useParams();
  const slug = params?.slug as string;
  const certRef = useRef<HTMLDivElement>(null);

  const [studentName, setStudentName] = useState("");
  const [courseTitle, setCourseTitle] = useState("");
  const [completedDate, setCompletedDate] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [certId, setCertId] = useState("");
  const [enrolled, setEnrolled] = useState(false);

  useEffect(() => {
    const email = localStorage.getItem("email") || "";
    if (!email) { router.push("/login"); return; }

    fetch(`/api/profile?email=${encodeURIComponent(email)}`)
      .then((r) => r.json().catch(() => ({})))
      .then((d) => {
        if (d.ok && d.profile) {
          setStudentName(d.profile.fullName || d.profile.name || "Student");
        }
      })
      .catch(() => {});

    fetch(`/api/courses/${slug}?email=${encodeURIComponent(email)}`)
      .then((r) => r.json().catch(() => ({})))
      .then((d) => {
        if (d.ok && d.course) {
          setCourseTitle(d.course.title);
          setEnrolled(!!d.enrolled);
          const total = d.course.modules.reduce((a: number, m: any) => a + m.lessons.length, 0);
          // Load progress from DB
          fetch(`/api/progress?courseId=${d.course.id}`)
            .then((r) => r.json().catch(() => ({})))
            .then((p) => {
              const completed = p.ok && Array.isArray(p.completed) ? p.completed.length : 0;
              if (total === 0 || completed < total) {
                setError("You have not completed this course yet. Finish all lessons to earn your certificate.");
              } else {
                const date = new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
                setCompletedDate(date);
                fetch("/api/certificate/issue", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ slug }),
                })
                  .then((r) => r.json().catch(() => ({})))
                  .then((cd) => { if (cd.ok && cd.certificateId) setCertId(cd.certificateId); })
                  .catch(() => {});
              }
            })
            .catch(() => {
              setError("You have not completed this course yet. Finish all lessons to earn your certificate.");
            });
        } else {
          setError("Course not found.");
        }
      })
      .catch(() => setError("Could not load course."))
      .finally(() => setLoading(false));
  }, [slug, router]);

  function download() {
    window.print();
  }

  if (loading) {
    return <div style={{ textAlign: "center", padding: 64, color: "#64748b" }}>Loading certificate…</div>;
  }

  if (error) {
    return (
      <div style={{ maxWidth: 600, margin: "64px auto", padding: "0 20px", textAlign: "center" }}>
        <h1 style={{ fontSize: 24, fontWeight: 800, color: "#0f172a", marginBottom: 12 }}>Certificate Not Available</h1>
        <p style={{ color: "#64748b", fontSize: 15, marginBottom: 24 }}>{error}</p>
        <a href={`/courses/${slug}`} style={{ display: "inline-block", background: "#153b65", color: "#fff", fontWeight: 700, fontSize: 14, padding: "10px 24px", borderRadius: 999, textDecoration: "none" }}>Back to Course</a>
      </div>
    );
  }

  return (
    <div style={{ padding: "32px 20px 80px" }}>
      <div style={{ maxWidth: 900, margin: "0 auto 24px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
        <a href={`/courses/${slug}`} style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "#fff", color: "#153b65", border: "1px solid #e2e8f0", fontWeight: 700, fontSize: 14, padding: "8px 16px", borderRadius: 999, textDecoration: "none" }} className="es-btn">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><line x1="19" y1="12" x2="5" y2="12" /><polyline points="12 19 5 12 12 5" /></svg>
          Back to Course
        </a>
        <button onClick={download} style={{ background: "#153b65", color: "#fff", fontWeight: 700, fontSize: 14, padding: "8px 20px", borderRadius: 999, border: "none", cursor: "pointer" }} className="es-btn">
          Download / Print Certificate
        </button>
      </div>

      <div ref={certRef} style={{
        maxWidth: 900,
        margin: "0 auto",
        background: "linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)",
        border: "2px solid #cba96d",
        borderRadius: 24,
        padding: "60px 40px",
        textAlign: "center",
        boxShadow: "0 20px 60px rgba(21,59,101,0.15)",
        position: "relative",
        overflow: "hidden",
      }}>
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 6, background: "linear-gradient(90deg, #153b65, #cba96d, #153b65)" }} />
        <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 6, background: "linear-gradient(90deg, #153b65, #cba96d, #153b65)" }} />

        <div style={{ display: "flex", justifyContent: "center", marginBottom: 20 }}>
          <img src="/logo.jpg" alt="EarnStack Academy" style={{ height: 64, width: "auto", borderRadius: 8 }} />
        </div>
        <p style={{ fontSize: 13, fontWeight: 700, letterSpacing: 3, color: "#cba96d", margin: "0 0 8px", textTransform: "uppercase" }}>EarnStack Academy</p>
        <h1 style={{ fontSize: 40, fontWeight: 800, color: "#153b65", margin: "0 0 8px", letterSpacing: "-1px" }}>Certificate of Completion</h1>
        <p style={{ fontSize: 15, color: "#64748b", margin: "0 0 32px" }}>This is to certify that</p>

        <p style={{ fontSize: 34, fontWeight: 800, color: "#0f172a", margin: "0 0 8px", fontFamily: "Georgia, serif", fontStyle: "italic" }}>{studentName}</p>
        <div style={{ width: 240, height: 2, background: "linear-gradient(90deg, transparent, #cba96d, transparent)", margin: "0 auto 24px" }} />

        <p style={{ fontSize: 15, color: "#64748b", margin: "0 0 8px" }}>has successfully completed the course</p>
        <p style={{ fontSize: 24, fontWeight: 700, color: "#153b65", margin: "0 0 32px" }}>{courseTitle}</p>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 40, flexWrap: "wrap", gap: 16 }}>
          <div style={{ textAlign: "left" }}>
            <p style={{ fontSize: 12, color: "#94a3b8", margin: "0 0 4px", fontWeight: 600, letterSpacing: 1 }}>DATE OF COMPLETION</p>
            <p style={{ fontSize: 14, fontWeight: 700, color: "#0f172a", margin: 0 }}>{completedDate}</p>
          </div>
          <div style={{ textAlign: "right" }}>
            <p style={{ fontSize: 12, color: "#94a3b8", margin: "0 0 4px", fontWeight: 600, letterSpacing: 1 }}>ISSUED BY</p>
            <p style={{ fontSize: 14, fontWeight: 700, color: "#0f172a", margin: 0 }}>EarnStack Academy</p>
          </div>
        </div>

        <div style={{ marginTop: 32, paddingTop: 20, borderTop: "1px solid #e2e8f0", display: "flex", alignItems: "center", gap: 18, flexWrap: "wrap" }}>
          <span style={{ fontSize: 12, color: "#94a3b8", fontWeight: 600, letterSpacing: 1 }}>CERTIFICATE ID</span>
          <span style={{ fontSize: 14, fontWeight: 700, color: "#0f172a" }}>{certId || "..."}</span>
          {certId && (
            <>
              <span style={{ fontSize: 12, color: "#94a3b8", fontWeight: 600 }}>·</span>
              <span style={{ fontSize: 12, fontWeight: 600, color: "#64748b" }}>Verify:</span>
              <a href={`https://www.credly.com/badges/${certId}`} target="_blank" rel="noopener noreferrer" style={{ fontSize: 13, color: "#153b65", fontWeight: 600, textDecoration: "none", whiteSpace: "nowrap" }}>{`https://www.credly.com/badges/${certId}`}</a>
            </>
          )}
        </div>
      </div>

      <style>{`
        @media print {
          body * { visibility: hidden; }
          [data-cert], [data-cert] * { visibility: visible; }
        }
      `}</style>
    </div>
  );
}
