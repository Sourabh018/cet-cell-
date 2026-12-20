import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { resultApi } from '../api/result';
import type { AnalyticsDTO, TopicScoreDTO } from '../types';
import { XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, ReferenceLine } from 'recharts';

const pctColor = (p: number) => (p >= 60 ? '#166534' : p >= 40 ? '#92400e' : '#b91c1c');
const barColor = (p: number) => (p >= 60 ? '#16a34a' : p >= 40 ? '#d97706' : '#dc2626');

const styles = `
@import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@500;600&family=IBM+Plex+Sans:wght@400;500;600;700&display=swap');
.an{min-height:100vh;background:#f8fafc;color:#0f172a;font-family:'IBM Plex Sans',sans-serif;line-height:1.55;padding-bottom:64px}
.an button{font-family:inherit;cursor:pointer}
.an-center{min-height:100vh;display:grid;place-items:center;background:#f8fafc;font-family:'IBM Plex Sans',sans-serif;color:#0f172a;padding:20px}
.an-spin{width:44px;height:44px;margin:0 auto 14px;border:4px solid #cbd5e1;border-top-color:#1d4ed8;border-radius:50%;animation:an-spin 1s linear infinite}
@keyframes an-spin{to{transform:rotate(360deg)}}
.an-nav{display:flex;justify-content:space-between;align-items:center;padding:12px 20px;background:#fff;border-bottom:1px solid #cbd5e1}
.an-brand{font-weight:700;font-size:20px}
.an-btn{min-height:44px;padding:0 16px;border-radius:8px;border:1.5px solid #64748b;background:#fff;color:#0f172a;font-weight:600;transition:background .2s,transform .15s}
.an-btn:hover{background:#f1f5f9}.an-btn:active{transform:scale(.97)}
.an-btn.pri{background:#1d4ed8;border-color:#1d4ed8;color:#fff}.an-btn.pri:hover{background:#1e40af}
.an-btn.gold{background:#fbbf24;border-color:#fbbf24;color:#0b1220}.an-btn.gold:hover{background:#fcd34d}
.an-w{max-width:960px;margin:auto;padding:0 20px}
.an-hero{background:radial-gradient(800px 400px at 90% 0,#1e3a8a,#0b1220 70%);color:#f8fafc;padding:40px 0 72px}
.an-hero h1{font-size:clamp(28px,4.5vw,42px);font-weight:700;letter-spacing:-.02em;line-height:1.1;margin:6px 0 10px}
.an-mono{font-family:'IBM Plex Mono',monospace;font-size:13px;font-weight:600;color:#475569}
.an-tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:14px;margin-top:-40px}
.an-tile{background:#fff;border:1px solid #cbd5e1;border-radius:12px;padding:16px 20px;animation:an-in .6s cubic-bezier(.22,1,.36,1) both}
.an-tile b{display:block;font-size:34px;line-height:1.2}
@keyframes an-in{from{opacity:0;transform:translateY(22px)}}
.an h2{font-size:20px;font-weight:700;margin:36px 0 14px}
.an-card{background:#fff;border:1px solid #cbd5e1;border-radius:14px;padding:20px;animation:an-in .6s .15s cubic-bezier(.22,1,.36,1) both}
.an-trow{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:6px}
.an-track{height:10px;background:#e2e8f0;border-radius:99px;overflow:hidden;margin-bottom:18px}
.an-fill{height:100%;border-radius:99px;transition:width 1.2s cubic-bezier(.22,1,.36,1)}
.an-row{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:12px 0;border-top:1px solid #e2e8f0}
.an-row:first-of-type{border-top:0}
.an-pill{min-width:64px;text-align:center;padding:4px 10px;border-radius:99px;font-weight:700}
`;

const Tip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: '#0b1220', color: '#fff', padding: '8px 12px', borderRadius: 8, fontSize: 14 }}>
      <div style={{ color: '#cbd5e1' }}>{payload[0].payload.title || label}</div>
      <b>{payload[0].value.toFixed(1)}%</b>
    </div>
  );
};

export default function AnalyticsPage() {
  const navigate = useNavigate();
  const [analytics, setAnalytics] = useState<AnalyticsDTO | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    resultApi.getAnalytics()
      .then((d) => { setAnalytics(d); setLoading(false); requestAnimationFrame(() => setReady(true)); })
      .catch((err) => { setError(err.response?.data?.error || err.message); setLoading(false); });
  }, []);

  if (loading) return (
    <><style>{styles}</style><div className="an-center" role="status"><div style={{ textAlign: 'center' }}><div className="an-spin" /><p>Loading analytics…</p></div></div></>
  );
  if (error) return (
    <><style>{styles}</style>
      <div className="an-center"><div className="an-card" style={{ maxWidth: 380, width: '100%' }}>
        <h2 style={{ marginTop: 0 }}>Something went wrong</h2>
        <p style={{ color: '#991b1b', margin: '8px 0 16px' }}>{error}</p>
        <button className="an-btn" style={{ width: '100%' }} onClick={() => navigate('/dashboard')}>Back to dashboard</button>
      </div></div></>
  );
  if (!analytics) return null;

  const { totalExamsAttempted, averageScorePercentage, bestScorePercentage, history, weakTopics } = analytics;
  const chartData = [...history].reverse().map((h) => {
    const d = new Date(h.date);
    return { name: `${d.getDate()}/${d.getMonth() + 1}`, percentage: parseFloat(h.percentage.toFixed(1)), title: h.examTitle };
  });
  const weak = [...weakTopics].sort((a, b) => a.accuracyPercentage - b.accuracyPercentage);
  const latest = history[0], before = history[1];
  const insight = totalExamsAttempted === 0 ? 'Take your first test to see your progress here.'
    : before ? (latest.percentage >= before.percentage
      ? `Your last test scored ${latest.percentage.toFixed(0)}%, up from ${before.percentage.toFixed(0)}%.`
      : `Your last test scored ${latest.percentage.toFixed(0)}%, down from ${before.percentage.toFixed(0)}%. Check the weak topics below.`)
    : `Your first test scored ${latest.percentage.toFixed(0)}%. Take another to see a trend.`;

  const tiles: [string, string, string][] = [
    ['Tests taken', String(totalExamsAttempted), '#0f172a'],
    ['Average score', totalExamsAttempted ? `${averageScorePercentage.toFixed(1)}%` : '—', totalExamsAttempted ? pctColor(averageScorePercentage) : '#0f172a'],
    ['Best score', totalExamsAttempted ? `${bestScorePercentage.toFixed(1)}%` : '—', totalExamsAttempted ? '#166534' : '#0f172a'],
  ];

  return (
    <>
      <style>{styles}</style>
      <div className="an">
        <nav className="an-nav">
          <span className="an-brand">CET_CELL</span>
          <span style={{ display: 'flex', gap: 8 }}>
            <button className="an-btn" onClick={() => navigate('/dashboard')}>Dashboard</button>
            <button className="an-btn pri" onClick={() => navigate('/exam/setup')}>New test</button>
          </span>
        </nav>

        <header className="an-hero">
          <div className="an-w">
            <p className="an-mono" style={{ color: '#93c5fd' }}>ANALYTICS</p>
            <h1>Your progress</h1>
            <p style={{ color: '#cbd5e1', fontSize: 18, maxWidth: 520 }}>{insight}</p>
          </div>
        </header>

        <main className="an-w">
          <div className="an-tiles">
            {tiles.map(([l, v, c], i) => (
              <div key={l} className="an-tile" style={{ animationDelay: `${i * 90}ms` }}><span className="an-mono">{l.toUpperCase()}</span><b style={{ color: c }}>{v}</b></div>
            ))}
          </div>

          <h2>Score over time</h2>
          <div className="an-card">
            {chartData.length > 1 ? (
              <div style={{ height: 280 }} role="img" aria-label="Line chart of test scores over time">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
                    <defs>
                      <linearGradient id="an-g" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#1d4ed8" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#1d4ed8" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid stroke="#e2e8f0" vertical={false} />
                    <XAxis dataKey="name" tick={{ fill: '#475569', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis domain={[0, 100]} tick={{ fill: '#475569', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <ReferenceLine y={60} stroke="#16a34a" strokeDasharray="5 5" label={{ value: '60%', fill: '#166534', fontSize: 12, position: 'insideTopRight' }} />
                    <Tooltip content={<Tip />} />
                    <Area type="monotone" dataKey="percentage" stroke="#1d4ed8" strokeWidth={3} fill="url(#an-g)" dot={{ r: 4, fill: '#1d4ed8', stroke: '#fff', strokeWidth: 2 }} activeDot={{ r: 6 }} animationDuration={1400} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <p style={{ padding: '32px 0', textAlign: 'center', color: '#334155' }}>Take at least 2 tests to see your trend.</p>
            )}
          </div>

          <h2>Topics to improve</h2>
          <div className="an-card">
            {weak.length > 0 ? weak.map((t: TopicScoreDTO) => {
              const p = Math.round(t.accuracyPercentage);
              return (
                <div key={t.topicId}>
                  <div className="an-trow">
                    <span><b>{t.topicName}</b><span style={{ color: '#475569' }}> · {t.correct}/{t.totalQuestions} correct</span></span>
                    <b style={{ color: pctColor(p) }}>{p}%</b>
                  </div>
                  <div className="an-track"><div className="an-fill" style={{ width: ready ? `${p}%` : 0, background: barColor(p) }} /></div>
                </div>
              );
            }) : (
              <p style={{ padding: '20px 0', textAlign: 'center' }}>
                {totalExamsAttempted ? 'All topics are above 60%. Keep practising to hold your accuracy.' : 'Weak topics show up here after your first test.'}
              </p>
            )}
            {weak.length > 0 && <button className="an-btn gold" onClick={() => navigate('/exam/setup')}>Practise now</button>}
          </div>

          <h2>Recent tests</h2>
          <div className="an-card">
            {history.length === 0 ? <p style={{ textAlign: 'center', padding: '16px 0' }}>No tests yet.</p> : history.map((h) => {
              const d = new Date(h.date);
              return (
                <div key={h.resultId || h.examId} className="an-row">
                  <span><b>{h.examTitle}</b><br /><span style={{ color: '#475569', fontSize: 14 }}>{d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span></span>
                  <span className="an-pill" style={{ color: pctColor(h.percentage), background: h.percentage >= 60 ? '#dcfce7' : h.percentage >= 40 ? '#fef3c7' : '#fee2e2' }}>{h.percentage.toFixed(1)}%</span>
                </div>
              );
            })}
          </div>
        </main>
      </div>
    </>
  );
}
