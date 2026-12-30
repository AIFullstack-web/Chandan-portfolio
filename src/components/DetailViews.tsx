import { ArrowUpRight, Award, BookOpen, BriefcaseBusiness, Check, Code2, Download, GraduationCap, Mail, MapPin } from "lucide-react";
import { profileData, type TrackId } from "../data/profileData";

interface DetailViewsProps {
  track: TrackId;
  section: "projects" | "skills" | "experience" | "contact";
}

export function DetailViews({ track, section }: DetailViewsProps) {
  const profile = profileData.tracks[track];

  if (section === "projects") {
    return (
      <div className="detail-page">
        <div className="detail-heading">
          <span className="eyebrow">SELECTED ENGINEERING WORK · {profile.shortName.toUpperCase()}</span>
          <h1>Projects built around<br /><span>real constraints.</span></h1>
          <p>Each project starts with a problem, then makes its engineering choices visible.</p>
        </div>
        <div className="project-grid">
          {profile.projects.map((project, index) => (
            <article className="project-tile" key={project.name}>
              <div className="project-tile-top"><span>0{index + 1} / {profile.projects.length.toString().padStart(2, "0")}</span><Code2 size={16} /></div>
              <span className="project-focus">{project.focus}</span>
              <h2>{project.name}</h2>
              <p>{project.description}</p>
              <div className="tag-list">{project.stack.map((skill) => <span key={skill}>{skill}</span>)}</div>
              <a className="project-link" href={project.url} target="_blank" rel="noreferrer">Repository <ArrowUpRight size={15} /></a>
            </article>
          ))}
        </div>
      </div>
    );
  }

  if (section === "skills") {
    return (
      <div className="detail-page">
        <div className="detail-heading">
          <span className="eyebrow">TOOLS ARE A MEANS, NOT THE OUTCOME</span>
          <h1>Engineering<br /><span>toolkit.</span></h1>
          <p>Grouped by the work they enable in the {profile.name} track.</p>
        </div>
        <section className="skills-detail-grid">
          {[
            { title: "Languages & runtime", items: profile.skills.slice(0, 5), icon: Code2 },
            { title: "Frameworks & systems", items: profile.skills.slice(5, 10), icon: BriefcaseBusiness },
            { title: "Quality & delivery", items: profile.skills.slice(10), icon: Check },
          ].map(({ title, items, icon: Icon }) => (
            <article className="skill-detail-card" key={title}>
              <span className="detail-icon"><Icon size={18} /></span>
              <h2>{title}</h2>
              <div className="tag-list">{items.map((item) => <span key={item}>{item}</span>)}</div>
            </article>
          ))}
        </section>
        <p className="skills-context">Technologies are listed as focus areas for the selected engineering track; project descriptions link to concrete work.</p>
      </div>
    );
  }

  if (section === "experience") {
    return (
      <div className="detail-page">
        <div className="detail-heading">
          <span className="eyebrow">FOUNDATIONS & CREDIBLE SIGNALS</span>
          <h1>Learning through<br /><span>building.</span></h1>
          <p>Academic foundations, certification, and project work—clearly distinguished from employment history.</p>
        </div>
        <div className="experience-list">
          <article className="experience-item">
            <span className="experience-icon"><GraduationCap size={19} /></span>
            <div><span className="eyebrow">EDUCATION · {profileData.education.graduation}</span><h2>{profileData.education.degree}</h2>
              <p>{profileData.education.institution} · {profileData.education.location}</p>
              <span className="experience-proof">CGPA <b>{profileData.education.cgpa}</b></span>
            </div>
          </article>
          <article className="experience-item">
            <span className="experience-icon"><Award size={19} /></span>
            <div><span className="eyebrow">CERTIFICATION · {profileData.certification.earned.toUpperCase()}</span><h2>{profileData.certification.name}</h2>
              <p>Oracle Cloud Infrastructure · AI Foundations</p>
            </div>
          </article>
          <article className="experience-item">
            <span className="experience-icon"><BookOpen size={19} /></span>
            <div><span className="eyebrow">ACADEMIC MINORS</span><h2>{profileData.minors.join(" & ")}</h2>
              <p>Applied across AI-native software engineering and quality automation project work.</p>
            </div>
          </article>
          <article className="experience-item">
            <span className="experience-icon"><BriefcaseBusiness size={19} /></span>
            <div><span className="eyebrow">PROJECT EXPERIENCE</span><h2>Independent and collaborative engineering</h2>
              <p>Architecture, implementation, verification, and iteration are demonstrated through the linked projects. No unverified employer or job title is presented.</p>
            </div>
          </article>
        </div>
      </div>
    );
  }

  return (
    <div className="detail-page contact-page">
      <div className="detail-heading">
        <span className="eyebrow">CONTACT · START WITH THE PROBLEM</span>
        <h1>Let’s build<br /><span>with intent.</span></h1>
        <p>For internships, early-career opportunities, or thoughtful conversations about engineering work.</p>
      </div>
      <div className="contact-card">
        <span className={`contact-monogram ${profile.accent}`}>CS<span>.</span></span>
        <div><span className="eyebrow">CHANDAN KUMAR SAH TELI</span><h2>{profile.name}</h2><p>{profileData.education.degree} · Class of {profileData.education.graduation}</p></div>
        <div className="contact-links">
          <a href={profileData.links.resumeUrl} target="_blank" rel="noreferrer"><Download size={17} /> Resume PDF <ArrowUpRight size={15} /></a>
          <a href={`mailto:${profileData.links.email}`}><Mail size={17} /> {profileData.links.email} <ArrowUpRight size={15} /></a>
          <a href={profileData.links.github} target="_blank" rel="noreferrer"><Code2 size={17} /> GitHub / ChandanLabs <ArrowUpRight size={15} /></a>
          <a href={profileData.links.leetcode} target="_blank" rel="noreferrer"><MapPin size={17} /> LeetCode / ChandanDebugs <ArrowUpRight size={15} /></a>
          {profileData.links.linkedin && <a href={profileData.links.linkedin} target="_blank" rel="noreferrer"><ArrowUpRight size={17} /> {profileData.links.linkedinHandle} <ArrowUpRight size={15} /></a>}
        </div>
      </div>
    </div>
  );
}
