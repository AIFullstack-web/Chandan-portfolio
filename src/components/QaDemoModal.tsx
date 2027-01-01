import { useEffect, useRef, useState } from "react";
import { Check, CircleAlert, Play, RotateCcw, X } from "lucide-react";
import playback from "../data/qaDemoPlayback.json";
import type { Project } from "../data/profileData";

type DemoKind = "veeva" | "orangehrm";
type ViewMode = "logs" | "browser";
type DemoLog = (typeof playback.veeva.logs)[number];

interface QaDemoModalProps {
  project: Project;
  onClose: () => void;
}

export function QaDemoModal({ project, onClose }: QaDemoModalProps) {
  const kind: DemoKind = project.name.startsWith("Veeva") ? "veeva" : "orangehrm";
  const demo = playback[kind];
  const logs: DemoLog[] = demo.logs;
  const [visibleLogs, setVisibleLogs] = useState(1);
  const [view, setView] = useState<ViewMode>("logs");
  const closeButton = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onCloseRef.current();
    };
    window.addEventListener("keydown", handleKeyDown);
    closeButton.current?.focus();
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      previousFocus?.focus();
    };
  }, []);

  useEffect(() => {
    if (visibleLogs >= logs.length) return;
    const timer = window.setTimeout(() => setVisibleLogs((count) => count + 1), 430);
    return () => window.clearTimeout(timer);
  }, [visibleLogs, logs.length]);

  const replay = () => {
    setVisibleLogs(1);
    setView("logs");
  };

  return (
    <div className="demo-modal-backdrop" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <section className="demo-modal" role="dialog" aria-modal="true" aria-labelledby="demo-title">
        <header className="demo-modal-header">
          <div>
            <span className="demo-label">SIMULATED PLAYBACK · NOT A LIVE TEST RUN</span>
            <h2 id="demo-title">{project.name}</h2>
          </div>
          <button ref={closeButton} className="demo-close" type="button" aria-label="Close demo" onClick={onClose}><X size={18} /></button>
        </header>

        <div className="demo-tabs" role="tablist" aria-label="Demo playback view">
          <button type="button" role="tab" aria-controls="demo-playback" aria-selected={view === "logs"} className={view === "logs" ? "active" : ""} onClick={() => setView("logs")}>CI Log View</button>
          <button type="button" role="tab" aria-controls="demo-playback" aria-selected={view === "browser"} className={view === "browser" ? "active" : ""} onClick={() => setView("browser")}>Browser Replay · Simulated</button>
        </div>

        {view === "logs" ? (
          <div id="demo-playback" className="demo-terminal" role="tabpanel" aria-live="polite">
            <div className="demo-terminal-top"><span>mvn test · TestNG</span><span className="demo-status"><i /> DEMO</span></div>
            {logs.slice(0, visibleLogs).map((log, index) => (
              <p className={`demo-log ${log.level}`} key={`${log.text}-${index}`}>{log.text}</p>
            ))}
            {visibleLogs < logs.length && <span className="demo-caret" aria-label="Playback in progress" />}
          </div>
        ) : (
          <div id="demo-playback" className={`browser-replay ${kind}`} role="tabpanel">
            <p className="replay-disclaimer">Illustrative browser-flow animation; no browser or test suite is running.</p>
            {kind === "veeva" ? (
              <div className="parallel-browsers">
                {[1, 2].map((worker) => (
                  <div className="replay-browser" key={worker}>
                    <div className="replay-browser-bar"><i /><i /><i /><span>Chrome · Worker {worker}</span></div>
                    <div className="replay-window">
                      <span>northstar / checkout</span>
                      <b>{worker === 1 ? "Sign in" : "Your cart"}</b>
                      <div className="replay-input">test.user@example.com</div>
                      <div className="replay-button">{worker === 1 ? "Login" : "Complete order"}</div>
                      <small><Check size={12} /> {worker === 1 ? "Login assertion passed" : "Checkout assertion passed"}</small>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="orange-flow">
                {demo.browserSteps.map((step, index) => (
                  <div className="orange-flow-step" key={step} style={{ animationDelay: `${index * 650}ms` }}>
                    <span>{String(index + 1).padStart(2, "0")}</span>
                    <b>{step}</b>
                    {index < demo.browserSteps.length - 1 && <i />}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {demo.summary && (
          <div className="demo-summary" aria-label="Illustrative demo summary">
            <span>Tests run <b>{demo.summary.testsRun}</b></span>
            <span>Passed <b>{demo.summary.passed}</b></span>
            <span>Failed <b>{demo.summary.failed}</b></span>
            <span>Duration <b>{demo.summary.duration}</b></span>
          </div>
        )}

        <footer className="demo-modal-footer">
          <p><CircleAlert size={14} /> Pre-scripted UI demo only. It does not execute Maven, Selenium, or TestNG.</p>
          <div className="demo-footer-actions">
            <button type="button" className="demo-replay" onClick={replay}><RotateCcw size={14} /> Replay</button>
            <button type="button" className="demo-done" onClick={onClose}><Play size={14} /> Close demo</button>
          </div>
        </footer>
      </section>
    </div>
  );
}
