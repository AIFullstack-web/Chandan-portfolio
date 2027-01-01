import { ArrowUpRight, GitBranch, Github, Linkedin, Trophy } from "lucide-react";
import liveStats from "../data/liveStats.json";
import linkedinData from "../data/linkedinHighlights.json";
import { profileData, type TrackId } from "../data/profileData";

interface ActivityItem {
  kind: string;
  title: string;
  repo?: string;
  date?: string;
  url?: string;
  commitCount?: number;
}

interface StatsSnapshot {
  lastSynced: string | null;
  syncSource: string;
  github: {
    handle: string;
    profileUrl: string;
    publicRepos: number | null;
    followers: number | null;
    stars: number | null;
    commitsLast30Days?: number | null;
    pullRequestsLast30Days?: number | null;
    recentActivity: ActivityItem[];
    topRepos: { name: string; stars: number; url: string; description: string }[];
    updatedRepos?: { name: string; stars: number; url: string; description: string; pushedAt: string }[];
  };
  leetcode: {
    handle: string;
    profileUrl: string;
    totalSolved: number | null;
    easy: number | null;
    medium: number | null;
    hard: number | null;
    ranking: number | null;
    streak: number | null;
  };
}

interface LinkedInItem {
  title: string;
  description: string;
  date?: string;
  url: string;
  type?: string;
}

const stats = liveStats as StatsSnapshot;
const linkedinHighlights = (linkedinData.highlights ?? []) as LinkedInItem[];

function numberOrPending(value: number | null | undefined) {
  return value == null ? "Awaiting sync" : value.toLocaleString();
}

function relativeDate(value?: string) {
  if (!value) return "Recent";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(date);
}

function groupActivity(activityItems: ActivityItem[]) {
  const grouped: ActivityItem[] = [];
  for (const activity of activityItems) {
    if (activity.kind !== "Push") {
      grouped.push(activity);
      continue;
    }

    const parsedCount = Number.parseInt(activity.title, 10);
    const commitCount = Math.max(
      1,
      activity.commitCount || (Number.isNaN(parsedCount) ? 1 : parsedCount),
    );
    const previous = grouped[grouped.length - 1];
    if (previous?.kind === "Push" && previous.repo === activity.repo) {
      previous.commitCount = (previous.commitCount || 1) + commitCount;
      previous.title = `${previous.commitCount} ${previous.commitCount === 1 ? "commit" : "commits"} pushed`;
    } else {
      grouped.push({
        ...activity,
        title: `${commitCount} ${commitCount === 1 ? "commit" : "commits"} pushed`,
        commitCount,
      });
    }
  }
  return grouped;
}

export function WorkflowFeed({ track }: { track: TrackId }) {
  const trackProjects = profileData.tracks[track].projects;
  const trackRepositories = new Set(
    trackProjects.flatMap((project) => {
      const repository = project.url.match(/^https:\/\/github\.com\/[^/]+\/([^/?#]+)/i)?.[1];
      return repository && repository.toLowerCase() !== "search" ? [repository.toLowerCase()] : [];
    }),
  );
  const activities = groupActivity(stats.github.recentActivity)
    .filter((activity) => activity.repo && trackRepositories.has(activity.repo.toLowerCase()))
    .slice(0, 5);
  const updatedRepositories = (stats.github.updatedRepos || []).filter((repository) =>
    trackRepositories.has(repository.name.toLowerCase()),
  );
  const topRepositories = stats.github.topRepos.filter((repository) =>
    trackRepositories.has(repository.name.toLowerCase()),
  );
  const synchedDate = stats.lastSynced
    ? new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short" }).format(new Date(stats.lastSynced))
    : "Waiting for the first scheduled sync";

  return (
    <section className="workflow-feed" aria-labelledby="feed-title">
      <div className="section-heading feed-heading">
        <div>
          <span className="eyebrow">ENGINEERING SIGNAL · LIVE PIPELINE</span>
          <h2 id="feed-title">Work leaves a trail.</h2>
        </div>
        <div className="feed-meta">
          <span className="sync-badge"><span className="sync-dot" /> Snapshot updated: {synchedDate} via {stats.syncSource}</span>
          <span className="sync-badge"><span className={`track-signal-dot ${profileData.tracks[track].accent}`} /> {trackProjects.length} projects · {profileData.tracks[track].shortName}</span>
        </div>
      </div>

      <div className={`signal-grid ${linkedinHighlights.length ? "with-linkedin" : ""}`}>
        <article className="signal-card github-signal">
          <div className="signal-card-heading">
            <span className="signal-icon"><Github size={18} /></span>
            <span><b>GitHub</b><small>@{stats.github.handle}</small></span>
            <a href={stats.github.profileUrl} target="_blank" rel="noreferrer" aria-label="Open GitHub profile"><ArrowUpRight size={16} /></a>
          </div>
          <div className="stat-strip">
            <span><b>{numberOrPending(stats.github.publicRepos)}</b><small>Public repos</small></span>
            <span><b>{numberOrPending(stats.github.stars)}</b><small>Stars</small></span>
            <span><b>{numberOrPending(stats.github.followers)}</b><small>Followers</small></span>
          </div>
          {stats.github.commitsLast30Days != null && (
            <div className="activity-counts">
              <span><GitBranch size={13} /> {stats.github.commitsLast30Days} commits / 30d</span>
              <span>{stats.github.pullRequestsLast30Days ?? 0} PR events</span>
            </div>
          )}
          <div className="activity-list">
            {activities.length ? activities.map((activity, index) => (
              <a className="activity-row" href={activity.url || stats.github.profileUrl} target="_blank" rel="noreferrer" key={`${activity.kind}-${activity.title}-${index}`}>
                <span className="timeline-node" />
                <span className="activity-copy"><b>{activity.title}</b><small>{activity.repo || activity.kind}</small></span>
                <time>{relativeDate(activity.date)}</time>
              </a>
            )) : (
              <p className="feed-empty">Recent public activity appears here after the first scheduled sync.</p>
            )}
          </div>
          {updatedRepositories.length > 0 && (
            <div className="repo-ribbon">
              <span className="micro-label">RECENTLY PUSHED REPOSITORIES</span>
              {updatedRepositories.slice(0, 3).map((repo) => (
                <a key={repo.name} href={repo.url} target="_blank" rel="noreferrer">{repo.name}<span> ★ {repo.stars}</span></a>
              ))}
            </div>
          )}
          {topRepositories.length > 0 && (
            <div className="repo-ribbon">
              <span className="micro-label">TOP REPOSITORIES BY STARS</span>
              {topRepositories.slice(0, 3).map((repo) => (
                <a key={repo.name} href={repo.url} target="_blank" rel="noreferrer">{repo.name}<span> ★ {repo.stars}</span></a>
              ))}
            </div>
          )}
        </article>

        <article className="signal-card leetcode-signal">
          <div className="signal-card-heading">
            <span className="signal-icon leetcode-icon"><Trophy size={18} /></span>
            <span><b>LeetCode</b><small>@{stats.leetcode.handle}</small></span>
            <a href={stats.leetcode.profileUrl} target="_blank" rel="noreferrer" aria-label="Open LeetCode profile"><ArrowUpRight size={16} /></a>
          </div>
          <div className="leetcode-total"><b>{numberOrPending(stats.leetcode.totalSolved)}</b><span>problems solved</span></div>
          <div className="difficulty-bars" aria-label="Problem difficulty breakdown">
            {([
              ["Easy", stats.leetcode.easy, "easy"],
              ["Medium", stats.leetcode.medium, "medium"],
              ["Hard", stats.leetcode.hard, "hard"],
            ] as [string, number | null, string][]).map(([label, value, color]) => (
              <div className={`difficulty-row ${color}`} key={label}>
                <span>{label}</span><div><i style={{ width: `${stats.leetcode.totalSolved && value != null ? Math.max(3, value / stats.leetcode.totalSolved * 100) : 0}%` }} /></div>
                <b>{numberOrPending(value)}</b>
              </div>
            ))}
          </div>
          <div className="leetcode-meta">
            <span><b>{numberOrPending(stats.leetcode.streak)}</b><small>day streak</small></span>
            <span><b>{numberOrPending(stats.leetcode.ranking)}</b><small>global rank</small></span>
          </div>
          <a className="signal-text-link" href={profileData.links.leetcode} target="_blank" rel="noreferrer">Open problem-solving profile <ArrowUpRight size={14} /></a>
        </article>

        {linkedinHighlights.length > 0 && (
          <article className="signal-card linkedin-signal">
            <div className="signal-card-heading">
              <span className="signal-icon linkedin-icon"><Linkedin size={18} /></span>
              <span><b>LinkedIn highlights</b><small>Manually curated milestones</small></span>
              {profileData.links.linkedin && <a href={profileData.links.linkedin} target="_blank" rel="noreferrer" aria-label="Open LinkedIn profile"><ArrowUpRight size={16} /></a>}
            </div>
            {linkedinHighlights.map((item) => (
            <a className="linkedin-highlight" href={item.url} target="_blank" rel="noreferrer" key={item.url}>
              <small>{item.type || "HIGHLIGHT"} · {item.date || "Milestone"}</small>
              <b>{item.title}</b>
              <span>{item.description}</span>
            </a>
            ))}
          </article>
        )}
      </div>
    </section>
  );
}
