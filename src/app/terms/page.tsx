import Link from "next/link";

export const metadata = { title: "Terms of Service — EarnStack Academy" };

export default function TermsPage() {
  return (
    <div style={{ maxWidth: 800, margin: "0 auto", padding: "48px 20px 72px" }}>
      <h1 style={{ fontSize: 32, fontWeight: 800, color: "#0f172a", margin: "0 0 8px" }}>Terms of Service</h1>
      <p style={{ color: "#64748b", fontSize: 14, margin: "0 0 24px" }}>Last updated: {new Date().getFullYear()}</p>

      <section style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: 20, fontWeight: 700, color: "#0f172a", margin: "0 0 8px" }}>1. Acceptance of Terms</h2>
        <p style={{ color: "#475569", fontSize: 15, lineHeight: 1.7, margin: 0 }}>
          By accessing or using EarnStack Academy, you agree to be bound by these Terms of Service. If you do not agree, please do not use the platform.
        </p>
      </section>

      <section style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: 20, fontWeight: 700, color: "#0f172a", margin: "0 0 8px" }}>2. Use of the Platform</h2>
        <p style={{ color: "#475569", fontSize: 15, lineHeight: 1.7, margin: 0 }}>
          You may use EarnStack Academy for personal, non-commercial learning. You agree not to misuse the platform, attempt to gain unauthorized access, or interfere with other users' experience.
        </p>
      </section>

      <section style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: 20, fontWeight: 700, color: "#0f172a", margin: "0 0 8px" }}>3. Accounts</h2>
        <p style={{ color: "#475569", fontSize: 15, lineHeight: 1.7, margin: 0 }}>
          You are responsible for maintaining the confidentiality of your account credentials. You agree to provide accurate information when creating an account.
        </p>
      </section>

      <section style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: 20, fontWeight: 700, color: "#0f172a", margin: "0 0 8px" }}>4. Content & Certificates</h2>
        <p style={{ color: "#475569", fontSize: 15, lineHeight: 1.7, margin: 0 }}>
          Course content is provided for educational purposes. Certificates are issued upon course completion and reflect your progress on the platform.
        </p>
      </section>

      <section style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: 20, fontWeight: 700, color: "#0f172a", margin: "0 0 8px" }}>5. Limitation of Liability</h2>
        <p style={{ color: "#475569", fontSize: 15, lineHeight: 1.7, margin: 0 }}>
          EarnStack Academy is provided "as is" without warranties of any kind. We are not liable for any damages arising from your use of the platform.
        </p>
      </section>

      <section style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: 20, fontWeight: 700, color: "#0f172a", margin: "0 0 8px" }}>6. Contact</h2>
        <p style={{ color: "#475569", fontSize: 15, lineHeight: 1.7, margin: 0 }}>
          Questions about these terms? <Link href="/contact" style={{ color: "#153b65", fontWeight: 600 }}>Contact us</Link>.
        </p>
      </section>
    </div>
  );
}
