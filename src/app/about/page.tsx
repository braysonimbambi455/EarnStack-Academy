export default function About() {
  return (
    <div style={{ maxWidth: 1152, margin: "0 auto", padding: "48px 16px" }}>
      <h1 style={{ fontSize: 40, fontWeight: 800, marginBottom: 16, background: "linear-gradient(90deg,#34d399,#60a5fa)", WebkitBackgroundClip: "text", color: "transparent" }}>About EarnStack Academy</h1>
      <p style={{ color: "#9ca3af", fontSize: 18, lineHeight: 1.7, marginBottom: 32, maxWidth: 720 }}>We help developers learn real-world skills, earn money online, and market themselves. All courses are 100% free.</p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(300px,1fr))", gap: 24 }}>
        {[1,2,3].map((n) => (
          <div key={n} style={{ background: "#111827", borderRadius: 16, overflow: "hidden", border: "1px solid #1f2937" }}>
            <img src={`https://picsum.photos/seed/${n}00/400/220`} alt="team" style={{ width: "100%", height: 200, objectFit: "cover" }} />
            <div style={{ padding: 16 }}>
              <h3 style={{ fontWeight: 600, marginBottom: 4 }}>Our Mission #{n}</h3>
              <p style={{ color: "#9ca3af", fontSize: 14 }}>Empowering developers worldwide with free, practical education.</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
