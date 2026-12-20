import { useEffect, useState } from "react";
import { useAuthStore } from "../store/authStore";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

interface ExamSummary {
  id: string;
  title: string;
  subjectName: string;
  topicName: string;
  totalQuestions: number;
  status: string;
  attempt?: {
    id?: string;
    score?: number;
    percentage?: number;
    startedAt?: string;
  };
}

interface TopicScoreDTO {
  topicId: string;
  topicName: string;
  totalQuestions: number;
  correct: number;
  wrong: number;
  skipped: number;
  accuracyPercentage: number;
}

interface AnalyticsDTO {
  totalExamsAttempted: number;
  averageScorePercentage: number;
  bestScorePercentage: number;
  weakTopics: TopicScoreDTO[];
  history: { examId: string; resultId: string; examTitle: string; percentage: number; date: string }[];
}

const CET_DATE: string | null = "2026-12-15";

function useCETCountdown(targetDate: string | null) {
  const [countdown, setCountdown] = useState<{ days: number; hours: number; mins: number } | null>(null);

  useEffect(() => {
    if (!targetDate) return;
    const tick = () => {
      const diff = new Date(targetDate).getTime() - Date.now();
      if (diff <= 0) { setCountdown({ days: 0, hours: 0, mins: 0 }); return; }
      const days = Math.floor(diff / 86400000);
      const hours = Math.floor((diff % 86400000) / 3600000);
      const mins = Math.floor((diff % 3600000) / 60000);
      setCountdown({ days, hours, mins });
    };
    tick();
    const id = setInterval(tick, 60000);
    return () => clearInterval(id);
  }, [targetDate]);

  return countdown;
}

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@500;600&family=IBM+Plex+Sans:wght@400;500;600;700&display=swap');
.d{min-height:100vh;background:#f8fafc;color:#0f172a;font-family:'IBM Plex Sans',sans-serif;line-height:1.5;padding-bottom:64px}
.d button{font-family:inherit;cursor:pointer}
.d-wrap{max-width:1080px;margin:auto;padding:0 20px}
.d-nav{display:flex;justify-content:space-between;align-items:center;padding:12px 20px;background:#fff;border-bottom:1px solid #cbd5e1}
.d-brand{font-weight:700;font-size:20px}
.d-user{display:flex;align-items:center;gap:12px}
.d-av{width:36px;height:36px;border-radius:50%;background:#1d4ed8;color:#fff;display:grid;place-items:center;font-weight:700;font-size:14px}
.d-name{font-weight:500}
.d-out{min-height:44px;padding:0 14px;border:1px solid #64748b;border-radius:8px;background:#fff;font-weight:600}
.d-out:hover{background:#f1f5f9}
.d-mono{font-family:'IBM Plex Mono',monospace;font-size:13px;font-weight:600;letter-spacing:.02em;color:#475569}
.d-hero{background:radial-gradient(800px 400px at 90% 0,#1e3a8a,#0b1220 70%);color:#f8fafc;padding:48px 0}
.d-herogrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,360px),1fr));gap:32px;align-items:end}
.d-hero h1{font-size:clamp(30px,5vw,48px);font-weight:700;line-height:1.1;letter-spacing:-.02em;margin:8px 0}
.d-sub{color:#cbd5e1;font-size:18px;max-width:460px}
.d-btns{display:flex;flex-wrap:wrap;gap:12px;margin-top:24px}
.d-btn{min-height:48px;padding:0 22px;border-radius:8px;font-weight:600;border:2px solid transparent}
.d-gold{background:#fbbf24;color:#0b1220}.d-gold:hover{background:#fcd34d}
.d-ghost{background:transparent;color:#fff;border-color:#94a3b8}.d-ghost:hover{background:rgba(255,255,255,.1)}
.d-blue{background:#1d4ed8;color:#fff}.d-blue:hover{background:#1e40af}
.d-side{display:grid;gap:16px;justify-items:start}
.d-count{background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.25);border-radius:12px;padding:14px 20px}
.d-count .d-mono{color:#93c5fd;display:block}
.d-count b{font-size:28px;font-weight:700}.d-count small{font-size:14px;color:#cbd5e1;margin-right:6px}
.d-nudge{color:#e2e8f0;font-size:17px;border-left:3px solid #fbbf24;padding-left:14px;max-width:360px}
.d-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:16px;margin-top:-28px}
.d-stat{background:#fff;border:1px solid #cbd5e1;border-radius:12px;padding:18px 20px;opacity:0;transform:translateY(16px);transition:opacity .6s ease,transform .6s ease}
.d-stat.in{opacity:1;transform:none}
.d-val{font-size:32px;font-weight:700;line-height:1.2;margin:4px 0}
.d-muted{color:#475569;font-size:14px;display:block}
.d-subs{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px;margin-top:36px}
.d-sc{position:relative;text-align:left;background:#fff;border:1px solid #cbd5e1;border-radius:14px;padding:22px 20px 20px 26px;color:#0f172a;transition:transform .25s,box-shadow .25s,border-color .25s}
.d-sc::before{content:"";position:absolute;left:0;top:14px;bottom:14px;width:6px;border-radius:0 6px 6px 0;background:var(--c)}
.d-sc:hover{transform:translateY(-4px);box-shadow:0 10px 24px rgba(15,23,42,.12);border-color:#1d4ed8}
.d-sc b{display:block;font-size:20px}
.d-sc span{color:#475569;font-size:14px}
.d-sc i{font-style:normal;float:right;font-size:22px;color:#1d4ed8;transition:transform .25s}
.d-sc:hover i{transform:translateX(5px)}
.d-cols{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr));gap:32px;margin-top:40px}
.d h2{font-size:20px;font-weight:700;margin-bottom:14px}
.d-card{background:#fff;border:1px solid #cbd5e1;border-radius:12px;padding:20px}
.d-empty{display:grid;gap:14px;justify-items:start}
.d-row{display:flex;justify-content:space-between;align-items:center;gap:16px;width:100%;text-align:left;background:#fff;border:1px solid #cbd5e1;border-left:6px solid #94a3b8;border-radius:12px;padding:14px 18px;margin-bottom:10px;min-height:64px;color:#0f172a;transition:transform .2s,box-shadow .2s}
.d-row:not(:disabled):hover{transform:translateX(4px);box-shadow:0 4px 14px rgba(15,23,42,.1)}
.d-row:disabled{cursor:default}
.d-row b{display:block}
.d-score{font-size:22px;font-weight:700}
.d-trow{display:flex;justify-content:space-between;margin-bottom:6px;gap:12px}
.d-track{height:10px;background:#e2e8f0;border-radius:99px;overflow:hidden}
.d-fill{height:100%;border-radius:99px;transition:width 1.1s cubic-bezier(.65,0,.35,1)}
@media(max-width:560px){.d-name{display:none}}
`;

export default function DashboardPage() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const [exams, setExams] = useState<ExamSummary[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsDTO | null>(null);
  const [loading, setLoading] = useState(true);

  const countdown = useCETCountdown(CET_DATE);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [examsRes, analyticsRes] = await Promise.allSettled([
          api.get("/exams/my"),
          api.get("/results/analytics"),
        ]);
        if (examsRes.status === "fulfilled") setExams(examsRes.value.data);
        if (analyticsRes.status === "fulfilled") setAnalytics(analyticsRes.value.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const totalExams = analytics?.totalExamsAttempted ?? 0;
  const avgScore = analytics?.averageScorePercentage ?? null;
  const bestScore = analytics?.bestScorePercentage ?? null;
  const weakTopics = analytics?.weakTopics ?? [];
  const weakTopic = weakTopics.length > 0 ? weakTopics[0] : null;

  const scoreColor = (p: number) => (p >= 70 ? "#166534" : p >= 50 ? "#92400e" : "#b91c1c");
  const barColor = (p: number) => (p >= 70 ? "#16a34a" : p >= 50 ? "#d97706" : "#dc2626");
  const subjectColor = (n: string) => {
    const x = (n || "").toLowerCase();
    return x.includes("phys") ? "#fbbf24" : x.includes("chem") ? "#34d399" : x.includes("math") ? "#38bdf8" : "#94a3b8";
  };

  const firstName = user?.name?.split(" ")[0] || "there";
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const recentExams = [...exams].filter((e) => e.status === "SUBMITTED").slice(0, 5);
  const topicBars = weakTopics.slice(0, 4);
  const initials = user?.name?.split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase();
  const NUDGES = [
    "One focused chapter beats three scattered ones.",
    "Review every wrong answer. That is where marks hide.",
    "Practise under the clock, at least once a week.",
    "Small daily practice adds up faster than weekend marathons.",
    "Do not skip the explanation, even when you got it right.",
  ];
  const nudge = NUDGES[Math.floor(Date.now() / 86400000) % NUDGES.length];
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (loading) return;
    const id = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(id);
  }, [loading]);

  const stats: [string, string, string, string][] = [
    ["Exams taken", String(totalExams), "#0f172a", "Submitted so far"],
    ["Average", totalExams > 0 && avgScore !== null ? `${avgScore.toFixed(1)}%` : "—", totalExams > 0 && avgScore !== null ? scoreColor(avgScore) : "#0f172a", "Across all exams"],
    ["Best score", bestScore ? `${bestScore.toFixed(1)}%` : "—", bestScore ? "#166534" : "#0f172a", bestScore ? "Personal best" : "No data yet"],
    ["Weakest topic", weakTopic ? weakTopic.topicName : "—", "#b91c1c", weakTopic ? `${Math.round(weakTopic.accuracyPercentage)}% accuracy` : "No data yet"],
  ];

  return (
    <div className="d">
      <style>{CSS}</style>
      <header className="d-nav">
        <span className="d-brand">CET_CELL</span>
        <div className="d-user">
          <span className="d-av" aria-hidden="true">{initials}</span>
          <span className="d-name">{user?.name}</span>
          <button className="d-out" onClick={handleLogout}>Sign out</button>
        </div>
      </header>

      {loading ? (
        <p className="d-wrap" role="status" style={{ padding: 40 }}>Loading your dashboard…</p>
      ) : (
        <>
          <section className="d-hero">
            <div className="d-wrap d-herogrid">
              <div>
                <p className="d-mono" style={{ color: "#93c5fd" }}>{greeting}, {firstName}</p>
                <h1>{weakTopic ? `Next up: ${weakTopic.topicName}` : "Take your first test"}</h1>
                <p className="d-sub">
                  {weakTopic ? `Your lowest topic is at ${Math.round(weakTopic.accuracyPercentage)}%. Start there.` : "A short test shows which chapters need work."}
                </p>
                <div className="d-btns">
                  <button className="d-btn d-gold" onClick={() => navigate("/exam/setup")}>Start a test</button>
                  <button className="d-btn d-ghost" onClick={() => navigate("/analytics")}>View analytics</button>
                </div>
              </div>
              <div className="d-side">
                {countdown && (countdown.days > 0 || countdown.hours > 0) && (
                  <div className="d-count">
                    <span className="d-mono">MHT-CET in</span>
                    <b>{countdown.days}<small>d</small> {countdown.hours}<small>h</small> {countdown.mins}<small>m</small></b>
                  </div>
                )}
                <p className="d-nudge">“{nudge}”</p>
              </div>
            </div>
          </section>

          <main className="d-wrap">
            <div className="d-stats">
              {stats.map(([label, val, color, sub], i) => (
                <div key={label} className={`d-stat${ready ? " in" : ""}`} style={{ transitionDelay: `${i * 80}ms` }}>
                  <p className="d-mono">{label}</p>
                  <p className="d-val" style={{ color, fontSize: label === "Weakest topic" ? 20 : undefined }}>{val}</p>
                  <p className="d-muted">{sub}</p>
                </div>
              ))}
            </div>

            <h2 style={{ marginTop: 36, marginBottom: 0 }}>Practise a subject</h2>
            <div className="d-subs" style={{ marginTop: 14 }}>
              {[["Physics", "#fbbf24"], ["Chemistry", "#10b981"], ["Mathematics", "#0ea5e9"]].map(([n, c]) => (
                <button key={n} className="d-sc" style={{ ["--c" as string]: c }} onClick={() => navigate(`/exam/setup?subject=${n.slice(0, 4).toLowerCase()}`)}>
                  <i aria-hidden="true">→</i><b>{n}</b><span>Pick a chapter and start</span>
                </button>
              ))}
            </div>

            <div className="d-cols">
              <section>
                <h2>Recent tests</h2>
                {recentExams.length === 0 ? (
                  <div className="d-card d-empty">
                    <p>No tests yet.</p>
                    <button className="d-btn d-blue" onClick={() => navigate("/exam/setup")}>Start your first one</button>
                  </div>
                ) : (
                  recentExams.map((exam) => {
                    const pct = exam.attempt?.percentage != null ? Math.round(exam.attempt.percentage) : null;
                    const aid = exam.attempt?.id;
                    return (
                      <button key={exam.id} className="d-row" disabled={!aid} onClick={() => aid && navigate(`/result/${aid}`)} style={{ borderLeftColor: subjectColor(exam.subjectName) }}>
                        <span>
                          <b>{exam.topicName}</b>
                          <span className="d-muted">{exam.subjectName} · {exam.totalQuestions} questions</span>
                        </span>
                        <span className="d-score" style={{ color: pct !== null ? scoreColor(pct) : "#475569" }}>{pct !== null ? `${pct}%` : "—"}</span>
                      </button>
                    );
                  })
                )}
              </section>

              <section>
                <h2>Topics to fix</h2>
                <div className="d-card">
                  {topicBars.length === 0 ? (
                    <p className="d-muted">Finish a test to see which topics need work.</p>
                  ) : (
                    topicBars.map((t) => {
                      const pct = Math.round(t.accuracyPercentage);
                      return (
                        <div key={t.topicId} style={{ marginBottom: 16 }}>
                          <div className="d-trow"><span>{t.topicName}</span><b style={{ color: scoreColor(pct) }}>{pct}%</b></div>
                          <div className="d-track"><div className="d-fill" style={{ width: ready ? `${pct}%` : 0, background: barColor(pct) }} /></div>
                        </div>
                      );
                    })
                  )}
                </div>
              </section>
            </div>
          </main>
        </>
      )}
    </div>
  );
}
