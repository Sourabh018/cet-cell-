import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: 20, textAlign: "center", color: "#f8fafc", fontFamily: "'IBM Plex Sans',sans-serif", background: "radial-gradient(800px 500px at 85% 0,#1e3a8a,#0b1220 70%)" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;600;700&display=swap');@keyframes nf{from{opacity:0;transform:translateY(24px)}}.nf>*{animation:nf .7s both}.nf>*:nth-child(2){animation-delay:.12s}.nf>*:nth-child(3){animation-delay:.24s}`}</style>
      <div className="nf">
        <p style={{ fontSize: "clamp(88px,20vw,170px)", fontWeight: 700, lineHeight: 1, color: "#fbbf24" }}>404</p>
        <h1 style={{ fontSize: 28, fontWeight: 700, margin: "8px 0" }}>This page does not exist.</h1>
        <p style={{ color: "#cbd5e1", marginBottom: 24 }}>Like an unattempted question, there is nothing here to score.</p>
        <Link to="/dashboard" style={{ display: "inline-flex", alignItems: "center", minHeight: 48, padding: "0 24px", borderRadius: 8, background: "#fbbf24", color: "#0b1220", fontWeight: 600 }}>Go to dashboard</Link>
      </div>
    </div>
  );
}
