import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import api from "../api/axios";
import FlowShell from "../components/FlowShell";
import type { Subject, Topic } from "../types";

const subjectColor = (n: string) => {
  const x = n.toLowerCase();
  return x.includes("phys") ? "#fbbf24" : x.includes("chem") ? "#10b981" : x.includes("math") ? "#0ea5e9" : "#94a3b8";
};

export default function ExamSetupPage() {
  const navigate = useNavigate();
  const wanted = useSearchParams()[0].get("subject")?.toLowerCase();
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [loaded, setLoaded] = useState({ s: false, t: false });
  const [selectedClass, setSelectedClass] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("");
  const [selectedTopic, setSelectedTopic] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    setLoaded((l) => ({ ...l, s: false }));
    if (!selectedClass) { setSubjects([]); return; }
    api.get<Subject[]>(`/subjects/class/${selectedClass}`)
      .then((res) => {
        setSubjects(res.data);
        const hit = wanted && res.data.find((x) => x.name.toLowerCase().includes(wanted));
        if (hit) setSelectedSubject(hit.id);
      })
      .catch(() => setError("Could not load subjects. Is the backend running?"))
      .finally(() => setLoaded((l) => ({ ...l, s: true })));
  }, [selectedClass]);

  useEffect(() => {
    setLoaded((l) => ({ ...l, t: false }));
    if (!selectedSubject || !selectedClass) { setTopics([]); return; }
    api.get<Topic[]>(`/topics/subject/${selectedSubject}/class/${selectedClass}`)
      .then((res) => setTopics(res.data))
      .catch(() => setError("Could not load topics."))
      .finally(() => setLoaded((l) => ({ ...l, t: true })));
  }, [selectedSubject, selectedClass]);

  const subject = subjects.find((s) => s.id === selectedSubject);
  const topic = topics.find((t) => t.id === selectedTopic);
  const step = !selectedClass ? 1 : !selectedSubject ? 2 : !selectedTopic ? 3 : 4;

  const goNext = () => {
    if (!subject || !topic) { setError("Select class, subject and topic to continue."); return; }
    navigate(`/exam/instructions?subjectId=${selectedSubject}&topicId=${selectedTopic}`, {
      state: { subjectName: subject.name, topicName: topic.name },
    });
  };

  return (
    <FlowShell step={step} backTo="/dashboard">
      <p className="fx-mono">NEW TEST</p>
      <h1>What do you want to practise?</h1>

      <h2>1. Class</h2>
      <div className="fx-grid">
        {["11", "12"].map((c) => (
          <button key={c} className={`fx-opt${selectedClass === c ? " sel" : ""}`} aria-pressed={selectedClass === c}
            onClick={() => { setSelectedClass(c); setSelectedSubject(""); setSelectedTopic(""); setError(""); }}>
            Class {c}<small>{c === "11" ? "Std 11 syllabus" : "Std 12 syllabus"}</small>
          </button>
        ))}
      </div>

      {selectedClass && (
        <div className="fx-in" key={`s${selectedClass}`}>
          <h2>2. Subject</h2>
          {loaded.s && subjects.length === 0 ? <p>No subjects found for this class.</p> : (
            <div className="fx-grid">
              {subjects.map((s, i) => (
                <button key={s.id} className={`fx-opt${selectedSubject === s.id ? " sel" : ""}`} aria-pressed={selectedSubject === s.id}
                  style={{ ["--c" as string]: subjectColor(s.name), animationDelay: `${i * 70}ms` }}
                  onClick={() => { setSelectedSubject(s.id); setSelectedTopic(""); setError(""); }}>
                  {s.name}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {selectedSubject && (
        <div className="fx-in" key={`t${selectedSubject}`}>
          <h2>3. Chapter</h2>
          {loaded.t && topics.length === 0 ? <p>No chapters found.</p> : (
            <div className="fx-grid">
              {topics.map((t, i) => (
                <button key={t.id} className={`fx-opt fx-in${selectedTopic === t.id ? " sel" : ""}`} aria-pressed={selectedTopic === t.id}
                  style={{ ["--c" as string]: subject ? subjectColor(subject.name) : undefined, animationDelay: `${Math.min(i, 12) * 40}ms` }}
                  onClick={() => { setSelectedTopic(t.id); setError(""); }}>
                  {t.name}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {error && <div className="fx-err" role="alert">{error}</div>}

      <div className="fx-bar">
        <div>
          <span style={{ color: "#334155" }}>
            {topic ? <><b>{topic.name}</b> · {subject?.name} · Class {selectedClass}</> : "Choose class, subject and chapter"}
          </span>
          <button className="fx-cta" disabled={!topic} onClick={goNext}>Continue →</button>
        </div>
      </div>
    </FlowShell>
  );
}
