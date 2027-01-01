export type TrackId = "dev" | "qa";
export type SectionId = "home" | "about" | "projects" | "skills" | "experience" | "certifications" | "demo" | "contact";

export interface Project {
  name: string;
  focus: string;
  description: string;
  stack: string[];
  url: string;
  status?: string;
}

export interface Track {
  id: TrackId;
  shortName: string;
  name: string;
  summary: string;
  accent: string;
  skills: string[];
  projects: Project[];
}

export interface ExperienceEntry {
  kind: "training" | "internship";
  organization: string;
  role: string;
  period: string;
  highlights: string[];
  skills: string[];
  tracks: TrackId[];
}

export interface Certification {
  name: string;
  issuer: string;
  type?: string;
  status: string | null;
  earned: string | null;
  tracks: TrackId[];
}

export const profileData = {
  name: "Chandan Kumar Sah Teli",
  education: {
    degree: "B.Tech, Computer Science & Engineering",
    institution: "Aditya Engineering College (Aditya University)",
    location: "Surampalem, Andhra Pradesh",
    cgpa: "8.59/10",
    graduation: "2027",
    period: "Sep 2023 – May 2027",
  },
  minors: ["AI-Native Development", "QA Automation"],
  experience: [
    {
      kind: "training",
      organization: "Veeva System",
      role: "Automation Testing Training (ICP)",
      period: "ICP Track · Hands-on Training",
      tracks: ["qa"] as TrackId[],
      highlights: [
        "Practiced Selenium WebDriver workflows covering browser navigation, form fields, dropdowns, alerts, frames, windows, and waits using XPath/CSS locators.",
        "Structured reusable test exercises with TestNG annotations, assertions, groups, and parameters; organized test code using Maven and Page Object Model classes.",
      ],
      skills: ["Selenium WebDriver", "TestNG", "Maven", "POM", "XPath/CSS"],
    },
    {
      kind: "internship",
      organization: "Averixis Solutions Pvt. Ltd.",
      role: "Java Developer Intern",
      period: "Aug 2026 – Dec 2026",
      tracks: ["dev", "qa"] as TrackId[],
      highlights: [
        "Applied Core Java concepts including OOP, exception handling, Collections Framework, and multithreading through practical coding and debugging exercises in IntelliJ IDEA.",
        "Used Git and GitHub to track code changes and manage version-control workflows during Java development and debugging.",
      ],
      skills: ["Core Java", "OOP", "Collections", "Multithreading", "IntelliJ IDEA", "Git/GitHub"],
    },
    {
      kind: "internship",
      organization: "SkillDzire Technologies, Hyderabad",
      role: "Web Development Intern",
      period: "May 2025 – Jun 2025",
      tracks: ["dev"] as TrackId[],
      highlights: [
        "Developed web application features using JavaScript and Node.js, integrating REST APIs with backend services and database workflows.",
        "Debugged frontend/backend and input-validation issues; collaborated through Git-based workflows, code reviews, and Agile development practices.",
      ],
      skills: ["JavaScript", "Node.js", "REST APIs", "Agile", "Git/GitHub"],
    },
  ] satisfies ExperienceEntry[],
  certifications: [
    {
      name: "AWS Academy Cloud Foundations",
      issuer: "AWS Academy",
      type: "Certification",
      status: "Certified",
      earned: null,
      tracks: ["dev", "qa"] as TrackId[],
    },
    {
      name: "Oracle Cloud Infrastructure AI Foundations Associate",
      issuer: "Oracle",
      type: "Certification",
      status: "Certified",
      earned: "October 2026",
      tracks: ["dev"] as TrackId[],
    },
    {
      name: "Oracle Java Foundations",
      issuer: "Oracle",
      type: "Certification",
      status: "Certified",
      earned: null,
      tracks: ["dev", "qa"] as TrackId[],
    },
    {
      name: "Data Structures & Algorithms using Java",
      issuer: "Infosys Springboard",
      type: "Certification",
      status: "Elite (68%)",
      earned: null,
      tracks: ["dev", "qa"] as TrackId[],
    },
    {
      name: "Data Science for Engineers",
      issuer: "NPTEL / IIT Madras",
      status: null,
      type: "Course",
      earned: null,
      tracks: ["dev"] as TrackId[],
    },
  ] satisfies Certification[],
  links: {
    github: "https://github.com/ChandanLabs",
    leetcode: "https://leetcode.com/u/ChandanDebugs/",
    linkedin: "https://www.linkedin.com/in/chandan-kumar-sah-teli-8718b6364/",
    linkedinHandle: "LinkedIn profile",
    deploymentRepoName: "Chandan-portfolio",
    email: "chandan.kumar.sah.teli2005@gmail.com",
    avatarUrl: `${import.meta.env.BASE_URL}assets/chandan-avatar.jpg`,
    resumeUrl: `${import.meta.env.BASE_URL}ChandanKumarSahTeli_Resume.pdf`,
  },
  tracks: {
    dev: {
      id: "dev",
      shortName: "Dev & AI",
      name: "AI-Native Software Development",
      summary:
        "I design and build useful software by connecting robust application architecture, data, and applied AI.",
      accent: "violet",
      skills: [
        "Java 21",
        "Spring Boot",
        "Spring AI",
        "Python",
        "FastAPI",
        "Node.js",
        "Express.js",
        "React",
        "Next.js",
        "TypeScript",
        "SQL",
        "PostgreSQL",
        "Docker",
        "Git & GitHub",
      ],
      projects: [
        {
          name: "SentinelAI",
          focus: "Security observability · anomaly detection",
          description:
            "A security monitoring platform combining a Next.js and TypeScript console, Spring Boot services, PostgreSQL, and a FastAPI Isolation Forest anomaly-detection service.",
          stack: [
            "Next.js",
            "TypeScript",
            "Spring Boot",
            "Java 21",
            "PostgreSQL",
            "FastAPI",
            "Isolation Forest",
          ],
          url: "https://github.com/ChandanLabs/sentinelai-security-platform",
        },
        {
          name: "LocalBridge",
          focus: "Cross-platform systems · local networking",
          description:
            "A cross-platform local-network file and clipboard sharing app. The Windows cross-platform module has been implemented and verified.",
          stack: ["TypeScript", "Networking", "Clipboard", "Windows"],
          url: "https://github.com/ChandanLabs/LocalBridge",
        },
        {
          name: "Intelligent Disaster Risk Management",
          focus: "Predictive analytics · public-impact systems",
          description:
            "A predictive risk-management web platform designed to make disaster-risk signals and planning workflows easier to act on.",
          stack: ["React", "Python", "Predictive analytics", "Web platform"],
          url: "https://github.com/ChandanLabs/intelligent-disaster-risk-management",
        },
        {
          name: "AI Cricket Fast Bowling Release Analyzer",
          focus: "Computer vision · biomechanical coaching",
          description:
            "A real-time pose-estimation and coaching application that analyzes fast-bowling release mechanics with a web client and vision pipeline.",
          stack: [
            "React",
            "Vite",
            "FastAPI",
            "YOLO Pose",
            "Vision Agents SDK",
          ],
          url: "https://github.com/ChandanLabs/ai-cricket-bowling-analyzer",
        },
      ],
    },
    qa: {
      id: "qa",
      shortName: "QA & SDET",
      name: "Java QA Automation & SDET",
      summary:
        "I approach quality as an engineering system: repeatable checks, parallel-safe automation, API confidence, and actionable feedback.",
      accent: "lime",
      skills: [
        "Java 21",
        "Selenium WebDriver",
        "TestNG",
        "BDD & Cucumber",
        "Gherkin",
        "Page Object Model",
        "ThreadLocal WebDriver",
        "REST Assured",
        "Postman",
        "Maven",
        "Jenkins CI/CD",
        "SQL",
        "Python",
        "Spring AI",
      ],
      projects: [
        {
          name: "Veeva QA Automation Suite",
          focus: "Automation framework · parallel execution",
          description:
            "A multi-module Maven automation framework using Selenium WebDriver, TestNG, Page Object Model, ThreadLocal parallel execution, Cucumber BDD, Jenkins pipelines, and REST Assured API tests.",
          stack: [
            "Java 21",
            "Maven",
            "Selenium",
            "TestNG",
            "POM",
            "Cucumber",
            "Jenkins",
            "REST Assured",
          ],
          url: "https://github.com/ChandanLabs/veeva-practice-test-projects",
        },
        {
          name: "OrangeHRM 10-Module Automation Framework",
          focus: "Enterprise workflows · collaborative test design",
          description:
            "An enterprise-style collaborative automation suite covering ten core HR modules with Selenium and TestNG.",
          stack: ["Java", "Selenium", "TestNG", "Maven", "OrangeHRM"],
          url: "https://github.com/search?q=user%3AChandanLabs+OrangeHRM&type=repositories",
        },
        {
          name: "Veeva Systems Training Repository",
          focus: "Structured practice · Java test automation",
          description:
            "A structured learning repository covering Core Java, Advanced Java, Selenium, TestNG, and Cucumber through focused training modules.",
          stack: ["Core Java", "Advanced Java", "Selenium", "TestNG", "Cucumber"],
          url: "https://github.com/ChandanLabs/Veeva_System_Training",
        },
      ],
    },
  } satisfies Record<TrackId, Track>,
} as const;

export const trackSections: Record<TrackId, { id: SectionId; label: string }[]> = {
  dev: [
    { id: "home", label: "Home" },
    { id: "about", label: "About" },
    { id: "projects", label: "Projects" },
    { id: "certifications", label: "Certificates" },
    { id: "demo", label: "Demo" },
    { id: "contact", label: "Contact" },
  ],
  qa: [
    { id: "home", label: "Home / About" },
    { id: "projects", label: "Projects" },
    { id: "skills", label: "Skills" },
    { id: "experience", label: "Experience" },
    { id: "certifications", label: "Certifications" },
    { id: "contact", label: "Contact" },
  ],
};
