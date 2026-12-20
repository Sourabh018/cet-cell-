import { useEffect, useState, type InputHTMLAttributes, type ReactNode } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600;700&display=swap');
.au{min-height:100vh;display:flex;flex-direction:column;background:#f8fafc;color:#0f172a;font-family:'IBM Plex Sans',sans-serif}
.au-panel{position:relative;overflow:hidden;color:#fff;padding:28px 40px;display:flex;flex-direction:column;justify-content:space-between;gap:32px;background:linear-gradient(160deg,#1d4ed8 0%,#1e3a8a 55%,#0b1220 100%)}
.au-blob{position:absolute;border-radius:50%;filter:blur(60px);opacity:.55;animation:au-drift 16s ease-in-out infinite alternate}
.au-b1{width:320px;height:320px;background:#fbbf24;right:-100px;bottom:-80px}
.au-b2{width:280px;height:280px;background:#38bdf8;left:-90px;top:30%;animation-duration:20s;animation-delay:-6s}
@keyframes au-drift{to{transform:translate(50px,-60px) scale(1.2)}}
.au-quote{min-height:150px;transition:opacity .7s ease,transform .7s ease}
.au-quote.out{opacity:0;transform:translateY(14px)}
.au-dots{display:flex;gap:8px;margin-top:20px}
.au-dots i{height:6px;width:6px;border-radius:9px;background:rgba(255,255,255,.5);transition:width .5s ease,background .5s}
.au-dots i.on{width:28px;background:#fbbf24}
.au-panel>:not(.au-blob){position:relative;z-index:1}
.au-line{font-size:clamp(26px,3.4vw,46px);font-weight:700;line-height:1.18;letter-spacing:-.02em}
.au-chips{display:flex;flex-wrap:wrap;gap:10px}
.au-chip{padding:6px 14px;border-radius:99px;font-weight:600;color:#0b1220}
.au-formwrap{display:grid;place-items:center;padding:40px 20px;flex:1}
.au-box{width:100%;max-width:400px;animation:au-up .9s .35s ease-out both}
.au h1{font-size:30px;font-weight:700;margin-bottom:24px}
.au label{display:block;font-weight:600;margin:16px 0 6px}
.au input{width:100%;min-height:48px;padding:0 14px;font-size:16px;background:#fff;color:#0f172a;border:1px solid #64748b;border-radius:8px}
.au input::placeholder{color:#64748b}
.au-btn{display:flex;align-items:center;justify-content:center;width:100%;min-height:48px;border-radius:8px;font-weight:600;background:#1d4ed8;color:#fff;margin-top:24px}
.au-btn:hover{background:#1e40af}.au-btn:disabled{opacity:.6}
.au-google{background:#fff;color:#0f172a;border:1px solid #64748b;margin:0}
.au-google:hover{background:#eff6ff}
.au-err{background:#fee2e2;color:#991b1b;border-radius:8px;padding:12px 14px;margin-top:16px;font-weight:500}
.au a.au-link{color:#1d4ed8;font-weight:600;text-decoration:underline}
@keyframes au-up{from{opacity:0;transform:translateY(16px)}}
@media(min-width:860px){
  .au{flex-direction:row;overflow:hidden}
  .au-panel,.au-formwrap{width:50%;flex:none;transition:transform 1.1s cubic-bezier(.65,0,.35,1)}
  .au[data-mode=login] .au-panel{transform:translateX(100%)}
  .au[data-mode=login] .au-formwrap{transform:translateX(-100%)}
}
`;

export function Field({ label, id, type, ...rest }: InputHTMLAttributes<HTMLInputElement> & { label: string; id: string }) {
  const [show, setShow] = useState(false);
  const secret = type === "password";
  return (
    <>
      <label htmlFor={id}>{label}</label>
      <div className="relative">
        <input id={id} type={secret && show ? "text" : type} required {...rest} />
        {secret && (
          <button type="button" onClick={() => setShow(!show)} aria-pressed={show} aria-label={`Show ${label}`} className="absolute right-0 top-0 h-12 px-4 font-semibold text-blue-700">
            {show ? "Hide" : "Show"}
          </button>
        )}
      </div>
    </>
  );
}

export function AuthForm({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="au-box">
      <h1>{title}</h1>
      <a className="au-btn au-google" href={`${import.meta.env.VITE_API_URL || "http://localhost:8080/api"}/oauth2/authorization/google`}>Continue with Google</a>
      <p className="text-center mt-4 text-slate-600">or use email</p>
      {children}
    </div>
  );
}

const QUOTES = [
  "One more question. That is the whole plan.",
  "A mistake in practice costs nothing. In the exam it costs marks.",
  "Weak in a chapter? Good. Now you know where to start.",
  "Consistency beats a last-week panic.",
  "Read the explanation. Then solve it again without looking.",
  "50 questions. 90 minutes. Practise the clock too.",
  "Thirty questions today is confidence tomorrow.",
  "Do not wait to feel ready. Open a chapter.",
];

function Rotator() {
  const [i, setI] = useState(0);
  const [out, setOut] = useState(false);
  useEffect(() => {
    const id = setInterval(() => {
      setOut(true);
      setTimeout(() => { setI((x) => (x + 1) % QUOTES.length); setOut(false); }, 700);
    }, 5000);
    return () => clearInterval(id);
  }, []);
  return (
    <div>
      <p className={`au-line au-quote${out ? " out" : ""}`}>{QUOTES[i]}</p>
      <div className="au-dots" aria-hidden="true">{QUOTES.map((_, k) => <i key={k} className={k === i ? "on" : ""} />)}</div>
    </div>
  );
}

export default function AuthLayout() {
  const { pathname } = useLocation();
  const mode = pathname.includes("register") ? "register" : "login";
  return (
    <div className="au" data-mode={mode}>
      <style>{CSS}</style>
      <aside className="au-panel">
        <span className="au-blob au-b1" /><span className="au-blob au-b2" />
        <Link to="/" className="text-xl font-bold">CET_CELL</Link>
        <Rotator />
        <div className="au-chips">
          <span className="au-chip" style={{ background: "#fbbf24" }}>Physics</span>
          <span className="au-chip" style={{ background: "#6ee7b7" }}>Chemistry</span>
          <span className="au-chip" style={{ background: "#7dd3fc" }}>Mathematics</span>
        </div>
      </aside>
      <main className="au-formwrap">
        <div style={{ width: "100%", display: "grid", placeItems: "center" }} key={mode}><Outlet /></div>
      </main>
    </div>
  );
}
