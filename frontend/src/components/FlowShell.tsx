import type { ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@500;600&family=IBM+Plex+Sans:wght@400;500;600;700&display=swap');
.fx{min-height:100vh;background:#f8fafc;color:#0f172a;font-family:'IBM Plex Sans',sans-serif;line-height:1.5;padding-bottom:120px}
.fx button{font-family:inherit;cursor:pointer}
.fx-nav{display:flex;justify-content:space-between;align-items:center;padding:12px 20px;background:#fff;border-bottom:1px solid #cbd5e1}
.fx-brand{font-weight:700;font-size:20px}
.fx-ghost{min-height:44px;padding:0 14px;border:1px solid #64748b;border-radius:8px;background:#fff;font-weight:600}
.fx-ghost:hover{background:#f1f5f9}
.fx-wrap{max-width:760px;margin:auto;padding:28px 20px 0}
.fx-mono{font-family:'IBM Plex Mono',monospace;font-size:13px;font-weight:600;color:#475569}
.fx-steps{display:flex;align-items:center;margin:8px 0 28px}
.fx-dot{width:34px;height:34px;flex:none;border-radius:50%;display:grid;place-items:center;font-weight:700;font-size:14px;background:#e2e8f0;color:#334155;transition:background .5s,color .5s,transform .5s}
.fx-dot.on{background:#1d4ed8;color:#fff;transform:scale(1.1)}
.fx-dot.done{background:#166534;color:#fff}
.fx-line{flex:1;height:4px;background:#e2e8f0;border-radius:9px;overflow:hidden;margin:0 6px}
.fx-line i{display:block;height:100%;width:0;background:#166534;transition:width .7s cubic-bezier(.65,0,.35,1)}
.fx-line.on i{width:100%}
.fx-labels{display:flex;justify-content:space-between;margin:-18px 0 28px;color:#475569;font-size:13px;font-weight:500}
.fx h1{font-size:clamp(28px,4.5vw,38px);font-weight:700;letter-spacing:-.02em;line-height:1.15}
.fx h2{font-size:15px;font-weight:600;margin:28px 0 12px}
.fx-in{animation:fx-in .6s cubic-bezier(.22,1,.36,1) both}
@keyframes fx-in{from{opacity:0;transform:translateY(24px)}}
.fx-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:12px}
.fx-opt{position:relative;text-align:left;min-height:64px;padding:14px 16px 14px 20px;background:#fff;border:1.5px solid #cbd5e1;border-radius:12px;font-weight:600;font-size:16px;color:#0f172a;transition:transform .25s ease,border-color .25s,box-shadow .25s,background .25s}
.fx-opt:hover{transform:translateY(-3px);border-color:#1d4ed8;box-shadow:0 8px 20px rgba(29,78,216,.12)}
.fx-opt::before{content:"";position:absolute;left:0;top:10px;bottom:10px;width:5px;border-radius:0 5px 5px 0;background:var(--c,#94a3b8)}
.fx-opt.sel{border-color:#1d4ed8;background:#eff6ff;box-shadow:0 0 0 3px rgba(29,78,216,.25)}
.fx-opt small{display:block;font-weight:400;color:#475569;font-size:13px}
.fx-bar{position:fixed;left:0;right:0;bottom:0;background:#fff;border-top:1px solid #cbd5e1;padding:12px 20px;z-index:5}
.fx-bar>div{max-width:760px;margin:auto;display:flex;justify-content:space-between;align-items:center;gap:16px}
.fx-cta{min-height:48px;padding:0 28px;border-radius:8px;border:0;background:#1d4ed8;color:#fff;font-weight:600;font-size:16px;transition:background .25s,transform .15s,opacity .25s}
.fx-cta:hover:not(:disabled){background:#1e40af}.fx-cta:active:not(:disabled){transform:scale(.97)}
.fx-cta:disabled{background:#94a3b8;cursor:not-allowed}
.fx-err{background:#fee2e2;color:#991b1b;border-radius:8px;padding:12px 14px;margin-top:20px;font-weight:500}
.fx-card{background:#fff;border:1px solid #cbd5e1;border-radius:16px;overflow:hidden}
`;

export default function FlowShell({ step, backTo, children }: { step: 1 | 2 | 3 | 4; backTo: string; children: ReactNode }) {
  const navigate = useNavigate();
  return (
    <div className="fx">
      <style>{CSS}</style>
      <header className="fx-nav">
        <Link to="/dashboard" className="fx-brand">CET_CELL</Link>
        <button className="fx-ghost" onClick={() => navigate("/dashboard")}>Dashboard</button>
      </header>
      <div className="fx-wrap">
        <button className="fx-ghost" style={{ border: 0, background: "none", padding: 0, color: "#1d4ed8" }} onClick={() => navigate(backTo)}>← Back</button>
        <div className="fx-steps" style={{ marginTop: 20 }} role="img" aria-label={`Step ${step} of 4`}>
          {[1, 2, 3, 4].map((n) => (
            <span key={n} style={{ display: "contents" }}>
              {n > 1 && <span className={`fx-line${step >= n ? " on" : ""}`}><i /></span>}
              <span className={`fx-dot${step === n ? " on" : step > n ? " done" : ""}`}>{step > n ? "✓" : n}</span>
            </span>
          ))}
        </div>
        <div className="fx-labels" aria-hidden="true"><span>Class</span><span>Subject</span><span>Topic</span><span>Start</span></div>
        {children}
      </div>
    </div>
  );
}
