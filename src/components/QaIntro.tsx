import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowDown, ArrowRight, Check, MousePointer2, RotateCcw, ShieldCheck } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { profileData } from "../data/profileData";

const beatTimes = [1200, 2500, 3800, 5000];

function markIntroSeen() {
  try {
    sessionStorage.setItem("qa_intro_seen", "true");
  } catch {
    // The intro remains usable when browser storage is unavailable.
  }
}

export function QaIntro() {
  const navigate = useNavigate();
  const reducedMotion = useReducedMotion();
  const [beat, setBeat] = useState(reducedMotion ? 4 : 0);
  const [ready, setReady] = useState(false);
  const [cursorPosition, setCursorPosition] = useState({ x: 0, y: 0 });
  const touchStartY = useRef<number | null>(null);
  const handledInitialVisit = useRef(false);
  const runButtonRef = useRef<HTMLButtonElement>(null);
  const threadGridRef = useRef<HTMLDivElement>(null);
  const summaryRef = useRef<HTMLDivElement>(null);
  const exploreButtonRef = useRef<HTMLButtonElement>(null);

  const enterPortfolio = useCallback(() => {
    markIntroSeen();
    navigate("/qa/home", { replace: true });
  }, [navigate]);

  useEffect(() => {
    if (handledInitialVisit.current) return;
    handledInitialVisit.current = true;
    try {
      if (sessionStorage.getItem("qa_intro_seen") === "true") {
        navigate("/qa/home", { replace: true });
        return;
      }
    } catch {
      // Continue with the intro if session storage is blocked.
    }
    markIntroSeen();
    setReady(true);
  }, [navigate]);

  useEffect(() => {
    if (!ready) return;
    if (reducedMotion) {
      setBeat(4);
      return;
    }
    const timers = beatTimes.map((time, index) =>
      window.setTimeout(() => setBeat((current) => Math.max(current, index + 1)), time),
    );
    return () => timers.forEach(window.clearTimeout);
  }, [ready, reducedMotion]);

  useEffect(() => {
    if (!ready || reducedMotion) return;
    const targets = [runButtonRef, threadGridRef, summaryRef, exploreButtonRef];
    const target = targets[Math.min(beat, targets.length - 1)].current;
    if (!target) return;
    const positionCursor = () => {
      const bounds = target.getBoundingClientRect();
      setCursorPosition({ x: bounds.left + bounds.width / 2, y: bounds.top + bounds.height / 2 });
    };
    positionCursor();
    window.addEventListener("resize", positionCursor);
    return () => window.removeEventListener("resize", positionCursor);
  }, [beat, ready, reducedMotion]);

  useEffect(() => {
    if (!ready) return;
    const onWheel = (event: WheelEvent) => {
      if (event.deltaY > 0) enterPortfolio();
    };
    const onScroll = () => {
      if (window.scrollY > 20) enterPortfolio();
    };
    const onTouchStart = (event: TouchEvent) => {
      touchStartY.current = event.touches[0]?.clientY ?? null;
    };
    const onTouchEnd = (event: TouchEvent) => {
      const endY = event.changedTouches[0]?.clientY;
      if (touchStartY.current !== null && endY !== undefined && touchStartY.current - endY > 30) {
        enterPortfolio();
      }
      touchStartY.current = null;
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (["ArrowDown", "PageDown", " "].includes(event.key)) enterPortfolio();
    };
    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [enterPortfolio, ready]);

  const replay = () => {
    setBeat(0);
    if (reducedMotion) {
      setBeat(4);
      return;
    }
    setReady(false);
    window.requestAnimationFrame(() => setReady(true));
  };

  return (
    <main className="qa-intro-app">
      <div className="qa-intro-grid" aria-hidden="true" />
      <header className="qa-intro-header">
        <a className="qa-intro-brand" href="#/qa" aria-label={`${profileData.name}, QA Automation profile`}>
          <span className="qa-intro-mark"><ShieldCheck size={16} /></span>
          <span className="qa-intro-brand-copy"><span>CHANDAN<span>.</span></span><small>QUALITY ENGINEERING</small></span>
        </a>
        <button className="qa-intro-skip" type="button" onClick={enterPortfolio}>Skip Intro <ArrowRight size={15} /></button>
      </header>

      <section className="qa-intro-content" aria-labelledby="qa-intro-title">
        <div className="qa-intro-copy">
          <span className="qa-intro-eyebrow"><i /> JAVA QA AUTOMATION & SDET</span>
          <h1>Confidence,<br /><span>by design.</span></h1>
          <p>A quick trace through parallel browser checks, API contracts, and a clean CI signal.</p>
        </div>

        <div className="qa-runner-window">
          <div className="qa-runner-titlebar">
            <span className="qa-runner-dots"><i /><i /><i /></span>
            <span>CHANDAN / TEST RUNNER</span>
            <span className="qa-runner-status"><i /> SIMULATED RUN</span>
          </div>
          <div className="qa-command-bar">
            <code><span>$</span> mvn test -Psmoke-regression</code>
            <button
              ref={runButtonRef}
              className={`qa-run-button ${beat === 0 ? "running" : ""}`}
              type="button"
              onClick={() => setBeat((current) => Math.max(current, 1))}
            >
              <span className="qa-run-icon" /> Run Suite
            </button>
          </div>
          <motion.div
            ref={threadGridRef}
            className="qa-thread-grid"
            initial={false}
            animate={{ opacity: beat >= 1 ? 1 : 0.4, y: beat >= 1 ? 0 : 5 }}
            transition={{ duration: reducedMotion ? 0 : 0.25 }}
          >
            <div className="qa-thread-heading"><span>PARALLEL EXECUTION</span><span>3 WORKERS</span></div>
            {[
              { name: "Thread-1", suite: "Login & Auth", time: "1.1s" },
              { name: "Thread-2", suite: "PIM Workflow", time: "1.4s" },
              { name: "Thread-3", suite: "API Contract", time: "0.6s" },
            ].map((thread, index) => (
              <div className="qa-thread-row" key={thread.name}>
                <span className="qa-thread-name">{thread.name}</span>
                <span className="qa-thread-suite">{thread.suite}</span>
                <div className="qa-progress-track">
                  <motion.span
                    className="qa-progress-fill"
                    initial={false}
                    animate={{ width: beat >= 1 ? "100%" : "0%" }}
                    transition={{ duration: reducedMotion ? 0 : 0.55, delay: reducedMotion ? 0 : index * 0.14, ease: [0.2, 0.75, 0.25, 1] }}
                  />
                </div>
                <motion.span
                  className="qa-pass-badge"
                  initial={false}
                  animate={{ opacity: beat >= 1 ? 1 : 0, scale: beat >= 1 ? 1 : 0.85 }}
                  transition={{ duration: reducedMotion ? 0 : 0.22, delay: reducedMotion ? 0 : 0.45 + index * 0.14 }}
                >
                  <Check size={11} /> PASS <small>{thread.time}</small>
                </motion.span>
              </div>
            ))}
          </motion.div>
          <motion.div
            ref={summaryRef}
            className="qa-ci-summary"
            initial={false}
            animate={{ opacity: beat >= 2 ? 1 : 0, y: beat >= 2 ? 0 : 7 }}
            transition={{ duration: reducedMotion ? 0 : 0.28 }}
          >
            <div className="qa-ci-metrics"><b>24 <small>Passed</small></b><i /><b>0 <small>Failed</small></b><i /><b>0 <small>Flaky</small></b></div>
            <span className="qa-ci-stack">POM + TestNG + BDD Cucumber</span>
            <motion.span className="qa-allure-mock" title="Illustrative report preview only" animate={{ opacity: beat === 2 ? 1 : 0, scale: beat === 2 ? 1 : 0.94 }} transition={{ duration: 0.18 }}>
              <ShieldCheck size={12} /> View Allure Report
            </motion.span>
          </motion.div>
          {!reducedMotion && ready && (
            <motion.div
              key={`qa-pointer-${beat}`}
              className={`qa-intro-cursor ${beat === 0 ? "clicking" : ""}`}
              aria-hidden="true"
              style={{ left: 0, top: 0 }}
              initial={false}
              animate={{ x: cursorPosition.x, y: cursorPosition.y }}
              transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            >
              <MousePointer2 size={22} fill="white" />
              {beat === 0 && <span className="qa-cursor-ripple" />}
            </motion.div>
          )}
        </div>

        <div className="qa-intro-actions">
          <button className="qa-intro-replay" type="button" onClick={replay} aria-label="Replay QA intro" title="Replay intro"><RotateCcw size={15} /><span>Replay</span></button>
          <button
            ref={exploreButtonRef}
            className={`qa-intro-explore ${beat >= 3 ? "ready" : ""}`}
            type="button"
            onClick={enterPortfolio}
          >
            Explore QA Track <ArrowRight size={17} />
          </button>
        </div>
        <button className="qa-intro-scroll" type="button" onClick={enterPortfolio}><ArrowDown size={13} /> Scroll to enter</button>
      </section>
    </main>
  );
}
