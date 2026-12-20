import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { pickQuestions } from "./quizBank";

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@500;600&family=IBM+Plex+Sans:wght@400;500;600;700&display=swap');
.lp{min-height:100vh;background:#f8fafc;color:#0f172a;font-family:'IBM Plex Sans',sans-serif;line-height:1.55}
.lp-dark{background:#0f172a;color:#f8fafc}
.lp h1,.lp h2{font-weight:700;letter-spacing:-.02em}
.lp-w{max-width:1080px;margin:auto;padding-left:20px;padding-right:20px}
.lp-mono{font-family:'IBM Plex Mono',monospace;font-size:14px;font-weight:600}
.lp-btn{display:inline-flex;align-items:center;justify-content:center;min-height:48px;padding:0 24px;border-radius:8px;background:#1d4ed8;color:#fff;font-weight:600}
.lp-btn:hover{background:#1e40af}
.lp-hero{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr));gap:48px;align-items:center;padding-top:40px;padding-bottom:64px}
.lp h1{font-size:clamp(36px,5vw,56px);line-height:1.1}
.lp-card{background:#fff;color:#0f172a;border-radius:12px;overflow:hidden}
.lp-head{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:12px 24px;background:#e2e8f0}
.lp-num{width:32px;height:32px;display:grid;place-items:center;border-radius:6px;border:1px solid #64748b;background:#fff}
.lp-q{font-size:19px;font-weight:600;margin-bottom:8px}
.lp-opt{display:flex;gap:12px;align-items:center;width:100%;min-height:52px;margin-top:10px;padding:8px 14px;text-align:left;border:1px solid #94a3b8;border-radius:8px}
.lp-opt:not(:disabled):hover{border-color:#1d4ed8;background:#eff6ff}
.lp-subs{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:20px;padding-top:56px;padding-bottom:64px}
.lp-sub{background:#fff;border:1px solid #cbd5e1;border-top:4px solid #1d4ed8;border-radius:8px;padding:24px}
.lp-sub p{color:#334155}
.lp{overflow-x:hidden}
.lp-dark{background:radial-gradient(900px 500px at 85% 0,#1e3a8a,#0b1220 70%);position:relative;overflow:hidden}
.lp-hero{min-height:calc(100vh - 80px);position:relative}
.lp-hero>*{animation:up .8s both}.lp-hero>*+*{animation-delay:.2s}
.lp-gold{color:#fbbf24}
.lp-cta{background:#fbbf24;color:#0b1220}.lp-cta:hover{background:#fcd34d}
@keyframes up{from{opacity:0;transform:translateY(40px)}}
.lp-tick{background:#fbbf24;color:#0b1220;overflow:hidden;white-space:nowrap;padding:14px 0}
.lp-tick div{display:inline-block;animation:run 30s linear infinite}
@keyframes run{to{transform:translateX(-50%)}}
.rv{opacity:0;transform:translateY(60px) scale(.97);transition:opacity .7s,transform .7s}
.rv.in{opacity:1;transform:none}
.lp-big{font-size:clamp(34px,7vw,76px);font-weight:700;line-height:1.12;letter-spacing:-.02em;padding:14vh 0}
.lp-step{position:sticky;background:#fff;border:1px solid #cbd5e1;border-radius:16px;padding:32px;margin-bottom:24px;min-height:220px;box-shadow:0 -8px 30px rgba(15,23,42,.1)}
.lp-band{background:#0b1220;color:#f8fafc;padding:80px 0;text-align:center}
.lp-bar{position:fixed;top:0;left:0;height:4px;width:100%;background:#fbbf24;transform-origin:left;transform:scaleX(0);z-index:20}
@supports (animation-timeline:scroll()){.lp-bar{animation:grow linear;animation-timeline:scroll()}}
@keyframes grow{to{transform:scaleX(1)}}
`;

export default function LandingPage() {
  const [n, setN] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  const [hits, setHits] = useState<boolean[]>([]);
  const [QS, setQS] = useState(pickQuestions);
  const [daily, setDaily] = useState(30);
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && e.target.classList.add("in")), { threshold: 0.15 });
    document.querySelectorAll(".rv").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  const done = n === QS.length;
  const q = QS[n];
  const score = hits.filter(Boolean).length;

  const choose = (i: number) => { setPick(i); setHits([...hits, i === q.a]); };
  const next = () => { setN(n + 1); setPick(null); };

  return (
    <div className="lp">
      <style>{CSS}</style>
      <div className="lp-bar" />
      <header className="lp-dark">
      <nav className="lp-w flex justify-between items-center py-4">
        <span className="text-xl font-bold">CET_CELL</span>
        <Link to="/login" className="font-semibold min-h-[44px] flex items-center">Sign in</Link>
      </nav>
        <section className="lp-w lp-hero">
          <div>
            <p className="lp-mono mb-3" style={{ color: "#93c5fd" }}>MHT-CET · Std 11 and 12</p>
            <h1>Your seat is decided <span className="lp-gold">before exam day.</span></h1>
            <p className="text-lg my-6 max-w-md" style={{ color: "#cbd5e1" }}>It is decided on the ordinary evenings when you choose to solve one more. Start with these three.</p>
            <Link to="/register" className="lp-btn lp-cta">Start practising free</Link>
          </div>

          <div className="lp-card" aria-live="polite">
            <div className="lp-head">
              <span className="lp-mono">{done ? "Result" : q.sub}</span>
              <span className="flex gap-2">
                {QS.map((x, i) => (
                  <span key={x.sub} className="lp-num lp-mono" style={i < hits.length ? { background: hits[i] ? "#166534" : "#b91c1c", color: "#fff" } : i === n ? { borderColor: "#1d4ed8", borderWidth: 2 } : undefined}>{i + 1}</span>
                ))}
              </span>
            </div>
            <div className="p-6">
            {done ? (
              <div className="text-center py-6">
                <p className="text-6xl font-bold">{score}/3</p>
                <p className="text-lg font-semibold my-4">{score === 3 ? "Clean sweep. Try a harder set." : "Good start. Find out which chapter needs work."}</p>
                <Link to="/register" className="lp-btn">Keep going</Link>
                <button className="block mx-auto mt-5 underline min-h-[44px]" onClick={() => { setQS(pickQuestions()); setN(0); setHits([]); }}>Try three new ones</button>
              </div>
            ) : (
              <>
                <p className="lp-q">{q.q}</p>
                {q.o.map((o, i) => (
                  <button key={o} className="lp-opt" disabled={pick !== null} onClick={() => choose(i)}
                    style={pick === null ? undefined : i === q.a ? { borderColor: "#166534", background: "#dcfce7" } : i === pick ? { borderColor: "#b91c1c", background: "#fee2e2" } : undefined}>
                    <span className="lp-mono">{"ABCD"[i]}</span>{o}
                  </button>
                ))}
                {pick !== null && (
                  <div className="mt-4">
                    <p className="font-semibold mb-4">{pick === q.a ? "Correct! " : "Not this time. "}{q.why}</p>
                    <button className="lp-btn w-full" onClick={next}>{n === 2 ? "See my score" : "Next question"}</button>
                  </div>
                )}
              </>
            )}
            </div>
          </div>
        </section>
      </header>

      <div className="lp-tick" aria-hidden="true">
        <div className="lp-mono">{"F = ma  ·  PV = nRT  ·  ∫eˣ dx = eˣ + C  ·  E = hν  ·  sin²θ + cos²θ = 1  ·  V = IR  ·  ".repeat(6)}</div>
      </div>

      <main>
        <section className="lp-w">
          <p className="lp-big rv">Reading a solution feels like learning. <span style={{ color: "#1d4ed8" }}>Solving it yourself is learning.</span></p>

          <h2 className="text-3xl mb-8 rv">The practice loop</h2>
          <div>
            {[
              ["1. Attempt", "Pick a chapter. Commit to an answer before you look. A wrong guess teaches more than a skipped question."],
              ["2. Face the mistake", "Read why you were wrong. Write that one line in your notebook."],
              ["3. Repeat under time", "50 questions, 90 minutes, auto-submit. Practise staying calm while the clock runs."],
              ["4. Fix the weakest topic", "Check topic-wise accuracy and go back to the lowest one first."],
            ].map(([t, d], i) => (
              <div key={t} className="lp-step" style={{ top: 24 + i * 18 }}>
                <h3 className="text-2xl font-bold mb-3">{t}</h3>
                <p className="text-lg max-w-xl" style={{ color: "#334155" }}>{d}</p>
              </div>
            ))}
          </div>

          <p className="lp-big rv">Nobody feels ready. <span style={{ color: "#1d4ed8" }}>Practise anyway.</span></p>
        </section>

        <section className="lp-band">
          <div className="lp-w rv">
            <h2 className="text-3xl">How much will you solve in 100 days?</h2>
            <label className="block mt-8 text-lg" htmlFor="daily">{daily} questions a day</label>
            <input id="daily" type="range" min={10} max={100} step={5} value={daily} onChange={(e) => setDaily(Number(e.target.value))} className="w-full max-w-md my-4 accent-amber-400" />
            <p className="lp-gold text-7xl font-bold">{daily * 100}</p>
            <p className="text-lg mb-8">questions. Small daily work adds up.</p>
            <Link to="/register" className="lp-btn lp-cta">Begin day 1</Link>
          </div>
        </section>
      </main>
    </div>
  );
}
