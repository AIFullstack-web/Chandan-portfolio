import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowDown, ArrowRight, MousePointer2, RotateCcw, Zap } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { profileData } from "../data/profileData";

const beatTimes = [1200, 2500, 3800, 5000];

function markIntroSeen() {
  try {
    sessionStorage.setItem("dev_intro_seen", "true");
  } catch {
    // The intro remains usable when browser storage is unavailable.
  }
}

export function DevIntro() {
  const navigate = useNavigate();
  const reducedMotion = useReducedMotion();
  const [beat, setBeat] = useState(reducedMotion ? 4 : 0);
  const [ready, setReady] = useState(false);
  const [cursorPosition, setCursorPosition] = useState({ x: 0, y: 0 });
  const touchStartY = useRef<number | null>(null);
  const handledInitialVisit = useRef(false);
  const sendButtonRef = useRef<HTMLButtonElement>(null);
  const responseRef = useRef<HTMLDivElement>(null);
  const traceButtonRef = useRef<HTMLButtonElement>(null);
  const exploreButtonRef = useRef<HTMLButtonElement>(null);

  const enterPortfolio = useCallback(() => {
    markIntroSeen();
    navigate("/dev/home", { replace: true });
  }, [navigate]);

  useEffect(() => {
    if (handledInitialVisit.current) return;
    handledInitialVisit.current = true;
    try {
      if (sessionStorage.getItem("dev_intro_seen") === "true") {
        navigate("/dev/home", { replace: true });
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
    const targets = [sendButtonRef, responseRef, traceButtonRef, exploreButtonRef];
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
    <main className="dev-intro-app">
      <div className="dev-intro-grid" aria-hidden="true" />
      <header className="dev-intro-header">
        <a className="dev-intro-brand" href="#/dev" aria-label={`${profileData.name}, AI Developer profile`}>
          <span className="dev-intro-mark"><Zap size={15} /></span>
          <span className="dev-intro-brand-copy"><span>CHANDAN<span className="dev-intro-dot">.</span></span><small>AI-NATIVE ENGINEERING</small></span>
        </a>
        <button className="dev-intro-skip" type="button" onClick={enterPortfolio}>Skip Intro <ArrowRight size={15} /></button>
      </header>

      <section className="dev-intro-content" aria-labelledby="dev-intro-title">
        <div className="dev-intro-copy">
          <span className="dev-intro-eyebrow"><i /> AI-NATIVE SOFTWARE DEVELOPMENT</span>
          <h1 id="dev-intro-title">Ideas into<br /><span>working systems.</span></h1>
          <p>A quick look at how I connect backend services, machine learning, and measurable engineering decisions.</p>
        </div>

        <div className="cinematic-workspace">
          <div className="cinematic-windowbar">
            <span className="cinematic-dots"><i /><i /><i /></span>
            <span>CHANDAN / API WORKSPACE</span>
            <span className="cinematic-env">LOCAL · READY</span>
          </div>
          <div className="cinematic-request">
            <span className="cinematic-method">GET</span>
            <code>/api/v1/chandan/mindset</code>
            <button ref={sendButtonRef} className={beat >= 1 ? "sent" : ""} type="button" onClick={() => setBeat((current) => Math.max(current, 1))}>Send</button>
          </div>
          <motion.div
            ref={responseRef}
            className="cinematic-response"
            initial={false}
            animate={{ opacity: beat >= 1 ? 1 : 0, y: beat >= 1 ? 0 : 5 }}
            transition={{ duration: reducedMotion ? 0 : 0.28 }}
          >
            <div className="cinematic-response-head"><span>RESPONSE</span><b className={beat >= 1 ? "response-ready" : ""}>200 OK <i>· 18ms</i></b></div>
            <pre>{`{
  "role": "AI-Native SDE",
  "stack": ["Java 21", "Spring Boot", "FastAPI", "Next.js"],
  "flagship": "SentinelAI"
}`}</pre>
          </motion.div>
          <div className="cinematic-pipeline">
            <div className="cinematic-pipeline-label"><span>REQUEST TRACE</span><span>3 SERVICES</span></div>
            <div className="cinematic-pipeline-nodes">
              {["Spring Boot API", "FastAPI ML", "Isolation Forest"].map((node, index) => (
                <div className={`cinematic-node ${beat >= 2 ? "lit" : ""}`} key={node}>
                  <span>{String(index + 1).padStart(2, "0")}</span>{node}
                </div>
              ))}
            </div>
            <button ref={traceButtonRef} className="cinematic-trace" type="button" onClick={() => setBeat((current) => Math.max(current, 2))}><Zap size={12} /> Run Trace</button>
          </div>
          {!reducedMotion && ready && (
            <motion.div
              key={`pointer-${beat}`}
              className={`cinematic-cursor ${beat === 0 || beat === 2 ? "clicking" : ""}`}
              aria-hidden="true"
              style={{ left: 0, top: 0 }}
              initial={false}
              animate={{ x: cursorPosition.x, y: cursorPosition.y }}
              transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            >
              <MousePointer2 size={22} fill="white" />
              {(beat === 0 || beat === 2) && <span className="cursor-ripple" />}
            </motion.div>
          )}
        </div>

        <div className="dev-intro-actions">
          <button className="dev-intro-replay" type="button" onClick={replay} aria-label="Replay intro" title="Replay intro"><RotateCcw size={15} /><span>Replay</span></button>
          <button ref={exploreButtonRef} className={`dev-intro-explore ${beat >= 3 ? "ready" : ""}`} type="button" onClick={enterPortfolio}>
            Explore Portfolio <ArrowRight size={17} />
          </button>
        </div>
        <button className="dev-intro-scroll" type="button" onClick={enterPortfolio}><ArrowDown size={13} /> Scroll to enter</button>
      </section>
    </main>
  );
}
