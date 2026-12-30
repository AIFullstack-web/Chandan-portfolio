import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Activity, CircleCheck, Pause, Play, Terminal } from "lucide-react";

const workflow = [
  { label: "PROMPT", line: "Design an event-aware security monitor", x: "18%", y: "27%" },
  { label: "ARCHITECTURE", line: "Spring Boot API → FastAPI model service", x: "62%", y: "32%" },
  { label: "PIPELINE", line: "mvn test  ·  pytest  ·  docker build", x: "28%", y: "72%" },
  { label: "ANOMALY CHECK", line: "Isolation Forest: 0.94 confidence", x: "76%", y: "62%" },
  { label: "HEALTH", line: "200 OK  ·  p95 84ms  ·  all systems green", x: "52%", y: "48%" },
];

export function DevCursorSim() {
  const reduced = useReducedMotion();
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(!reduced);
  const active = workflow[step];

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
        <span><Terminal size={13} /> sentinel-orchestrator.ts</span>
        <span className="sim-runtime"><span className="live-dot" /> LIVE SIMULATION</span>
      </div>
      <div className="dev-sim-grid">
        <aside className="ide-sidebar">
          <span className="ide-label">WORKSPACE</span>
          <span className="ide-item selected">⌘ orchestrator</span>
          <span className="ide-item">◈ model-service</span>
          <span className="ide-item">▤ api-contract.json</span>
          <span className="ide-label">PIPELINE</span>
          {["Spring Boot", "FastAPI", "Isolation Forest"].map((label, index) => (
            <span className={`pipeline-step ${step >= index + 1 ? "done" : ""}`} key={label}>
              <span className="pipeline-node">{step >= index + 1 ? <CircleCheck size={11} /> : `0${index + 1}`}</span>{label}
            </span>
          ))}
        </aside>
        <div className="ide-editor">
          <div className="editor-lines" aria-hidden="true">{Array.from({ length: 8 }, (_, i) => <span key={i}>{String(i + 1).padStart(2, "0")}</span>)}</div>
          <div className="editor-code">
            <div><span className="code-purple">const</span> workflow = <span className="code-yellow">async</span> () =&gt; {"{"}</div>
            <div className="indent"><span className="code-purple">const</span> event = <span className="code-yellow">await</span> request.json();</div>
            <div className="indent"><span className="code-purple">const</span> features = <span className="code-blue">extractSignals</span>(event);</div>
            <div className={`indent sim-code-active ${step >= 1 ? "complete" : ""}`}>
              <span className="code-purple">const</span> anomaly = <span className="code-yellow">await</span> model.score(features);
            </div>
            <div className="indent"><span className="code-purple">return</span> {"{"} status: <span className="code-green">"healthy"</span>, score: anomaly {"}"};</div>
            <div>{"}"};</div>
            <motion.div
              className="virtual-cursor"
              aria-hidden="true"
              animate={reduced ? { left: "20%", top: "35%" } : { left: active.x, top: active.y }}
              transition={{ duration: 1.1, ease: "easeInOut" }}
            />
          </div>
          <div className="editor-output">
            <span className="output-label">{active.label}</span>
            <motion.code key={active.line} initial={reduced ? false : { opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}>
              {active.line}
            </motion.code>
            <span className={`health-chip ${step === 4 ? "healthy" : ""}`}><Activity size={12} /> {step === 4 ? "HEALTHY" : "PROCESSING"}</span>
          </div>
        </div>
      </div>
      <div className="sim-footer">
        <span><span className="terminal-prompt">$</span> java -jar sentinel-api.jar --profile=production</span>
        <button type="button" className="sim-toggle" onClick={() => setPlaying((value) => !value)} aria-pressed={playing}>
          {playing ? <Pause size={13} /> : <Play size={13} />} {playing ? "Pause" : "Play"}
        </button>
      </div>
      {reduced && <p className="motion-note">Reduced motion is enabled. Use Play to run the workflow.</p>}
    </section>
  );
}
