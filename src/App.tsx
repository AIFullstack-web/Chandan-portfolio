import { Route, Routes, Navigate, useLocation } from "react-router-dom";
import { Gateway } from "./components/Gateway";
import { TopNav } from "./components/TopNav";
import { WorkflowFeed } from "./components/WorkflowFeed";
import { DevCursorSim } from "./components/DevCursorSim";
import { QaCursorSim } from "./components/QaCursorSim";
import { DetailViews } from "./components/DetailViews";
import { profileData, type SectionId, type TrackId } from "./data/profileData";
import { useTheme } from "./hooks/useTheme";
import "./styles/themes.css";
import "./styles/app.css";

function HomeAbout({ track }: { track: TrackId }) {
  const profile = profileData.tracks[track];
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
          <div className="minor-row"><span className="minor-label">ACADEMIC MINORS</span>{profileData.minors.map((minor) => <span className="minor-chip" key={minor}>{minor}</span>)}</div>
        </div>
        <div className="hero-index">
          <img src={profileData.links.avatarUrl} alt={`Portrait of ${profileData.name}`} />
          <span>PROFILE</span><b>{track === "dev" ? "01" : "02"}</b><span>OF 02</span>
        </div>
      </section>
      {track === "dev" ? <DevCursorSim /> : <QaCursorSim />}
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
          <Route index element={<HomeAbout track={track} />} />
          <Route path="projects" element={<DetailViews track={track} section="projects" />} />
          <Route path="skills" element={<DetailViews track={track} section="skills" />} />
          <Route path="experience" element={<DetailViews track={track} section="experience" />} />
          <Route path="certifications" element={<DetailViews track={track} section="certifications" />} />
          <Route path="contact" element={<DetailViews track={track} section="contact" />} />
          <Route path="*" element={<Navigate to={`/${track}`} replace />} />
        </Routes>
      </div>
      {active && active !== "home" && <footer className="detail-footer"><span>{profileData.name}</span><span>{profileData.tracks[track].name}</span><span>PORTFOLIO / 2027</span></footer>}
    </div>
  );
}

export default function App() {
  const { theme, setTheme } = useTheme();
  return (
    <Routes>
      <Route path="/" element={<Gateway />} />
      <Route path="/dev/*" element={<TrackApp track="dev" theme={theme} onThemeChange={setTheme} />} />
      <Route path="/qa/*" element={<TrackApp track="qa" theme={theme} onThemeChange={setTheme} />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
