import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Activity, CircleCheck, Pause, Play, Terminal, TriangleAlert } from "lucide-react";

const workflow = [
  { label: "PROMPT", line: "Design an event-aware security monitor", x: "18%", y: "27%" },
  { label: "ARCHITECTURE", line: "Spring Boot API → FastAPI model service", x: "62%", y: "32%" },
  { label: "PIPELINE", line: "mvn test  ·  pytest  ·  docker build", x: "28%", y: "72%" },
  { label: "ANOMALY CHECK", line: "Isolation Forest: 0.94 confidence", x: "76%", y: "62%" },
  { label: "HEALTH", line: "200 OK  ·  p95 84ms  ·  all systems green", x: "52%", y: "48%" },
];

const sourceFiles = {
  orchestrator: {
    label: "SentinelController.java",
    code: `@PostMapping("/events")
public ResponseEntity<SignalResponse> analyze(
    @RequestBody SignalEvent event) {
  var signals = extractor.extract(event);
  var score = modelClient.score(signals);
  return ResponseEntity.ok(
      new SignalResponse("__DEMO_STATUS__", score));
}`,
  },
  model: {
    label: "isolation_forest.py",
    code: `def score_event(features: list[float]) -> dict:
    prediction = model.predict([features])[0]
    score = model.decision_function([features])[0]
    return {
        "status": "flagged" if prediction < 0 else "__DEMO_STATUS__",
        "score": float(score),
    }`,
  },
  contract: {
    label: "api-contract.json",
    code: `{
  "eventId": "evt-2048",
  "features": [0.12, 0.81, 0.34],
  "response": {
    "status": "__DEMO_STATUS__",
    "score": 0.94
  }
}`,
  },
} as const;

type SourceFile = keyof typeof sourceFiles;

export function DevCursorSim({ autoPlay = true }: { autoPlay?: boolean }) {
  const reduced = useReducedMotion();
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(autoPlay && !reduced);
  const [activeFile, setActiveFile] = useState<SourceFile>("orchestrator");
  const [anomaly, setAnomaly] = useState(false);
  const active = workflow[step];
  const selectedSource = sourceFiles[activeFile];
  const displayedCode = selectedSource.code.replaceAll("__DEMO_STATUS__", anomaly ? "flagged" : "healthy");

  useEffect(() => {
    if (reduced || !playing) return;
    const timer = window.setInterval(() => setStep((current) => (current + 1) % workflow.length), 2300);
    return () => window.clearInterval(timer);
  }, [playing, reduced]);

  useEffect(() => {
    if (reduced) setPlaying(false);
  }, [reduced]);

  return (
    <section className="sim-panel" aria-label="AI-native development workflow simulation">
      <div className="sim-topbar">
        <div className="window-dots"><i /><i /><i /></div>
        <span><Terminal size={13} /> {selectedSource.label}</span>
        <span className="sim-runtime"><span className="live-dot" /> LIVE SIMULATION</span>
      </div>
      <div className="dev-sim-grid">
        <aside className="ide-sidebar">
          <span className="ide-label">WORKSPACE</span>
          {(Object.keys(sourceFiles) as SourceFile[]).map((file) => (
            <button
              className={`ide-item ${activeFile === file ? "selected" : ""}`}
              key={file}
              type="button"
              aria-pressed={activeFile === file}
              onClick={() => setActiveFile(file)}
            >
              {file === "orchestrator" ? "⌘ orchestrator" : file === "model" ? "◈ model-service" : "▤ api-contract.json"}
            </button>
          ))}
          <span className="ide-label">PIPELINE</span>
          <div className="pipeline-flow">
            {playing && !reduced && <motion.span className="pipeline-pulse" aria-hidden="true" animate={{ top: ["3px", "71px"] }} transition={{ duration: 2.4, repeat: Infinity, ease: "linear" }} />}
            {["Spring Boot", "FastAPI", "Isolation Forest"].map((label, index) => (
              <span className={`pipeline-step ${step >= index + 1 ? "done" : ""} ${anomaly && index === 2 ? "flagged" : ""}`} key={label}>
                <span className="pipeline-node">
                  {anomaly && index === 2 ? <TriangleAlert size={11} /> : step >= index + 1 ? <CircleCheck size={11} /> : `0${index + 1}`}
                </span>{label}
              </span>
            ))}
          </div>
        </aside>
        <div className="ide-editor">
          <div className="editor-code source-view">
            <pre>{displayedCode}</pre>
            <motion.div
              className="virtual-cursor"
              aria-hidden="true"
              animate={reduced ? { left: "20%", top: "35%" } : { left: active.x, top: active.y }}
              transition={{ duration: 1.1, ease: "easeInOut" }}
            />
          </div>
          <div className="editor-output">
            <span className="output-label">{anomaly ? "ANOMALY CHECK" : active.label}</span>
            <motion.code key={active.line} initial={reduced ? false : { opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}>
              {anomaly ? "Isolation Forest: anomaly flagged" : active.line}
            </motion.code>
            <span className={`health-chip ${anomaly ? "flagged" : step === 4 ? "healthy" : ""}`}>
              {anomaly ? <TriangleAlert size={12} /> : <Activity size={12} />} {anomaly ? "FLAGGED" : step === 4 ? "HEALTHY" : "PROCESSING"}
            </span>
          </div>
        </div>
      </div>
      <div className="sim-footer">
        <span><span className="terminal-prompt">$</span> Spring Boot → FastAPI → Isolation Forest</span>
        <div className="sim-actions">
          <button type="button" className="sim-toggle anomaly-toggle" onClick={() => setAnomaly((value) => !value)} aria-pressed={anomaly}>
            <TriangleAlert size={13} /> {anomaly ? "Clear anomaly" : "Trigger anomaly"}
          </button>
          <button type="button" className="sim-toggle" onClick={() => setPlaying((value) => !value)} aria-pressed={playing}>
            {playing ? <Pause size={13} /> : <Play size={13} />} {playing ? "Pause" : "Play"}
          </button>
        </div>
      </div>
      {reduced && <p className="motion-note">Reduced motion is enabled. Use Play to run the workflow.</p>}
    </section>
  );
}
