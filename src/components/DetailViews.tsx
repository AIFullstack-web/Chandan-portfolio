import { useState } from "react";
import { ArrowUpRight, Award, BookOpen, BriefcaseBusiness, Check, Code2, Download, GraduationCap, Mail, MapPin } from "lucide-react";
import { QaDemoModal } from "./QaDemoModal";
import { profileData, type Project, type TrackId } from "../data/profileData";

interface DetailViewsProps {
  track: TrackId;
  section: "about" | "projects" | "skills" | "experience" | "certifications" | "contact";
}

type ProjectView = "cards" | "ci";

const veevaTestSource = "https://github.com/ChandanLabs/veeva-practice-test-projects/tree/main/veeva-qa-suite/web-tests/src/test";
const hasVeevaAutomationSuite = (project: Project) => project.name === "Veeva QA Automation Suite";

export function DetailViews({ track, section }: DetailViewsProps) {
  const profile = profileData.tracks[track];
  const [projectView, setProjectView] = useState<ProjectView>("cards");
  const [demoProject, setDemoProject] = useState<Project | null>(null);

  if (section === "about") {
    const experience = profileData.experience.filter((item) => item.tracks.includes(track));
    return (
      <div className="detail-page">
        <div className="detail-heading">
          <span className="eyebrow">ABOUT · AI-NATIVE SOFTWARE DEVELOPMENT</span>
          <h1>Engineering with<br /><span>clear intent.</span></h1>
          <p>{profile.summary}</p>
        </div>
        <div className="about-overview-grid">
          <section className="about-overview-card">
            <span className="eyebrow">EDUCATION</span>
            <h2>{profileData.education.degree}</h2>
            <p>{profileData.education.institution} · {profileData.education.location}</p>
            <span className="about-education-meta">CGPA {profileData.education.cgpa} <i /> CLASS OF {profileData.education.graduation}</span>
          </section>
          <section className="about-overview-card">
            <span className="eyebrow">ENGINEERING TOOLKIT</span>
            <div className="tag-list">{profile.skills.map((skill) => <span key={skill}>{skill}</span>)}</div>
          </section>
        </div>
        <section className="about-experience">
          <span className="eyebrow">RELEVANT EXPERIENCE</span>
          <div className="experience-list">
            {experience.map((item) => (
              <article className="experience-item" key={item.organization}>
                <span className="experience-icon"><BriefcaseBusiness size={19} /></span>
                <div>
                  <span className="eyebrow">{item.period}</span>
                  <h2>{item.role}</h2>
                  <p className="experience-organization">{item.organization}</p>
                  <ul className="experience-bullets">{item.highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}</ul>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    );
  }

  if (section === "projects") {
    const qaProjects = track === "qa";
    return (
      <div className="detail-page">
        <div className="detail-heading">
          <span className="eyebrow">SELECTED ENGINEERING WORK · {profile.shortName.toUpperCase()}</span>
          <h1>Projects built around<br /><span>real constraints.</span></h1>
          <p>Each project starts with a problem, then makes its engineering choices visible.</p>
          {qaProjects && (
            <div className="project-view-toggle" role="group" aria-label="Project display mode">
              <button type="button" className={projectView === "cards" ? "active" : ""} aria-pressed={projectView === "cards"} onClick={() => setProjectView("cards")}>Card View</button>
              <button type="button" className={projectView === "ci" ? "active" : ""} aria-pressed={projectView === "ci"} onClick={() => setProjectView("ci")}>CI Log View</button>
            </div>
          )}
        </div>
        {qaProjects && projectView === "ci" ? (
          <div className="ci-project-list">
            {profile.projects.map((project) => {
              const verifiedSource = hasVeevaAutomationSuite(project);
              const demoAvailable = verifiedSource || project.name.startsWith("OrangeHRM");
              const unverifiedRepository = project.url.includes("/search?");
              return (
                <article className="ci-project-row" key={project.name}>
                  <div><span className="project-focus">{project.focus}</span><h2>{project.name}</h2><p>{verifiedSource ? "Maven / TestNG source available · no generated report published" : unverifiedRepository ? "No matching public repository found in the account" : "Repository available · no generated report published"}</p></div>
                  <span className="ci-unavailable"><i /> No published Actions workflow</span>
                  <div className="ci-row-actions">
                    {demoAvailable && <button type="button" onClick={() => setDemoProject(project)}>Run demo suite</button>}
                    {verifiedSource && <a href={veevaTestSource} target="_blank" rel="noreferrer">View test source <ArrowUpRight size={14} /></a>}
                    {!verifiedSource && <a href={project.url} target="_blank" rel="noreferrer">{unverifiedRepository ? "Search GitHub" : "Repository"} <ArrowUpRight size={14} /></a>}
                  </div>
                </article>
              );
            })}
            <p className="ci-disclaimer">No live CI badge or test report is shown because none is published by these project repositories. Demo playback is illustrative, not a test result.</p>
          </div>
        ) : (
          <div className="project-grid">
            {profile.projects.map((project, index) => {
              const qaDemoAvailable = qaProjects && (hasVeevaAutomationSuite(project) || project.name.startsWith("OrangeHRM"));
              const verifiedSource = hasVeevaAutomationSuite(project);
              return (
                <article className={`project-tile ${qaProjects ? "qa-project-tile" : ""}`} key={project.name} style={{ animationDelay: `${index * 90}ms` }}>
                  <div className="project-tile-top"><span>0{index + 1} / {profile.projects.length.toString().padStart(2, "0")}</span><Code2 size={16} /></div>
                  <span className="project-focus">{project.focus}</span>
                  <h2>{project.name}</h2>
                  <p>{project.description}</p>
                  <div className="tag-list">{project.stack.map((skill) => <span key={skill}>{skill}</span>)}</div>
                  <div className="project-actions">
                    <a className="project-link" href={project.url} target="_blank" rel="noreferrer">{qaProjects && project.url.includes("/search?") ? "Search GitHub" : "Repository"} <ArrowUpRight size={15} /></a>
                    {qaDemoAvailable && <button className="project-demo-button" type="button" onClick={() => setDemoProject(project)}>Run Demo Suite</button>}
                    {verifiedSource && <a className="project-link test-source-link" href={veevaTestSource} target="_blank" rel="noreferrer">View Test Source <ArrowUpRight size={15} /></a>}
                  </div>
                </article>
              );
            })}
          </div>
        )}
        {demoProject && <QaDemoModal project={demoProject} onClose={() => setDemoProject(null)} />}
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
          <span className="eyebrow">EXPERIENCE & EDUCATION</span>
          <h1>Work built<br /><span>through practice.</span></h1>
          <p>Hands-on internships, QA automation training, and academic background.</p>
        </div>
        <div className="experience-list">
          {profileData.experience.filter((item) => item.tracks.includes(track)).map((item) => {
            const Icon = item.kind === "training" ? BookOpen : BriefcaseBusiness;
            return (
              <article className="experience-item" key={item.organization}>
                <span className="experience-icon"><Icon size={19} /></span>
                <div>
                  <span className="eyebrow">{item.period}</span>
                  <h2>{item.role}</h2>
                  <p className="experience-organization">{item.organization}</p>
                  <ul className="experience-bullets">{item.highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}</ul>
                  <div className="tag-list">{item.skills.map((skill) => <span key={skill}>{skill}</span>)}</div>
                </div>
              </article>
            );
          })}
          <article className="experience-item education-item">
            <span className="experience-icon"><GraduationCap size={19} /></span>
            <div>
              <span className="eyebrow">EDUCATION · {profileData.education.period}</span>
              <h2>{profileData.education.degree}</h2>
              <p>{profileData.education.institution} · {profileData.education.location}</p>
              <span className="experience-proof">CGPA <b>{profileData.education.cgpa}</b></span>
            </div>
          </article>
        </div>
      </div>
    );
  }

  if (section === "certifications") {
    return (
      <div className="detail-page">
        <div className="detail-heading">
          <span className="eyebrow">PROFESSIONAL CERTIFICATIONS & TRAINING</span>
          <h1>Credentials<br /><span>earned.</span></h1>
          <p>Certifications, course results, and training from their listed issuers.</p>
        </div>
        <section className="certification-grid" aria-label="Certifications">
          {profileData.certifications.filter((certification) => certification.tracks.includes(track)).map((certification) => (
            <article className="certification-card" key={certification.name}>
              <span className="detail-icon"><Award size={18} /></span>
              <span className="eyebrow">
                {certification.type ? certification.type.toUpperCase() : "CERTIFICATION"}
                {certification.earned ? ` · ${certification.earned.toUpperCase()}` : ""}
              </span>
              <h2>{certification.name}</h2>
              <div className="certification-meta">
                <p>{certification.issuer}</p>
                {certification.status && <span className="credential-status">{certification.status}</span>}
              </div>
            </article>
          ))}
        </section>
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
