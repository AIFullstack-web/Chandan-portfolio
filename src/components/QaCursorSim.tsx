import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Check, Circle, MousePointer2, Pause, Play, ShieldCheck } from "lucide-react";

const testSteps = [
  { name: "Given the user opens the sign-in page", locator: "css: input[name='email']", duration: "0.18s", x: "20%", y: "26%" },
  { name: "When valid credentials are entered", locator: "xpath: //button[@type='submit']", duration: "0.42s", x: "68%", y: "35%" },
  { name: "Then the dashboard is displayed", locator: "css: [data-testid='dashboard']", duration: "0.31s", x: "44%", y: "66%" },
  { name: "When checkout is confirmed", locator: "css: button.checkout", duration: "0.27s", x: "78%", y: "56%" },
  { name: "Then the order confirmation is visible", locator: "xpath: //h1[contains(.,'Order')]", duration: "0.14s", x: "55%", y: "42%" },
];

export function QaCursorSim() {
  const reduced = useReducedMotion();
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(!reduced);
  const active = testSteps[step];

  useEffect(() => {
    if (reduced || !playing) return;
    const timer = window.setInterval(() => setStep((current) => (current + 1) % testSteps.length), 1900);
    return () => window.clearInterval(timer);
  }, [playing, reduced]);

  useEffect(() => {
    if (reduced) setPlaying(false);
  }, [reduced]);

  return (
    <section className="sim-panel qa-sim-panel" aria-label="Java QA automation workflow simulation">
      <div className="sim-topbar">
        <div className="window-dots"><i /><i /><i /></div>
        <span><ShieldCheck size={14} /> checkout.feature</span>
        <span className="sim-runtime"><span className="live-dot" /> TESTNG RUNNER</span>
      </div>
      <div className="qa-sim-grid">
        <div className="mock-browser">
          <div className="browser-bar"><span>● ● ●</span><span>app.local / checkout</span><span>•••</span></div>
          <div className="mock-page">
            <div className="mock-brand">northstar<span>.</span></div>
            <span className="mock-step">STEP 0{Math.min(step + 1, 5)} / 05</span>
            <h3>{step < 2 ? "Welcome back" : step < 4 ? "Review order" : "Order confirmed"}</h3>
            <div className={`mock-field ${step === 0 ? "locator-highlight" : ""}`}>
              <small>{step < 2 ? "Email address" : "Order reference"}</small>
              <span>{step < 2 ? "engineer@example.com" : "ORD-2048"}</span>
            </div>
            <div className="mock-field">
              <small>{step < 2 ? "Password" : "Status"}</small>
              <span>{step < 2 ? "••••••••••••" : "Payment verified"}</span>
            </div>
            <button className={`mock-submit ${step === 1 || step === 3 ? "locator-highlight" : ""}`} type="button" tabIndex={-1}>
              {step < 2 ? "Sign in" : step < 4 ? "Confirm checkout" : "View dashboard"}
            </button>
          </div>
          <motion.span className="qa-cursor" aria-hidden="true" animate={reduced ? { left: "30%", top: "35%" } : { left: active.x, top: active.y }} transition={{ duration: 0.85 }}>
            <MousePointer2 size={20} fill="var(--accent)" />
          </motion.span>
        </div>
        <aside className="test-runner">
          <div className="runner-heading"><span>TESTNG · PARALLEL SUITE</span><span className="runner-count">{step + 1}/5</span></div>
          <div className="gherkin-lines">
            <span className="gherkin-keyword">Feature:</span> checkout flow
            <span className="gherkin-keyword">Scenario:</span> authenticated purchase
            {testSteps.map((item, index) => (
              <motion.div key={item.name} className={`test-step ${index <= step ? "passed" : ""}`} animate={index === step ? { opacity: 1, x: 0 } : { opacity: index < step ? 1 : 0.45, x: 0 }}>
                <span className="step-icon">{index < step ? <Check size={12} /> : <Circle size={10} />}</span>
                <span>{item.name}</span>
                {index <= step && <small>{item.duration}</small>}
              </motion.div>
            ))}
          </div>
          <div className="locator-info"><span>ACTIVE LOCATOR</span><code>{active.locator}</code></div>
        </aside>
      </div>
      <div className="sim-footer">
        <span><span className="terminal-prompt">$</span> mvn test -Dsuite=checkout-suite.xml <b className="passed-text">PASSED</b></span>
        <button type="button" className="sim-toggle" onClick={() => setPlaying((value) => !value)} aria-pressed={playing}>
          {playing ? <Pause size={13} /> : <Play size={13} />} {playing ? "Pause" : "Play"}
        </button>
      </div>
      {reduced && <p className="motion-note">Reduced motion is enabled. Use Play to run the test flow.</p>}
    </section>
  );
}
