import Link from "next/link";

export const metadata = { title: "Privacy Policy — EarnStack Academy" };

export default function PrivacyPage() {
  return (
    <div style={{ maxWidth: 800, margin: "0 auto", padding: "48px 20px 72px" }}>
      <h1 style={{ fontSize: 32, fontWeight: 800, color: "#0f172a", margin: "0 0 8px" }}>Privacy Policy</h1>
      <p style={{ color: "#64748b", fontSize: 14, margin: "0 0 24px" }}>Last updated: {new Date().getFullYear()}</p>

      <section style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: 20, fontWeight: 700, color: "#0f172a", margin: "0 0 8px" }}>1. Information We Collect</h2>
        <p style={{ color: "#475569", fontSize: 15, lineHeight: 1.7, margin: 0 }}>
          We collect information you provide when creating an account (name, email, password) and profile details you choose to add (country, bio, interests, hobbies, photo).
        </p>
      </section>

      <section style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: 20, fontWeight: 700, color: "#0f172a", margin: "0 0 8px" }}>2. How We Use Your Information</h2>
        <p style={{ color: "#475569", fontSize: 15, lineHeight: 1.7, margin: 0 }}>
          We use your information to provide and improve the learning experience, track your course progress, issue certificates, and communicate important updates.
        </p>
      </section>

      <section style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: 20, fontWeight: 700, color: "#0f172a", margin: "0 0 8px" }}>3. Data Storage</h2>
        <p style={{ color: "#475569", fontSize: 15, lineHeight: 1.7, margin: 0 }}>
          Your data is stored securely in our database. We do not sell your personal information to third parties.
        </p>
      </section>

      <section style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: 20, fontWeight: 700, color: "#0f172a", margin: "0 0 8px" }}>4. Cookies & Local Storage</h2>
        <p style={{ color: "#475569", fontSize: 15, lineHeight: 1.7, margin: 0 }}>
          We use local storage and cookies to keep you signed in and to remember your preferences (such as notification settings).
        </p>
      </section>

      <section style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: 20, fontWeight: 700, color: "#0f172a", margin: "0 0 8px" }}>5. Your Rights</h2>
        <p style={{ color: "#475569", fontSize: 15, lineHeight: 1.7, margin: 0 }}>
          You can update or delete your profile information at any time from your profile page. Contact us if you need help with your data.
        </p>
      </section>

      <section style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: 20, fontWeight: 700, color: "#0f172a", margin: "0 0 8px" }}>6. Contact</h2>
        <p style={{ color: "#475569", fontSize: 15, lineHeight: 1.7, margin: 0 }}>
          Questions about this policy? <Link href="/contact" style={{ color: "#153b65", fontWeight: 600 }}>Contact us</Link>.
        </p>
      </section>
    </div>
  );
}
