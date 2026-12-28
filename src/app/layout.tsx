import CookieBanner from "./CookieBanner";
import Navbar from "./Navbar";
import { DbProvider } from "@/components/db-provider";
import { DbStatusBanner } from "@/components/db-status-banner";

export const metadata = {
  icons: { icon: "/logo.jpg" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
<head>
    <script dangerouslySetInnerHTML={{ __html: `(function(){try{var t=localStorage.getItem('theme');var d=t==='dark'||(!t&&window.matchMedia('(prefers-color-scheme: dark)').matches);if(d)document.documentElement.classList.add('dark');}catch(e){}})();` }} />
    <style>
          {`
            @media (max-width: 640px) {
              .es-nav-links {
                position: fixed;
                inset: 0;
                background: rgba(245,244,242,0.97);
                backdrop-filter: blur(12px);
                z-index: 60;
                flex-direction: column !important;
                align-items: center !important;
                gap: 0 !important;
                padding-top: 80px !important;
                border-top: none !important;
                display: none !important;
                width: 100vw !important;
                height: 100vh !important;
                left: 0 !important;
                top: 0 !important;
              }
              .es-nav-links.es-open {
                display: flex !important;
              }
              .es-nav-links a {
                font-size: 18px !important;
                padding: 16px 0 !important;
                display: block !important;
                width: 100% !important;
                text-align: center !important;
                color: #475569 !important;
                text-decoration: none !important;
                border-bottom: 1px solid rgba(71,85,105,0.12) !important;
              }
              .es-hamburger {
                display: flex !important;
                flex-direction: column !important;
                gap: 5px !important;
                background: none !important;
                border: none !important;
                cursor: pointer !important;
                padding: 8px !important;
                z-index: 61 !important;
              }
              .es-hamburger span {
                display: block !important;
                width: 24px !important;
                height: 2px !important;
                background: #153b65 !important;
                border-radius: 2px !important;
                transition: transform 0.2s, opacity 0.2s !important;
              }
              .es-logo {
                height: 48px !important;
                width: auto !important;
              }
              .es-brand span {
                font-size: 18px !important;
              }
              .es-section-pad {
                padding-left: 16px !important;
                padding-right: 16px !important;
              }
              .es-h1 {
                font-size: clamp(24px, 8vw, 36px) !important;
                line-height: 1.2 !important;
              }
              .es-h2 {
                font-size: clamp(20px, 6vw, 28px) !important;
              }
              .es-grid-2, .es-grid-3, .es-grid-4 {
                grid-template-columns: 1fr !important;
              }
              .es-card-pad {
                padding: 16px !important;
              }
              .es-btn {
                width: 100% !important;
                text-align: center !important;
                box-sizing: border-box !important;
              }
              .es-avatar-lg {
                width: 64px !important;
                height: 64px !important;
                font-size: 22px !important;
                border-width: 2px !important;
              }
              .es-dash-avatar {
                width: 64px !important;
                height: 64px !important;
                border-width: 2px !important;
              }
              .es-dash-welcome h1 {
                font-size: 24px !important;
              }
              .es-stats-grid {
                grid-template-columns: repeat(2, 1fr) !important;
                gap: 12px !important;
              }
              .es-stat-card {
                padding: 14px 12px !important;
              }
              .es-stat-card p:first-child {
                font-size: 20px !important;
              }
              .es-course-card {
                grid-template-columns: 1fr !important;
              }
              .es-lesson-row {
                flex-direction: column !important;
                align-items: flex-start !important;
                gap: 8px !important;
              }
              .es-input {
                font-size: 16px !important;
              }
              .es-form-card {
                max-width: 100% !important;
                margin: 20px 16px !important;
                padding: 20px 16px !important;
              }
              .es-mb-20 { margin-bottom: 20px !important; }
              .es-text-center { text-align: center !important; }
              .es-hidden-mobile { display: none !important; }
              .es-block-mobile { display: block !important; }
              .es-flex-col-mobile { flex-direction: column !important; }
              .es-w-full-mobile { width: 100% !important; }
            }

            @media (min-width: 641px) {
              .es-hamburger {
                display: none !important;
              }
            }
          .dark body { background: #0f172a !important; color: #e2e8f0 !important; }
            .dark { --bg: #0f172a; --card: #1e293b; --text: #e2e8f0; --muted: #94a3b8; --border: #334155; }
            .dark nav { background: rgba(15,23,42,0.85) !important; border-color: #334155 !important; }
            .dark nav span, .dark nav a { color: #cbd5e1 !important; }
            .dark footer { background: #020617 !important; }
            .dark main { background: #0f172a; }
            .dark input, .dark textarea, .dark select { background: #1e293b !important; color: #e2e8f0 !important; border-color: #334155 !important; }
          `}
        </style>
      </head>
      <body style={{ margin: 0, background: "#f5f4f2", color: "#0f172a", fontFamily: "Inter, system-ui, sans-serif", minHeight: "100vh" }}>
        <DbProvider>
          <DbStatusBanner />
          <Navbar />
          <main>{children}</main>
          <CookieBanner />
          <footer style={{ background: "#153b65", color: "#cbd5e1", marginTop: 40 }}>
            <div style={{ maxWidth: 1200, margin: "0 auto", padding: "40px 20px 32px", display: "flex", flexWrap: "wrap", gap: 32, justifyContent: "space-between", alignItems: "flex-start" }}>
              <div style={{ maxWidth: 340 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
                  <img src="/logo.jpg" alt="EarnStack Academy" style={{ height: 36, width: "auto", borderRadius: 6 }} />
                  <span style={{ color: "#fff", fontWeight: 800, fontSize: 18, letterSpacing: "-0.3px" }}>EarnStack Academy</span>
                </div>
                <p style={{ fontSize: 14, lineHeight: 1.6, margin: 0, color: "#cbd5e1" }}>
                  Free, practical courses for everyone. Learn real-world skills, build projects, and earn with your craft.
                </p>
              </div>
              <div style={{ display: "flex", gap: 48, flexWrap: "wrap" }}>
                <div>
                  <p style={{ color: "#fff", fontWeight: 700, fontSize: 14, margin: "0 0 12px" }}>Learn</p>
                  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    <a href="/courses" style={{ color: "#cbd5e1", fontSize: 14, textDecoration: "none" }}>All Courses</a>
                    <a href="/search" style={{ color: "#cbd5e1", fontSize: 14, textDecoration: "none" }}>Search</a>
                    <a href="/dashboard" style={{ color: "#cbd5e1", fontSize: 14, textDecoration: "none" }}>Dashboard</a>
                  </div>
                </div>
                <div>
                  <p style={{ color: "#fff", fontWeight: 700, fontSize: 14, margin: "0 0 12px" }}>Company</p>
                  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    <a href="/about" style={{ color: "#cbd5e1", fontSize: 14, textDecoration: "none" }}>About</a>
                    <a href="/contact" style={{ color: "#cbd5e1", fontSize: 14, textDecoration: "none" }}>Contact</a>
                    <a href="/terms" style={{ color: "#cbd5e1", fontSize: 14, textDecoration: "none" }}>Terms</a>
                    <a href="/privacy" style={{ color: "#cbd5e1", fontSize: 14, textDecoration: "none" }}>Privacy</a>
                  </div>
                </div>
              </div>
            </div>
            <div style={{ borderTop: "1px solid rgba(255,255,255,0.12)", padding: "18px 20px", textAlign: "center", fontSize: 13, color: "#94a3b8" }}>
              © {new Date().getFullYear()} EarnStack Academy. All rights reserved.
            </div>
          </footer>
        </DbProvider>
      </body>
    </html>
  );
}
