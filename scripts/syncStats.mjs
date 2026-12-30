import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const snapshotPath = path.join(root, "src", "data", "liveStats.json");
const syncSource = process.env.GITHUB_ACTIONS === "true" ? "GitHub Actions" : "Manual sync";
const githubHeaders = {
  Accept: "application/vnd.github+json",
  "X-GitHub-Api-Version": "2022-11-28",
  "User-Agent": "chandan-portfolio-stats-sync",
};

if (process.env.GITHUB_TOKEN) {
  githubHeaders.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
}

async function readCachedSnapshot() {
  try {
    return JSON.parse(await readFile(snapshotPath, "utf8"));
  } catch {
    return {
      lastSynced: null,
      syncSource,
      github: {
        handle: "ChandanLabs",
        profileUrl: "https://github.com/ChandanLabs",
        publicRepos: null,
        followers: null,
        stars: null,
        recentActivity: [],
        topRepos: [],
      },
      leetcode: {
        handle: "ChandanDebugs",
        profileUrl: "https://leetcode.com/u/ChandanDebugs/",
        totalSolved: null,
        easy: null,
        medium: null,
        hard: null,
        ranking: null,
        streak: null,
      },
    };
  }
}

async function fetchJson(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    signal: AbortSignal.timeout(12_000),
    headers: { Accept: "application/json", ...options.headers },
  });
  if (!response.ok) throw new Error(`${response.status} ${response.statusText} for ${url}`);
  return response.json();
}

async function syncGitHub(cached) {
  try {
    const [user, repos] = await Promise.all([
      fetchJson("https://api.github.com/users/ChandanLabs", { headers: githubHeaders }),
      fetchJson("https://api.github.com/users/ChandanLabs/repos?per_page=100&sort=pushed", { headers: githubHeaders }),
    ]);

    let events = [];
    let eventsAvailable = false;
    try {
      events = await fetchJson("https://api.github.com/users/ChandanLabs/events/public?per_page=100", {
        headers: githubHeaders,
      });
      eventsAvailable = true;
    } catch (error) {
      console.warn(`GitHub public events unavailable; keeping recent activity cache: ${error.message}`);
    }

    const cutoff = Date.now() - 30 * 24 * 60 * 60 * 1000;
    const recentActivity = events
      .filter((event) => ["PushEvent", "PullRequestEvent"].includes(event.type))
      .slice(0, 12)
      .map((event) => {
        const repoName = event.repo?.name || "";
        const [owner, name] = repoName.split("/");
        const number = event.payload?.number;
        const isPullRequest = event.type === "PullRequestEvent";
        const activityTitle = isPullRequest
          ? `${event.payload?.action || "Updated"} pull request #${number ?? ""}`.trim()
          : `${Math.max(1, event.payload?.commits?.length || 1)} commit${event.payload?.commits?.length === 1 ? "" : "s"} pushed`;
        return {
          kind: isPullRequest ? "Pull request" : "Push",
          title: activityTitle,
          repo: name || repoName,
          date: event.created_at,
          url: isPullRequest && owner && name && number
            ? `https://github.com/${owner}/${name}/pull/${number}`
            : `https://github.com/${repoName}/commits`,
          commitCount: isPullRequest ? 0 : Math.max(1, event.payload?.commits?.length || 1),
          pullRequestCount: isPullRequest ? 1 : 0,
        };
      });

    const recentEvents = events.filter((event) => Date.parse(event.created_at) >= cutoff);
    const updatedRepos = repos
      .filter((repo) => repo.pushed_at)
      .sort((a, b) => Date.parse(b.pushed_at) - Date.parse(a.pushed_at))
      .slice(0, 5)
      .map((repo) => ({
        name: repo.name,
        stars: repo.stargazers_count,
        url: repo.html_url,
        description: repo.description || "",
        pushedAt: repo.pushed_at,
      }));

    return {
      handle: "ChandanLabs",
      profileUrl: user.html_url,
      publicRepos: user.public_repos,
      followers: user.followers,
      stars: repos.reduce((total, repo) => total + (repo.stargazers_count || 0), 0),
      commitsLast30Days: eventsAvailable
        ? recentEvents.reduce((total, event) =>
          total + (event.type === "PushEvent" ? Math.max(1, event.payload?.commits?.length || 1) : 0), 0)
        : cached.github.commitsLast30Days ?? null,
      pullRequestsLast30Days: eventsAvailable
        ? recentEvents.filter((event) => event.type === "PullRequestEvent").length
        : cached.github.pullRequestsLast30Days ?? null,
      recentActivity: eventsAvailable ? recentActivity : cached.github.recentActivity || [],
      topRepos: [...repos]
        .sort((a, b) => (b.stargazers_count || 0) - (a.stargazers_count || 0))
        .slice(0, 5)
        .map((repo) => ({
          name: repo.name,
          stars: repo.stargazers_count || 0,
          url: repo.html_url,
          description: repo.description || "",
        })),
      updatedRepos,
    };
  } catch (error) {
    console.warn(`GitHub API unavailable; using cached GitHub snapshot: ${error.message}`);
    return cached.github;
  }
}

async function syncLeetCode(cached) {
  let stats = cached.leetcode;
  try {
    const calendar = await fetchJson("https://leetcode.com/graphql", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        query: `query userProfile($username: String!) {
          matchedUser(username: $username) {
            profile { ranking }
            submitStats { acSubmissionNum { difficulty count } }
            userCalendar { streak }
          }
        }`,
        variables: { username: "ChandanDebugs" },
      }),
    });
    const user = calendar?.data?.matchedUser;
    const accepted = user?.submitStats?.acSubmissionNum;
    if (user && Array.isArray(accepted)) {
      const countFor = (difficulty) => accepted.find((item) => item.difficulty === difficulty)?.count;
      stats = {
        ...cached.leetcode,
        totalSolved: countFor("All") ?? cached.leetcode.totalSolved,
        easy: countFor("Easy") ?? cached.leetcode.easy,
        medium: countFor("Medium") ?? cached.leetcode.medium,
        hard: countFor("Hard") ?? cached.leetcode.hard,
        ranking: Number.isFinite(user.profile?.ranking) ? user.profile.ranking : cached.leetcode.ranking,
        streak: Number.isFinite(user.userCalendar?.streak) ? user.userCalendar.streak : cached.leetcode.streak,
      };
    }
  } catch (error) {
    console.warn(`LeetCode GraphQL stats unavailable; checking the public stats fallback: ${error.message}`);
  }

  if (stats.totalSolved == null || stats.easy == null || stats.medium == null || stats.hard == null || stats.ranking == null) {
    try {
      const response = await fetchJson("https://leetcode-stats-api.herokuapp.com/ChandanDebugs", {
        headers: { Accept: "application/json" },
      });
      if (response.status === "success" || Number.isFinite(response.totalSolved)) {
        stats = {
          ...stats,
          totalSolved: Number.isFinite(response.totalSolved) ? response.totalSolved : stats.totalSolved,
          easy: Number.isFinite(response.easySolved) ? response.easySolved : stats.easy,
          medium: Number.isFinite(response.mediumSolved) ? response.mediumSolved : stats.medium,
          hard: Number.isFinite(response.hardSolved) ? response.hardSolved : stats.hard,
          ranking: Number.isFinite(response.ranking) ? response.ranking : stats.ranking,
          streak: Number.isFinite(response.streak) ? response.streak : stats.streak,
        };
      }
    } catch (error) {
      console.warn(`LeetCode stats fallback unavailable; retaining cached stats: ${error.message}`);
    }
  }

  return {
    ...stats,
    handle: "ChandanDebugs",
    profileUrl: "https://leetcode.com/u/ChandanDebugs/",
  };
}

const cached = await readCachedSnapshot();
const [github, leetcode] = await Promise.all([
  syncGitHub(cached),
  syncLeetCode(cached),
]);

const unchanged = JSON.stringify({ github, leetcode }) ===
  JSON.stringify({ github: cached.github, leetcode: cached.leetcode });
const snapshot = {
  lastSynced: unchanged && cached.syncSource === syncSource && cached.lastSynced
    ? cached.lastSynced
    : new Date().toISOString(),
  syncSource,
  github,
  leetcode,
};

await writeFile(snapshotPath, `${JSON.stringify(snapshot, null, 2)}\n`, "utf8");
console.log(`Stats snapshot updated at ${snapshot.lastSynced}.`);
