export const metadata = {
  icons: { icon: "/logo.jpg" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <style>
          {`
            @media (max-width: 640px) {
              .es-nav-links {
                flex-direction: column !important;
                align-items: flex-start !important;
                gap: 10px !important;
                padding-top: 10px !important;
                border-top: 1px solid rgba(71,85,105,0.2) !important;
              }
              .es-nav-links a {
                font-size: 15px !important;
                padding: 6px 0 !important;
                display: block !important;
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
          `}
        </style>
      </head>
      <body style={{ margin: 0, background: "#f5f4f2", color: "#0f172a", fontFamily: "Inter, system-ui, sans-serif", minHeight: "100vh" }}>
        <nav style={{ borderBottom: "1px solid #e2e8f0", background: "rgba(245,244,242,0.85)", backdropFilter: "blur(10px)", position: "sticky", top: 0, zIndex: 50 }}>
          <div style={{ maxWidth: 1200, margin: "0 auto", padding: "6px 20px", display: "flex", flexWrap: "wrap", rowGap: 8, alignItems: "center", justifyContent: "space-between" }}>
            <a href="/" aria-label="EarnStack Academy home" style={{ display: "flex", alignItems: "center", gap: 10, textDecoration: "none" }}>
              <img src="/logo.jpg" alt="EarnStack Academy logo" style={{ height: 72, width: "auto", display: "block", borderRadius: 8 }} className="es-logo" />
              <span style={{ fontWeight: 800, fontSize: 22, color: "#153b65", letterSpacing: "-0.5px" }} className="es-brand">EarnStack Academy</span>
            </a>
            <div className="es-nav-links" style={{ display: "flex", gap: 20, fontSize: 14, fontWeight: 500 }}>
              {["Courses:/courses","About:/about","Contact:/contact","Dashboard:/dashboard","Sign Up:/signup","Log In:/login"].map((x) => {
                const [label, href] = x.split(":");
                return <a key={href} href={href} style={{ color: "#475569", textDecoration: "none" }}>{label}</a>;
              })}
            </div>
          </div>
        </nav>
        <main>{children}</main>
      </body>
    </html>
  );
}
