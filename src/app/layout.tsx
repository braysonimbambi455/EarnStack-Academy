export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, background: "#f8fafc", color: "#0f172a", fontFamily: "Inter, system-ui, sans-serif", minHeight: "100vh" }}>
        <nav style={{ borderBottom: "1px solid #e2e8f0", background: "rgba(255,255,255,0.8)", backdropFilter: "blur(10px)", position: "sticky", top: 0, zIndex: 50 }}>
          <div style={{ maxWidth: 1200, margin: "0 auto", padding: "14px 20px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <a href="/" style={{ fontWeight: 800, fontSize: 22, color: "#6366f1", textDecoration: "none", letterSpacing: "-0.5px" }}>EarnStack</a>
            <div style={{ display: "flex", gap: 20, fontSize: 14, fontWeight: 500 }}>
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
