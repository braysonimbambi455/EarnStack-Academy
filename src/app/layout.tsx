export const metadata = {
  icons: { icon: "/logo.jpg" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, background: "#f5f4f2", color: "#0f172a", fontFamily: "Inter, system-ui, sans-serif", minHeight: "100vh" }}>
        <nav style={{ borderBottom: "1px solid #e2e8f0", background: "rgba(245,244,242,0.85)", backdropFilter: "blur(10px)", position: "sticky", top: 0, zIndex: 50 }}>
          <div style={{ maxWidth: 1200, margin: "0 auto", padding: "6px 20px", display: "flex", flexWrap: "wrap", rowGap: 8, alignItems: "center", justifyContent: "space-between" }}>
            <a href="/" aria-label="EarnStack Academy home" style={{ display: "flex", alignItems: "center", gap: 10, textDecoration: "none" }}>
              <img src="/logo.jpg" alt="EarnStack Academy logo" style={{ height: 72, width: "auto", display: "block", borderRadius: 8 }} />
              <span style={{ fontWeight: 800, fontSize: 22, color: "#153b65", letterSpacing: "-0.5px" }}>EarnStack Academy</span>
            </a>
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
