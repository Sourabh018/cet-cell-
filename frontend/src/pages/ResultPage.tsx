import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { resultApi } from '../api/result';
import type { ResultDTO, QuestionReviewDTO, TopicScoreDTO } from '../types';

const styles = `
@import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@500;600&family=IBM+Plex+Sans:wght@400;500;600;700&display=swap');
.rs{min-height:100vh;background:#f8fafc;color:#0f172a;font-family:'IBM Plex Sans',sans-serif;line-height:1.55;padding-bottom:64px}
.rs button{font-family:inherit;cursor:pointer}
.rp-center{min-height:100vh;display:grid;place-items:center;background:#f8fafc;font-family:'IBM Plex Sans',sans-serif;color:#0f172a;padding:20px}
.rs-spin{width:44px;height:44px;margin:0 auto 14px;border:4px solid #cbd5e1;border-top-color:#1d4ed8;border-radius:50%;animation:rs-spin 1s linear infinite}
@keyframes rs-spin{to{transform:rotate(360deg)}}
.rs-nav{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:12px 20px;background:#fff;border-bottom:1px solid #cbd5e1}
.rs-brand{font-weight:700;font-size:20px}
.rs-btn{min-height:44px;padding:0 16px;border-radius:8px;border:1.5px solid #64748b;background:#fff;color:#0f172a;font-weight:600;transition:background .2s,transform .15s}
.rs-btn:hover{background:#f1f5f9}.rs-btn:active{transform:scale(.97)}
.rs-btn.pri{background:#1d4ed8;border-color:#1d4ed8;color:#fff}.rs-btn.pri:hover{background:#1e40af}
.rs-btn.gold{background:#fbbf24;border-color:#fbbf24;color:#0b1220}.rs-btn.gold:hover{background:#fcd34d}
.rs-w{max-width:900px;margin:auto;padding:0 20px}
.rs-hero{background:radial-gradient(800px 400px at 90% 0,#1e3a8a,#0b1220 70%);color:#f8fafc;padding:40px 0 72px}
.rs-herogrid{display:grid;grid-template-columns:auto 1fr;gap:32px;align-items:center}
.rs-mono{font-family:'IBM Plex Mono',monospace;font-size:13px;font-weight:600;color:#475569}
.rs-ring{position:relative;width:200px;height:200px}
.rs-ring svg{transform:rotate(-90deg)}
.rs-ring circle{fill:none;stroke-width:12;stroke-linecap:round}
.rs-ring .t{stroke:rgba(255,255,255,.15)}
.rs-ring .p{transition:stroke-dashoffset 1.4s cubic-bezier(.22,1,.36,1)}
.rs-ring div{position:absolute;inset:0;display:grid;place-content:center;text-align:center}
.rs-ring b{font-size:46px;line-height:1}
.rs h1{font-size:clamp(28px,4.5vw,42px);font-weight:700;line-height:1.1;letter-spacing:-.02em}
.rs-tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:14px;margin-top:-40px}
.rs-tile{background:#fff;border:1px solid #cbd5e1;border-radius:12px;padding:16px 18px;animation:rs-in .6s cubic-bezier(.22,1,.36,1) both}
.rs-tile b{display:block;font-size:30px;line-height:1.2}
@keyframes rs-in{from{opacity:0;transform:translateY(22px)}}
.rs h2{font-size:20px;font-weight:700;margin:36px 0 14px}
.rs-card{background:#fff;border:1px solid #cbd5e1;border-radius:14px;padding:20px}
.rs-trow{display:flex;justify-content:space-between;gap:12px;margin-bottom:6px}
.rs-track{height:10px;background:#e2e8f0;border-radius:99px;overflow:hidden;margin-bottom:16px}
.rs-fill{height:100%;border-radius:99px;transition:width 1.2s cubic-bezier(.22,1,.36,1)}
.rs-tabs{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:16px}
.rs-tab{min-height:44px;padding:0 16px;border-radius:99px;border:1.5px solid #94a3b8;background:#fff;font-weight:600;color:#0f172a;transition:all .2s}
.rs-tab.on{background:#0b1220;border-color:#0b1220;color:#fff}
.rs-q{background:#fff;border:1px solid #cbd5e1;border-left:6px solid var(--c);border-radius:14px;padding:20px;margin-bottom:14px;animation:rs-in .5s cubic-bezier(.22,1,.36,1) both}
.rs-badge{display:inline-block;padding:2px 12px;border-radius:99px;font-weight:600;font-size:13px}
.rs-opt{display:flex;gap:12px;align-items:center;padding:10px 14px;margin-top:8px;border:1.5px solid #cbd5e1;border-radius:10px}
.rs-opt.ok{background:#dcfce7;border-color:#166534}
.rs-opt.no{background:#fee2e2;border-color:#b91c1c}
.rs-key{width:28px;height:28px;flex:none;display:grid;place-items:center;border-radius:50%;border:1.5px solid #64748b;font-family:'IBM Plex Mono',monospace;font-weight:600;font-size:13px}
.rs details{margin-top:14px;background:#eff6ff;border-radius:10px;padding:12px 16px}
.rs summary{font-weight:600;color:#1e3a8a;cursor:pointer;min-height:28px}
@media(max-width:640px){.rs-herogrid{grid-template-columns:1fr;justify-items:center;text-align:center}.rs-ring{width:170px;height:170px}.rs-nav .rs-btn{padding:0 10px}}
`;


const topicBarColor = (pct: number) => {
  if (pct >= 60) return '#12805c';
  if (pct >= 40) return '#9a5b00';
  return '#c93434';
};

const formatTime = (seconds: number) => {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}m ${s}s`;
};

const generateScoreCard = (percentage: number, finalScore: number, maxScore: number, correct: number, wrong: number, skipped: number, timeTakenSeconds: number, topicName: string): string => {
  const c = document.createElement('canvas'); c.width = 1080; c.height = 1080;
  const x = c.getContext('2d')!;
  x.fillStyle = '#0b1220'; x.fillRect(0, 0, 1080, 1080);
  const g = x.createRadialGradient(1080, 0, 0, 1080, 0, 800); g.addColorStop(0, '#1e3a8a'); g.addColorStop(1, 'transparent');
  x.fillStyle = g; x.fillRect(0, 0, 1080, 1080);
  x.fillStyle = '#fbbf24'; x.fillRect(0, 0, 1080, 10);
  x.textAlign = 'left'; x.fillStyle = '#ffffff'; x.font = 'bold 52px sans-serif'; x.fillText('CET_CELL', 80, 120);
  x.fillStyle = '#cbd5e1'; x.font = '28px sans-serif'; x.fillText('MHT-CET Practice', 80, 162);
  const cx = 540, cy = 440, r = 190;
  const col = percentage >= 60 ? '#4ade80' : percentage >= 40 ? '#fbbf24' : '#f87171';
  x.lineWidth = 18; x.lineCap = 'round';
  x.strokeStyle = 'rgba(255,255,255,0.15)'; x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.stroke();
  x.strokeStyle = col; x.beginPath(); x.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + (2 * Math.PI * Math.min(percentage, 100)) / 100); x.stroke();
  x.textAlign = 'center'; x.fillStyle = '#ffffff'; x.font = 'bold 110px sans-serif'; x.fillText(`${percentage.toFixed(0)}%`, cx, cy + 36);
  x.fillStyle = '#cbd5e1'; x.font = '32px sans-serif'; x.fillText(`${finalScore.toFixed(2)} / ${maxScore} marks`, cx, cy + 100);
  const stats = [['Correct', String(correct), '#4ade80'], ['Wrong', String(wrong), '#f87171'], ['Skipped', String(skipped), '#cbd5e1'], ['Time', formatTime(timeTakenSeconds), '#93c5fd']];
  stats.forEach(([l, v, k], i) => {
    const sx = 80 + i * 240;
    x.fillStyle = 'rgba(255,255,255,0.08)'; roundRect(x, sx, 730, 224, 120, 14); x.fill();
    x.fillStyle = k; x.font = 'bold 44px sans-serif'; x.fillText(v, sx + 112, 790);
    x.fillStyle = '#cbd5e1'; x.font = '22px sans-serif'; x.fillText(l, sx + 112, 828);
  });
  x.fillStyle = '#e2e8f0'; x.font = '28px sans-serif'; x.fillText(topicName, 540, 905);
  x.fillStyle = '#fbbf24'; roundRect(x, 290, 940, 500, 80, 14); x.fill();
  x.fillStyle = '#0b1220'; x.font = 'bold 28px sans-serif'; x.fillText('Practise free at cet-cell.vercel.app', 540, 990);
  return c.toDataURL('image/png');
};

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export default function ResultPage() {
  const { attemptId } = useParams<{ attemptId: string }>();
  const navigate = useNavigate();
  const [result, setResult] = useState<ResultDTO | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const calcRequested = useRef(false);

  useEffect(() => {
    if (attemptId && !calcRequested.current) {
      calcRequested.current = true;
      resultApi.calculateResult(attemptId)
        .then((data) => { setResult(data); setLoading(false); })
        .catch((err) => { setError(err.response?.data?.error || err.message); setLoading(false); });
    }
  }, [attemptId]);

  const handleShare = () => {
    if (!result) return;
    const topicName = result.topicScores?.[0]?.topicName ?? 'MHT-CET Practice';
    const imgData = generateScoreCard(
      result.percentage,
      result.finalScore,
      result.maxScore,
      result.correct,
      result.wrong,
      result.skipped,
      result.timeTakenSeconds,
      topicName
    );
    const a = document.createElement('a');
    a.href = imgData;
    a.download = 'my-cet-score.png';
    a.click();
    const text = encodeURIComponent(
      `I scored ${result.percentage.toFixed(1)}% in MHT-CET ${topicName} practice! 🎯\nPractice free: https://cet-cell.vercel.app`
    );
    setTimeout(() => window.open(`https://wa.me/?text=${text}`, '_blank'), 300);
  };

  const [filter, setFilter] = useState<'review' | 'all' | 'correct'>('review');
  const [shown, setShown] = useState(0);
  useEffect(() => {
    if (!result) return;
    let raf = 0; const t0 = performance.now(); const to = result.percentage;
    const tick = (t: number) => {
      const k = Math.min((t - t0) / 1400, 1);
      setShown(to * (1 - Math.pow(1 - k, 3)));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [result]);

  if (loading) return (
    <>
      <style>{styles}</style>
      <div className="rp-center" role="status"><div style={{ textAlign: 'center' }}><div className="rs-spin" /><p>Calculating your result…</p></div></div>
    </>
  );

  if (error) return (
    <>
      <style>{styles}</style>
      <div className="rp-center">
        <div className="rs-card" style={{ maxWidth: 380, width: '100%' }}>
          <h2 style={{ marginTop: 0 }}>Something went wrong</h2>
          <p style={{ color: '#991b1b', margin: '8px 0 16px' }}>{error}</p>
          <button className="rs-btn" style={{ width: '100%' }} onClick={() => navigate('/dashboard')}>Back to dashboard</button>
        </div>
      </div>
    </>
  );

  if (!result) return null;

  const { percentage, finalScore, maxScore, correct, wrong, skipped, timeTakenSeconds, topicScores, review } = result;
  const sortedTopics = [...topicScores].sort((a, b) => a.accuracyPercentage - b.accuracyPercentage);

  const R = 88, C = 2 * Math.PI * R;
  const ringColor = percentage >= 60 ? '#4ade80' : percentage >= 40 ? '#fbbf24' : '#f87171';
  const weakest = sortedTopics.find((t) => t.accuracyPercentage < 100);
  const headline = percentage >= 60 ? 'Strong attempt.' : percentage >= 40 ? 'Getting there.' : 'This is where you start.';
  const status = (q: QuestionReviewDTO) => {
    const skip = q.selectedAnswer == null || q.selectedAnswer.trim() === '';
    return skip ? 'skipped' : q.selectedAnswer === q.correctAnswer ? 'correct' : 'wrong';
  };
  const counts = { review: wrong + skipped, all: review.length, correct };
  const visible = review.filter((q) => filter === 'all' || (filter === 'correct' ? status(q) === 'correct' : status(q) !== 'correct'));
  const sty = { correct: ['#166534', '#dcfce7', 'Correct'], wrong: ['#b91c1c', '#fee2e2', 'Wrong'], skipped: ['#475569', '#e2e8f0', 'Skipped'] } as const;

  return (
    <>
      <style>{styles}</style>
      <div className="rs">
        <nav className="rs-nav">
          <span className="rs-brand">CET_CELL</span>
          <span style={{ display: 'flex', gap: 8 }}>
            <button className="rs-btn" onClick={() => navigate('/dashboard')}>Dashboard</button>
            <button className="rs-btn" onClick={() => navigate('/analytics')}>Analytics</button>
            <button className="rs-btn pri" onClick={handleShare}>Share</button>
          </span>
        </nav>

        <header className="rs-hero">
          <div className="rs-w rs-herogrid">
            <div className="rs-ring" role="img" aria-label={`Score ${percentage.toFixed(1)} percent`}>
              <svg width="200" height="200" viewBox="0 0 200 200">
                <circle className="t" cx="100" cy="100" r={R} />
                <circle className="p" cx="100" cy="100" r={R} stroke={ringColor} strokeDasharray={C} strokeDashoffset={C * (1 - shown / 100)} />
              </svg>
              <div><b>{shown.toFixed(0)}%</b><span style={{ color: '#cbd5e1' }}>{finalScore.toFixed(2)} / {maxScore} marks</span></div>
            </div>
            <div>
              <p className="rs-mono" style={{ color: '#93c5fd' }}>TEST COMPLETE</p>
              <h1 style={{ margin: '6px 0 10px' }}>{headline}</h1>
              <p style={{ color: '#cbd5e1', fontSize: 18, maxWidth: 440 }}>
                {weakest ? `Focus next on ${weakest.topicName}, at ${weakest.accuracyPercentage.toFixed(0)}% accuracy.` : 'Every topic in this test was fully correct.'}
              </p>
              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 20, justifyContent: 'inherit' }}>
                <button className="rs-btn gold" onClick={() => navigate('/exam/setup')}>Practise again</button>
              </div>
            </div>
          </div>
        </header>

        <main className="rs-w">
          <div className="rs-tiles">
            {[['Correct', String(correct), '#166534'], ['Wrong', String(wrong), '#b91c1c'], ['Skipped', String(skipped), '#475569'], ['Time', formatTime(timeTakenSeconds), '#1e3a8a']].map(([l, v, k], i) => (
              <div key={l} className="rs-tile" style={{ animationDelay: `${i * 90}ms` }}><span className="rs-mono">{l.toUpperCase()}</span><b style={{ color: k }}>{v}</b></div>
            ))}
          </div>

          <h2>Topic breakdown</h2>
          <div className="rs-card">
            {sortedTopics.map((t: TopicScoreDTO) => (
              <div key={t.topicId}>
                <div className="rs-trow"><span>{t.topicName}</span><b style={{ color: topicBarColor(t.accuracyPercentage) }}>{t.correct}/{t.totalQuestions} · {t.accuracyPercentage.toFixed(0)}%</b></div>
                <div className="rs-track"><div className="rs-fill" style={{ width: `${shown > 0 ? t.accuracyPercentage : 0}%`, background: topicBarColor(t.accuracyPercentage) }} /></div>
              </div>
            ))}
          </div>

          <h2>Review your answers</h2>
          <div className="rs-tabs" role="tablist">
            {([['review', 'Needs review'], ['all', 'All'], ['correct', 'Correct']] as const).map(([k, l]) => (
              <button key={k} role="tab" aria-selected={filter === k} className={`rs-tab${filter === k ? ' on' : ''}`} onClick={() => setFilter(k)}>{l} ({counts[k]})</button>
            ))}
          </div>

          {visible.length === 0 && <div className="rs-card">Nothing here. {filter === 'review' ? 'You got everything right.' : ''}</div>}
          {visible.map((q: QuestionReviewDTO, i) => {
            const st = status(q); const [fg, bg, label] = sty[st];
            return (
              <article key={q.questionId} className="rs-q" style={{ ['--c' as string]: fg, animationDelay: `${Math.min(i, 8) * 60}ms` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
                  <span className="rs-mono">Q{q.questionOrder || review.indexOf(q) + 1} · {q.topicName}</span>
                  <span className="rs-badge" style={{ color: fg, background: bg }}>{label}</span>
                </div>
                <p style={{ fontWeight: 600, fontSize: 18, margin: '10px 0 6px', whiteSpace: 'pre-wrap' }}>{q.questionText}</p>
                {(['A', 'B', 'C', 'D'] as const).map((o) => {
                  const ok = q.correctAnswer === o; const no = q.selectedAnswer === o && !ok;
                  return (
                    <div key={o} className={`rs-opt${ok ? ' ok' : no ? ' no' : ''}`}>
                      <span className="rs-key">{o}</span>
                      <span style={{ flex: 1 }}>{q[`option${o}` as keyof typeof q] as string}</span>
                      {ok && <b style={{ color: '#166534' }}>Correct answer</b>}
                      {no && <b style={{ color: '#b91c1c' }}>Your answer</b>}
                    </div>
                  );
                })}
                {q.solution && <details><summary>Explanation</summary><p style={{ marginTop: 8, whiteSpace: 'pre-wrap' }}>{q.solution}</p></details>}
              </article>
            );
          })}
        </main>
      </div>
    </>
  );
}
