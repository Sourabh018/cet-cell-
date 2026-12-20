import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ExamService } from "../services/ExamService";
import FlowShell from "../components/FlowShell";

const RULES = [
  "Questions are drawn fresh from the topic bank each session.",
  "The 60-minute timer starts the moment the exam loads.",
  "Negative marking applies. Wrong answers cost marks.",
  "Skipped questions count as unanswered.",
  "Do not switch tabs or windows during the attempt.",
];

export default function ExamInstructionsPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const subjectId = params.get("subjectId");
  const topicId = params.get("topicId");
  const subjectName = location.state?.subjectName || "Selected subject";
  const topicName = location.state?.topicName || "Selected topic";

  const [accepted, setAccepted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleStart = async () => {
    if (!subjectId || !topicId) { setError("Missing subject or topic. Go back and select again."); return; }
    setIsLoading(true); setError("");
    try {
      const exam = await ExamService.createExam(subjectId, topicId);
      navigate(`/exam/${exam.id}`);
    } catch (err: any) {
      setError(err.response?.data?.error || "Failed to create exam.");
      setIsLoading(false);
    }
  };

  return (
    <FlowShell step={4} backTo="/exam/setup">
      <div className="fx-card fx-in">
        <div style={{ padding: "24px 28px", background: "radial-gradient(600px 300px at 100% 0,#1e3a8a,#0b1220 75%)", color: "#fff" }}>
          <p className="fx-mono" style={{ color: "#93c5fd" }}>{subjectName.toUpperCase()}</p>
          <h1 style={{ marginTop: 4 }}>{topicName}</h1>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", borderBottom: "1px solid #cbd5e1", textAlign: "center" }}>
          {[["Questions", "Full bank"], ["Marking", "Negative"], ["Duration", "60 min"]].map(([l, v], i) => (
            <div key={l} style={{ padding: "14px 8px", borderLeft: i ? "1px solid #cbd5e1" : 0 }}>
              <p className="fx-mono">{l}</p><p style={{ fontWeight: 700 }}>{v}</p>
            </div>
          ))}
        </div>

        <div style={{ padding: "8px 28px 28px" }}>
          <h2>Before you begin</h2>
          <ol style={{ listStyle: "none", padding: 0, margin: 0 }}>
            {RULES.map((r, i) => (
              <li key={r} className="fx-in" style={{ display: "flex", gap: 14, alignItems: "flex-start", padding: "12px 0", borderTop: i ? "1px solid #e2e8f0" : 0, animationDelay: `${200 + i * 110}ms` }}>
                <span className="fx-dot" style={{ width: 28, height: 28, fontSize: 13, background: "#dbeafe", color: "#1e3a8a" }}>{i + 1}</span>
                <span style={{ paddingTop: 2 }}>{r}</span>
              </li>
            ))}
          </ol>

          <label style={{ display: "flex", gap: 14, alignItems: "center", marginTop: 20, padding: 16, minHeight: 56, borderRadius: 12, cursor: "pointer", transition: "all .3s", border: `1.5px solid ${accepted ? "#1d4ed8" : "#94a3b8"}`, background: accepted ? "#eff6ff" : "#fff" }}>
            <input type="checkbox" checked={accepted} onChange={(e) => setAccepted(e.target.checked)} style={{ width: 22, height: 22, accentColor: "#1d4ed8" }} />
            <span style={{ fontWeight: 500 }}>I have read the instructions and I am ready.</span>
          </label>

          {error && (
            <div className="fx-err" role="alert">
              {error}
              {error.toLowerCase().includes("no questions") && <button className="fx-ghost" style={{ display: "block", marginTop: 10 }} onClick={() => navigate("/exam/setup")}>Choose another chapter</button>}
            </div>
          )}
        </div>
      </div>

      <div className="fx-bar">
        <div>
          <span style={{ color: "#334155" }}>{accepted ? "Good luck." : "Tick the box to start."}</span>
          <button className="fx-cta" disabled={!accepted || isLoading} onClick={handleStart}>{isLoading ? "Preparing your test…" : "Start exam →"}</button>
        </div>
      </div>
    </FlowShell>
  );
}
