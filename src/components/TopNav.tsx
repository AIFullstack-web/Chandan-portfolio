import { ArrowUpRight, ChevronDown, Command, Moon, Sun, WandSparkles } from "lucide-react";
import { NavLink, Link } from "react-router-dom";
import { profileData, sections, type TrackId } from "../data/profileData";
import type { Theme } from "../hooks/useTheme";

interface TopNavProps {
  track: TrackId;
  theme: Theme;
  onThemeChange: (theme: Theme) => void;
}

const themeIcons = { light: Sun, dark: Moon, fancy: WandSparkles };

export function TopNav({ track, theme, onThemeChange }: TopNavProps) {
  const current = profileData.tracks[track];
  const ThemeIcon = themeIcons[theme];

  return (
    <header className="topbar">
      <Link to="/" className="topbar-brand" aria-label="Return to engineering gateway">
        <span className={`brand-mark ${current.accent}`}>C<span>.</span></span>
        <span className="brand-meta">{profileData.name}<small>{current.name}</small></span>
      </Link>

      <nav className="section-nav" aria-label="Portfolio sections">
        {sections.map((section) => (
          <NavLink
            key={section.id}
            to={section.id === "home" ? `/${track}` : `/${track}/${section.id}`}
            end={section.id === "home"}
            className={({ isActive }) => isActive ? "section-link active" : "section-link"}
          >
            {section.label}
          </NavLink>
        ))}
      </nav>

      <div className="topbar-controls">
        <div className="track-pill" aria-label="Switch engineering track">
          <Link to="/dev" className={track === "dev" ? "track-choice selected" : "track-choice"}>Dev & AI</Link>
          <Link to="/qa" className={track === "qa" ? "track-choice selected" : "track-choice"}>QA & SDET</Link>
          <Link to="/" className="gateway-button" aria-label="Return to gateway" title="Engineering gateway"><Command size={15} /></Link>
        </div>
        <label className="theme-control">
          <ThemeIcon size={15} aria-hidden="true" />
          <select value={theme} onChange={(event) => onThemeChange(event.target.value as Theme)} aria-label="Color theme">
            <option value="light">Light</option>
            <option value="dark">Dark</option>
            <option value="fancy">Fancy</option>
          </select>
          <ChevronDown size={13} aria-hidden="true" />
        </label>
        <a className="top-github" href={profileData.links.github} target="_blank" rel="noreferrer" aria-label="GitHub profile">
          <ArrowUpRight size={17} />
        </a>
      </div>
    </header>
  );
}
