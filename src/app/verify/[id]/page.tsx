import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function VerifyPage({ params }: { params: { id: string } }) {
  const id = params.id;
  let cert: { id: string; issuedAt: Date; user: { fullName: string | null; name: string }; course: { title: string; slug: string } } | null = null;
  try {
    cert = await prisma.certificate.findUnique({
      where: { id },
      select: { id: true, issuedAt: true, user: { select: { fullName: true, name: true } }, course: { select: { title: true, slug: true } } },
    });
  } catch {
    cert = null;
  }

  if (!cert) {
    return (
      <div style={{ maxWidth: 700, margin: "0 auto", padding: "64px 20px", textAlign: "center" }}>
        <h1 style={{ fontSize: 28, fontWeight: 800, color: "#b91c1c", margin: "0 0 12px" }}>Certificate Not Found</h1>
        <p style={{ color: "#64748b", fontSize: 15 }}>No valid certificate matches this ID. The link may be invalid or expired.</p>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 700, margin: "0 auto", padding: "64px 20px", textAlign: "center" }}>
      <div style={{ display: "inline-block", background: "#ecfdf5", color: "#065f34", fontWeight: 700, fontSize: 13, padding: "6px 14px", borderRadius: 999, marginBottom: 20, border: "1px solid #a7f3d0" }}>
        ✓ Verified Certificate
      </div>
      <h1 style={{ fontSize: 28, fontWeight: 800, color: "#0f172a", margin: "0 0 8px" }}>EarnStack Academy Certificate</h1>
      <p style={{ color: "#64748b", fontSize: 15, margin: "0 0 24px" }}>This certificate is valid and authentic.</p>
      <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 16, padding: 28, textAlign: "left", maxWidth: 480, margin: "0 auto" }}>
        <p style={{ margin: "0 0 8px", fontSize: 14, color: "#64748b" }}>Recipient</p>
        <p style={{ margin: "0 0 16px", fontSize: 18, fontWeight: 700, color: "#0f172a" }}>{cert.user.fullName || cert.user.name}</p>
        <p style={{ margin: "0 0 8px", fontSize: 14, color: "#64748b" }}>Course</p>
        <p style={{ margin: "0 0 16px", fontSize: 18, fontWeight: 700, color: "#0f172a" }}>{cert.course.title}</p>
        <p style={{ margin: "0 0 8px", fontSize: 14, color: "#64748b" }}>Issued</p>
        <p style={{ margin: 0, fontSize: 16, color: "#0f172a" }}>{new Date(cert.issuedAt).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}</p>
        <p style={{ margin: "16px 0 0", fontSize: 12, color: "#94a3b8", fontFamily: "monospace" }}>ID: {cert.id}</p>
      </div>
      <a href={`/courses/${cert.course.slug}`} style={{ display: "inline-block", marginTop: 24, color: "#153b65", fontWeight: 700, textDecoration: "none" }}>View course →</a>
    </div>
  );
}