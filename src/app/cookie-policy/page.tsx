import Link from "next/link";

export const metadata = { title: "Cookie Policy — EarnStack Academy" };

export default function CookiePolicyPage() {
  return (
    <div style={{ maxWidth: 800, margin: "0 auto", padding: "48px 20px 72px" }}>
      <h1 style={{ fontSize: 32, fontWeight: 800, color: "#0f172a", margin: "0 0 8px" }}>Cookie Policy</h1>
      <p style={{ color: "#64748b", fontSize: 14, margin: "0 0 24px" }}>Last updated: {new Date().getFullYear()}</p>

      <section style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: 20, fontWeight: 700, color: "#0f172a", margin: "0 0 8px" }}>1. What We Store</h2>
        <p style={{ color: "#475569", fontSize: 15, lineHeight: 1.7, margin: 0 }}>
          EarnStack Academy uses cookies and browser local storage to keep you signed in (the <code>es_auth</code> cookie) and to remember your course progress, enrollments, and preferences.
        </p>
      </section>

      <section style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: 20, fontWeight: 700, color: "#0f172a", margin: "0 0 8px" }}>2. Essential vs. Non-Essential</h2>
        <p style={{ color: "#475569", fontSize: 15, lineHeight: 1.7, margin: 0 }}>
          The authentication cookie is essential for the platform to function. We do not use analytics or advertising cookies. Non-essential local-storage preferences (such as the cookie-consent choice) can be declined.
        </p>
      </section>

      <section style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: 20, fontWeight: 700, color: "#0f172a", margin: "0 0 8px" }}>3. Managing Cookies</h2>
        <p style={{ color: "#475569", fontSize: 15, lineHeight: 1.7, margin: 0 }}>
          You can clear cookies and local storage at any time through your browser settings. Declining the consent banner will prevent non-essential local-storage preferences from being saved.
        </p>
      </section>

      <section style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: 20, fontWeight: 700, color: "#0f172a", margin: "0 0 8px" }}>4. Contact</h2>
        <p style={{ color: "#475569", fontSize: 15, lineHeight: 1.7, margin: 0 }}>
          Questions about cookies? <Link href="/contact" style={{ color: "#153b65", fontWeight: 600 }}>Contact us</Link>.
        </p>
      </section>
    </div>
  );
}