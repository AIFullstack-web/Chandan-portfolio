import { ArrowDownRight, ArrowRight, Braces, Code2, FlaskConical, ShieldCheck, Terminal } from "lucide-react";
import { Link } from "react-router-dom";
import { profileData } from "../data/profileData";

export function Gateway() {
  return (
    <main className="gateway">
      <div className="gateway-grid" aria-hidden="true" />
      <header className="gateway-header">
        <Link className="wordmark" to="/" aria-label={`${profileData.name}, gateway`}>
          <span className="wordmark-icon"><img src={profileData.links.avatarUrl} alt="" /><Code2 size={18} /></span>
          <span>CHANDAN<span className="wordmark-dot">.</span></span>
        </Link>
        <span className="gateway-meta">ENGINEERING PORTFOLIO <span>·</span> 2027</span>
      </header>

      <section className="gateway-content">
        <div className="gateway-intro">
          <span className="eyebrow"><span className="live-dot" /> TWO TRACKS · ONE ENGINEERING MINDSET</span>
          <h1>Select an<br /><span>engineering lens.</span></h1>
          <p>Explore how I build, test, and reason about real-world software.</p>
        </div>

        <div className="gateway-cards">
          <Link className="gateway-card dev-card" to="/dev" aria-label="Open AI-Native Software Development profile">
            <div className="gateway-card-top">
              <span className="card-index">TRACK_01</span>
              <span className="card-arrow"><ArrowDownRight size={20} /></span>
            </div>
            <div className="gateway-art dev-art" aria-hidden="true">
              <div className="art-orbit orbit-a" /><div className="art-orbit orbit-b" />
              <span className="art-glyph"><Braces size={72} strokeWidth={1} /></span>
              <span className="art-chip chip-one"><Terminal size={14} /> system.ready</span>
              <span className="art-chip chip-two">AI × ENGINEERING</span>
            </div>
            <div className="gateway-card-copy">
              <span className="card-category"><Code2 size={14} /> SOFTWARE ENGINEERING</span>
              <h2>{profileData.tracks.dev.gatewayTitle}</h2>
              <p>{profileData.tracks.dev.gatewayDescription}</p>
              <span className="card-cta">Explore development <ArrowRight size={17} /></span>
            </div>
          </Link>

          <Link className="gateway-card qa-card" to="/qa" aria-label="Open Java QA Automation and SDET profile">
            <div className="gateway-card-top">
              <span className="card-index">TRACK_02</span>
              <span className="card-arrow"><ArrowDownRight size={20} /></span>
            </div>
            <div className="gateway-art qa-art" aria-hidden="true">
              <div className="art-orbit orbit-a" /><div className="art-orbit orbit-b" />
              <span className="art-glyph"><ShieldCheck size={68} strokeWidth={1} /></span>
              <span className="art-chip chip-one"><FlaskConical size={14} /> suite: passed</span>
              <span className="art-chip chip-two">QUALITY × AUTOMATION</span>
            </div>
            <div className="gateway-card-copy">
              <span className="card-category"><FlaskConical size={14} /> QUALITY ENGINEERING</span>
              <h2>{profileData.tracks.qa.gatewayTitle}</h2>
              <p>{profileData.tracks.qa.gatewayDescription}</p>
              <span className="card-cta">Explore quality engineering <ArrowRight size={17} /></span>
            </div>
          </Link>
        </div>

        <footer className="gateway-footer">
          <span>{profileData.name.toUpperCase()}</span>
          <span>CS ENGINEERING <span className="footer-separator">/</span> AI-NATIVE <span className="footer-separator">/</span> QA AUTOMATION</span>
          <a href={profileData.links.github} target="_blank" rel="noreferrer">GITHUB <ArrowRight size={13} /></a>
        </footer>
      </section>
    </main>
  );
}
