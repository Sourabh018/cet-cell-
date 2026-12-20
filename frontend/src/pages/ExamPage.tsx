import { useEffect, useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useExamStore } from "../store/examStore";
import api from "../api/axios";

const styles = `
@import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@500;600&family=IBM+Plex+Sans:wght@400;500;600;700&display=swap');
.ex{min-height:100vh;background:#f1f5f9;color:#0f172a;font-family:'IBM Plex Sans',sans-serif;line-height:1.55}
.ex button{font-family:inherit;cursor:pointer}
.ep-center{min-height:100vh;display:grid;place-items:center;background:#f1f5f9;font-family:'IBM Plex Sans',sans-serif;color:#0f172a}
.ep-loader{text-align:center}
.ep-spinner{width:44px;height:44px;margin:0 auto 14px;border:4px solid #cbd5e1;border-top-color:#1d4ed8;border-radius:50%;animation:ex-spin 1s linear infinite}
@keyframes ex-spin{to{transform:rotate(360deg)}}
.ex-top{position:sticky;top:0;z-index:10;background:#0b1220;color:#fff;display:flex;align-items:center;gap:16px;padding:10px 20px}
.ex-brand{font-weight:700;font-size:18px}
.ex-title{flex:1;color:#cbd5e1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ex-timer{font-family:'IBM Plex Mono',monospace;font-weight:600;font-size:20px;padding:6px 14px;border-radius:8px;background:#1e293b;transition:background .4s,color .4s}
.ex-timer.warn{background:#fbbf24;color:#0b1220}
.ex-timer.danger{background:#dc2626;color:#fff;animation:ex-pulse 1s ease-in-out infinite}
@keyframes ex-pulse{50%{opacity:.7}}
.ex-sub{min-height:44px;padding:0 16px;border-radius:8px;border:1.5px solid #94a3b8;background:transparent;color:#fff;font-weight:600}
.ex-sub:hover{background:rgba(255,255,255,.12)}
.ex-bar{height:5px;background:#1e293b}
.ex-bar i{display:block;height:100%;background:#fbbf24;transition:width .5s cubic-bezier(.65,0,.35,1)}
.ex-body{max-width:1120px;margin:auto;padding:24px 20px 120px;display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:24px;align-items:start}
.ex-card{background:#fff;border:1px solid #cbd5e1;border-radius:16px;padding:28px;animation:ex-in .45s cubic-bezier(.22,1,.36,1) both}
@keyframes ex-in{from{opacity:0;transform:translateX(28px)}}
.ex-mono{font-family:'IBM Plex Mono',monospace;font-size:13px;font-weight:600;color:#475569}
.ex-q{font-size:clamp(18px,2.2vw,22px);font-weight:600;line-height:1.5;margin:8px 0 22px;white-space:pre-wrap}
.ex-img{max-width:100%;border-radius:8px;margin-bottom:18px}
.ex-opt{display:flex;gap:14px;align-items:center;width:100%;min-height:58px;padding:12px 16px;margin-bottom:10px;text-align:left;font-size:17px;color:#0f172a;background:#fff;border:1.5px solid #cbd5e1;border-radius:12px;transition:transform .2s,border-color .2s,background .2s,box-shadow .2s}
.ex-opt:hover{border-color:#1d4ed8;transform:translateX(4px)}
.ex-opt.sel{border-color:#1d4ed8;background:#eff6ff;box-shadow:0 0 0 3px rgba(29,78,216,.22)}
.ex-key{width:34px;height:34px;flex:none;display:grid;place-items:center;border-radius:50%;border:1.5px solid #64748b;font-family:'IBM Plex Mono',monospace;font-weight:600;transition:all .25s}
.ex-opt.sel .ex-key{background:#1d4ed8;border-color:#1d4ed8;color:#fff;transform:scale(1.1)}
.ex-acts{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-top:18px}
.ex-btn{min-height:46px;padding:0 18px;border-radius:8px;border:1.5px solid #64748b;background:#fff;color:#0f172a;font-weight:600;transition:background .2s,transform .15s}
.ex-btn:hover:not(:disabled){background:#f1f5f9}.ex-btn:active:not(:disabled){transform:scale(.96)}
.ex-btn:disabled{opacity:.45;cursor:not-allowed}
.ex-btn.pri{background:#1d4ed8;border-color:#1d4ed8;color:#fff}.ex-btn.pri:hover:not(:disabled){background:#1e40af}
.ex-btn.mk{border-color:#b45309;color:#92400e}.ex-btn.mk.on{background:#fef3c7}
.ex-side{position:sticky;top:90px;background:#fff;border:1px solid #cbd5e1;border-radius:16px;padding:20px}
.ex-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:12px 0 16px;text-align:center}
.ex-stats b{display:block;font-size:22px}
.ex-pal{display:grid;grid-template-columns:repeat(5,1fr);gap:8px}
.ex-pal.wide{grid-template-columns:repeat(7,1fr)}
.ex-pq{position:relative;aspect-ratio:1;min-height:40px;border-radius:8px;border:1.5px solid #94a3b8;background:#fff;font-weight:600;color:#0f172a;transition:transform .2s,background .3s}
.ex-pq:hover{transform:scale(1.1)}
.ex-pq.ans{background:#166534;border-color:#166534;color:#fff}
.ex-pq.mrk{background:#fbbf24;border-color:#b45309;color:#0b1220}
.ex-pq.cur{outline:3px solid #1d4ed8;outline-offset:2px}
.ex-leg{display:flex;flex-wrap:wrap;gap:6px 14px;margin-top:16px;font-size:13px;color:#334155}
.ex-leg i{display:inline-block;width:12px;height:12px;border-radius:3px;margin-right:6px;vertical-align:-1px}
.ex-fab{display:none}
.ex-ov{position:fixed;inset:0;background:rgba(11,18,32,.6);z-index:30;display:grid;place-items:center;padding:20px;animation:ex-fade .25s both}
@keyframes ex-fade{from{opacity:0}}
.ex-modal{background:#fff;border-radius:16px;padding:28px;max-width:420px;width:100%;animation:ex-pop .35s cubic-bezier(.22,1,.36,1) both}
@keyframes ex-pop{from{opacity:0;transform:scale(.92) translateY(16px)}}
.ex-sheet{position:fixed;left:0;right:0;bottom:0;z-index:25;background:#fff;border-radius:20px 20px 0 0;padding:20px;max-height:75vh;overflow:auto;transform:translateY(105%);transition:transform .4s cubic-bezier(.22,1,.36,1);box-shadow:0 -10px 40px rgba(0,0,0,.2)}
.ex-sheet.open{transform:none}
@media(max-width:860px){
  .ex-body{grid-template-columns:1fr;padding-bottom:140px}.ex-side{display:none}
  .ex-title{display:none}.ex-brand{flex:1}
  .ex-card{padding:20px}
  .ex-fab{display:flex;position:fixed;left:0;right:0;bottom:0;z-index:12;gap:8px;padding:10px 12px;background:#fff;border-top:1px solid #cbd5e1}
  .ex-fab .ex-btn{flex:1;padding:0 8px}
  .ex-acts .ex-hide-m{display:none}
}
`;

export default function ExamPage() {
  const { examId } = useParams<{ examId: string }>();
  const navigate = useNavigate();
  const store = useExamStore();
  const [showConfirm, setShowConfirm] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const startRequested = useRef(false);

  useEffect(() => {
    const loadExam = async () => {
      try {
        const res = await api.get(`/exams/${examId}`);
        const examData = res.data;
        if (examData.status === "PENDING") {
          if (startRequested.current) return;
          startRequested.current = true;
          await api.post(`/exams/${examId}/start`);
          const startedRes = await api.get(`/exams/${examId}`);
          store.setExam(startedRes.data);
        } else if (examData.status === "SUBMITTED") {
          navigate(`/result/${examData.attempt.id}`);
        } else {
          store.setExam(examData);
        }
      } catch (err) {
        console.error(err);
      }
    };
    if (examId) loadExam();
    return () => { store.clearStore(); };
  }, [examId, navigate]);

  useEffect(() => {
    if (store.timeRemaining === null || store.exam?.status === "SUBMITTED") return;
    const interval = setInterval(() => {
      if (store.timeRemaining! <= 0) {
        clearInterval(interval);
        store.submitExam().then(() => navigate(`/result/${store.exam?.attempt?.id}`));
      } else {
        store.decrementTime();
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [store.timeRemaining, store.exam?.status, examId, navigate]);

  useEffect(() => {
    if (!store.exam || store.exam.status === "SUBMITTED") return;
    const interval = setInterval(() => { store.autoSave(); }, 15000);
    return () => clearInterval(interval);
  }, [store.exam]);

  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (store.exam && store.exam.status === "ACTIVE") {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [store.exam]);

  // close drawer on navigate to question
  const navigateAndClose = (idx: number) => {
    store.navigate(idx);
    setDrawerOpen(false);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const ex = store.exam;
      if (!ex || showConfirm || (e.target as HTMLElement).tagName === "INPUT") return;
      const q = ex.questions[store.currentIndex];
      const k = e.key.toLowerCase();
      if ("abcd".includes(k) && k.length === 1) store.setAnswer(q.id, k.toUpperCase());
      else if (k === "arrowright" || k === "n") store.navigate(Math.min(store.currentIndex + 1, ex.totalQuestions - 1));
      else if (k === "arrowleft" || k === "p") store.navigate(Math.max(store.currentIndex - 1, 0));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [store.exam, store.currentIndex, showConfirm]);

  if (!store.exam) {
    return (
      <>
        <style>{styles}</style>
        <div className="ep-center">
          <div className="ep-loader">
            <div className="ep-spinner" />
            <p>Loading exam…</p>
          </div>
        </div>
      </>
    );
  }

  if (store.exam.status === "SUBMITTED") {
    return (
      <>
        <style>{styles}</style>
        <div className="ep-center">
          <div className="ep-loader">
            <div className="ep-spinner" />
            <p>Redirecting to results…</p>
          </div>
        </div>
      </>
    );
  }

  const currentQ = store.exam.questions[store.currentIndex];
  const answered = store.answers[currentQ.id];
  const isMarked = store.markedForReview.has(currentQ.id);
  const totalQ = store.exam.totalQuestions;
  const answeredCount = Object.keys(store.answers).length;
  const markedCount = store.markedForReview.size;
  const remaining = totalQ - answeredCount;
  const progress = ((store.currentIndex + 1) / totalQ) * 100;

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h > 0 ? h + ":" : ""}${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  const timerClass =
    store.timeRemaining === null ? "ex-timer"
    : store.timeRemaining < 120 ? "ex-timer danger"
    : store.timeRemaining < 600 ? "ex-timer warn" : "ex-timer";

  const palette = (wide: boolean, onNav: (i: number) => void) => (
    <div className={`ex-pal${wide ? " wide" : ""}`}>
      {store.exam!.questions.map((q, idx) => {
        const cls = store.markedForReview.has(q.id) ? "mrk" : store.answers[q.id] ? "ans" : "";
        return (
          <button key={q.id} className={`ex-pq ${cls}${idx === store.currentIndex ? " cur" : ""}`} onClick={() => onNav(idx)} aria-label={`Question ${idx + 1}${cls === "ans" ? ", answered" : cls === "mrk" ? ", marked" : ""}`}>
            {idx + 1}
          </button>
        );
      })}
    </div>
  );
  const stats = (
    <div className="ex-stats">
      <div><b style={{ color: "#166534" }}>{answeredCount}</b><span className="ex-mono">Done</span></div>
      <div><b style={{ color: "#92400e" }}>{markedCount}</b><span className="ex-mono">Marked</span></div>
      <div><b>{remaining}</b><span className="ex-mono">Left</span></div>
    </div>
  );
  const legend = (
    <div className="ex-leg">
      <span><i style={{ background: "#166534" }} />Answered</span>
      <span><i style={{ background: "#fbbf24" }} />Marked</span>
      <span><i style={{ border: "1.5px solid #94a3b8" }} />Not answered</span>
    </div>
  );

  return (
    <>
      <style>{styles}</style>
      <div className="ex">
        <header className="ex-top">
          <span className="ex-brand">CET_CELL</span>
          <span className="ex-title">{store.exam.title}</span>
          <span className={timerClass} role="timer" aria-label="Time remaining">{store.timeRemaining !== null ? formatTime(store.timeRemaining) : "∞"}</span>
          <button className="ex-sub" onClick={() => setShowConfirm(true)}>Submit</button>
        </header>
        <div className="ex-bar"><i style={{ width: `${progress}%` }} /></div>

        <div className="ex-body">
          <main>
            <div className="ex-card" key={currentQ.id}>
              <p className="ex-mono">QUESTION {store.currentIndex + 1} OF {totalQ}</p>
              <p className="ex-q">{currentQ.questionText}</p>
              {currentQ.hasImage && currentQ.imageUrl && <img className="ex-img" src={currentQ.imageUrl} alt="Question diagram" />}
              {(["A", "B", "C", "D"] as const).map((opt) => (
                <button key={opt} className={`ex-opt${answered === opt ? " sel" : ""}`} aria-pressed={answered === opt} onClick={() => store.setAnswer(currentQ.id, opt)}>
                  <span className="ex-key">{opt}</span>
                  <span>{String(currentQ[`option${opt}` as keyof typeof currentQ])}</span>
                </button>
              ))}
              <div className="ex-acts">
                <span style={{ display: "flex", gap: 10 }}>
                  <button className={`ex-btn mk${isMarked ? " on" : ""}`} onClick={() => store.toggleMark(currentQ.id)}>{isMarked ? "★ Marked" : "☆ Mark for review"}</button>
                  <button className="ex-btn" onClick={() => store.clearResponse(currentQ.id)} disabled={!answered}>Clear</button>
                </span>
                <span className="ex-hide-m" style={{ display: "flex", gap: 10 }}>
                  <button className="ex-btn" onClick={() => store.navigate(store.currentIndex - 1)} disabled={store.currentIndex === 0}>← Previous</button>
                  <button className="ex-btn pri" onClick={() => store.navigate(store.currentIndex + 1)} disabled={store.currentIndex === totalQ - 1}>Next →</button>
                </span>
              </div>
              <p className="ex-mono ex-hide-m" style={{ marginTop: 16 }}>Keys: A B C D to answer, ← → to move</p>
            </div>
          </main>

          <aside className="ex-side">
            <p className="ex-mono">QUESTION PALETTE</p>
            {stats}
            {palette(false, (i) => store.navigate(i))}
            {legend}
          </aside>
        </div>

        <nav className="ex-fab" aria-label="Question navigation">
          <button className="ex-btn" onClick={() => store.navigate(store.currentIndex - 1)} disabled={store.currentIndex === 0}>←</button>
          <button className="ex-btn" onClick={() => setDrawerOpen(true)} style={{ flex: 2 }}>{answeredCount}/{totalQ} done · Palette</button>
          <button className="ex-btn pri" onClick={() => store.navigate(store.currentIndex + 1)} disabled={store.currentIndex === totalQ - 1}>→</button>
        </nav>

        {drawerOpen && <div className="ex-ov" style={{ alignItems: "end", background: "rgba(11,18,32,.45)" }} onClick={() => setDrawerOpen(false)} />}
        <div className={`ex-sheet${drawerOpen ? " open" : ""}`} role="dialog" aria-label="Question palette">
          <p className="ex-mono">QUESTION PALETTE</p>
          {stats}
          {palette(true, navigateAndClose)}
          {legend}
          <button className="ex-btn pri" style={{ width: "100%", marginTop: 18 }} onClick={() => { setDrawerOpen(false); setShowConfirm(true); }}>Submit exam</button>
        </div>

        {showConfirm && (
          <div className="ex-ov" role="dialog" aria-modal="true">
            <div className="ex-modal">
              <h3 style={{ fontSize: 22, fontWeight: 700 }}>Submit exam?</h3>
              <p style={{ margin: "6px 0 4px", color: "#334155" }}>You cannot change answers after submitting.</p>
              {stats}
              {remaining > 0 && <p style={{ color: "#92400e", fontWeight: 600, marginBottom: 12 }}>{remaining} question{remaining > 1 ? "s are" : " is"} still unanswered.</p>}
              <div style={{ display: "flex", gap: 10 }}>
                <button className="ex-btn" style={{ flex: 1 }} onClick={() => setShowConfirm(false)} disabled={store.isLoading}>Keep working</button>
                <button className="ex-btn pri" style={{ flex: 1 }} disabled={store.isLoading} onClick={async () => { await store.submitExam(); navigate(`/result/${store.exam?.attempt?.id}`); }}>
                  {store.isLoading ? "Submitting…" : "Submit"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
