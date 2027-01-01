import { Route, Routes, Navigate, useLocation } from "react-router-dom";
import { TopNav } from "./components/TopNav";
import { WorkflowFeed } from "./components/WorkflowFeed";
import { QaCursorSim } from "./components/QaCursorSim";
import { DevCursorSim } from "./components/DevCursorSim";
import { DevIntro } from "./components/DevIntro";
import { QaIntro } from "./components/QaIntro";
import { DetailViews } from "./components/DetailViews";
import { profileData, type SectionId, type TrackId } from "./data/profileData";
import { useTheme } from "./hooks/useTheme";
import "./styles/themes.css";
import "./styles/app.css";

function HomeAbout({ track }: { track: TrackId }) {
  const profile = profileData.tracks[track];
  const focus = track === "dev" ? profileData.minors[0] : profileData.minors[1];
  return (
    <main className={`home-page ${profile.accent}`}>
      <section className="home-hero">
        <div className="hero-copy">
          <span className="eyebrow"><span className="live-dot" /> ENGINEERING LENS / {track.toUpperCase()}</span>
          <h1>{track === "dev" ? <>Make systems<br />work <span>smarter.</span></> : <>Make quality<br /><span>repeatable.</span></>}</h1>
          <p>{profile.summary}</p>
          <div className="hero-facts">
            <span>ADITYA UNIVERSITY</span><i />
            <span>B.TECH CSE · {profileData.education.cgpa}</span><i />
            <span>CLASS OF {profileData.education.graduation}</span>
          </div>
          <div className="minor-row"><span className="minor-label">CURRENT FOCUS</span><span className="minor-chip">{focus}</span></div>
        </div>
        <div className="hero-portrait">
          <img src={profileData.links.avatarUrl} alt={`Portrait of ${profileData.name}`} />
        </div>
      </section>
      {track === "qa" && <QaCursorSim />}
      <WorkflowFeed track={track} />
      <footer className="home-footer">
        <span>{profileData.name}</span><span>{profile.name}</span><span>© {new Date().getFullYear()}</span>
      </footer>
    </main>
  );
}

function TrackApp({ track, theme, onThemeChange }: { track: TrackId; theme: ReturnType<typeof useTheme>["theme"]; onThemeChange: (theme: ReturnType<typeof useTheme>["theme"]) => void }) {
  const location = useLocation();
  const active = location.pathname.split("/")[2] as SectionId | undefined;
  return (
    <div className={`app-shell theme-${theme} track-${track}`}>
      <TopNav track={track} theme={theme} onThemeChange={onThemeChange} />
      <div className="route-content" key={location.pathname}>
        <Routes>
          <Route index element={<Navigate to="home" replace />} />
          <Route path="home" element={<HomeAbout track={track} />} />
          <Route path="about" element={track === "dev" ? <DetailViews track={track} section="about" /> : <Navigate to={`/${track}/home`} replace />} />
          <Route path="projects" element={<DetailViews track={track} section="projects" />} />
          <Route path="skills" element={<DetailViews track={track} section="skills" />} />
          <Route path="experience" element={<DetailViews track={track} section="experience" />} />
          <Route path="certifications" element={<DetailViews track={track} section="certifications" />} />
          <Route path="demo" element={track === "dev" ? <DevDemoView /> : <Navigate to={`/${track}/home`} replace />} />
          <Route path="contact" element={<DetailViews track={track} section="contact" />} />
          <Route path="*" element={<Navigate to={`/${track}/home`} replace />} />
        </Routes>
      </div>
      {active && active !== "home" && <footer className="detail-footer"><span>{profileData.name}</span><span>{profileData.tracks[track].name}</span><span>PORTFOLIO / 2027</span></footer>}
    </div>
  );
}

function DevDemoView() {
  return (
    <main className="detail-page dev-demo-page">
      <div className="detail-heading">
        <span className="eyebrow">INTERACTIVE SYSTEMS DEMO · AI-NATIVE SDE</span>
        <h1>Trace the<br /><span>request path.</span></h1>
        <p>Select a service file, follow the Spring Boot → FastAPI → Isolation Forest flow, or trigger an illustrative anomaly state.</p>
      </div>
      <DevCursorSim autoPlay={false} />
    </main>
  );
}

function hasSeenDevIntro() {
  try {
    return sessionStorage.getItem("dev_intro_seen") === "true";
  } catch {
    return false;
  }
}

function DevEntry() {
  return <Navigate to={hasSeenDevIntro() ? "/dev/home" : "/dev/intro"} replace />;
}

function hasSeenQaIntro() {
  try {
    return sessionStorage.getItem("qa_intro_seen") === "true";
  } catch {
    return false;
  }
}

function QaEntry() {
  return <Navigate to={hasSeenQaIntro() ? "/qa/home" : "/qa/intro"} replace />;
}

export default function App() {
  const { theme, setTheme } = useTheme();
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/qa" replace />} />
      <Route path="/dev" element={<DevEntry />} />
      <Route path="/dev/intro" element={<DevIntro />} />
      <Route path="/dev/*" element={<TrackApp track="dev" theme={theme} onThemeChange={setTheme} />} />
      <Route path="/qa" element={<QaEntry />} />
      <Route path="/qa/intro" element={<QaIntro />} />
      <Route path="/qa/*" element={<TrackApp track="qa" theme={theme} onThemeChange={setTheme} />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
