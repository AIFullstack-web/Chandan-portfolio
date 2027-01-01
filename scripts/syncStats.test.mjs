import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const syncScript = await readFile(path.join(repoRoot, "scripts", "syncStats.mjs"), "utf8");
const initialSnapshot = {
  lastSynced: "2026-12-01T00:00:00.000Z",
  syncSource: "GitHub Actions",
  github: {
    handle: "ChandanLabs",
    profileUrl: "https://github.com/ChandanLabs",
    publicRepos: 1,
    followers: 3,
    stars: 2,
    commitsLast30Days: 40,
    pullRequestsLast30Days: 7,
    recentActivity: [{
      kind: "Push",
      title: "cached activity",
      repo: "old-repo",
      date: "2026-12-01T00:00:00.000Z",
      url: "https://github.com/ChandanLabs/old-repo/commits",
    }],
    topRepos: [],
    updatedRepos: [],
  },
  leetcode: {
    handle: "ChandanDebugs",
    profileUrl: "https://leetcode.com/u/ChandanDebugs/",
    totalSolved: 10,
    easy: 5,
    medium: 4,
    hard: 1,
    ranking: 900,
    streak: 2,
  },
};

async function runSync(scenario) {
  const tempRoot = await mkdtemp(path.join(os.tmpdir(), "portfolio-stats-"));
  const scriptsDir = path.join(tempRoot, "scripts");
  const dataDir = path.join(tempRoot, "src", "data");
  await mkdir(scriptsDir, { recursive: true });
  await mkdir(dataDir, { recursive: true });
  await writeFile(path.join(scriptsDir, "syncStats.mjs"), syncScript);
  await writeFile(path.join(dataDir, "liveStats.json"), JSON.stringify(initialSnapshot));

  const requestLog = path.join(tempRoot, "requests.json");
  const preloadPath = path.join(tempRoot, "mock-fetch.mjs");
  await writeFile(preloadPath, `
    import { writeFileSync } from "node:fs";
    const requests = [];
    const response = (data, status = 200) =>
      new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json" } });
    globalThis.fetch = async (input, options = {}) => {
      const url = String(input);
      const headers = options.headers || {};
      requests.push({
        url,
        authorization: headers.Authorization || headers.authorization || null,
      });
      if (url === "https://api.github.com/users/ChandanLabs") {
        if (process.env.MOCK_SCENARIO === "github-offline") {
          return response({ message: "offline" }, 503);
        }
        return response({ html_url: "https://github.com/ChandanLabs", public_repos: 2, followers: 4 });
      }
      if (url.startsWith("https://api.github.com/users/ChandanLabs/repos")) {
        return response([{
          name: "fresh-repo",
          html_url: "https://github.com/ChandanLabs/fresh-repo",
          stargazers_count: 7,
          pushed_at: new Date().toISOString(),
          description: "A refreshed repository",
        }]);
      }
      if (url.includes("/events/public")) {
        if (process.env.MOCK_SCENARIO === "events-offline") return response({ message: "offline" }, 503);
        const now = new Date().toISOString();
        return response([
          {
            type: "PushEvent",
            created_at: now,
            repo: { name: "ChandanLabs/fresh-repo" },
            payload: { commits: [{}] },
          },
          {
            type: "PushEvent",
            created_at: now,
            repo: { name: "ChandanLabs/fresh-repo" },
            payload: { commits: [{}] },
          },
          {
            type: "PushEvent",
            created_at: now,
            repo: { name: "ChandanLabs/fresh-repo" },
            payload: { commits: [{}] },
          },
          {
            type: "PullRequestEvent",
            created_at: now,
            repo: { name: "ChandanLabs/fresh-repo" },
            payload: { action: "opened", number: 12 },
          },
          {
            type: "PushEvent",
            created_at: now,
            repo: { name: "ChandanLabs/other-repo" },
            payload: { commits: [{}] },
          },
        ]);
      }
      if (url === "https://leetcode.com/graphql") {
        return response({
          data: {
            matchedUser: {
              profile: { ranking: 42 },
              submitStats: {
                acSubmissionNum: [
                  { difficulty: "All", count: 30 },
                  { difficulty: "Easy", count: 15 },
                  { difficulty: "Medium", count: 12 },
                  { difficulty: "Hard", count: 3 },
                ],
              },
              userCalendar: { streak: 5 },
            },
          },
        });
      }
      throw new Error(\`Unexpected API request: \${url}\`);
    };
    process.on("exit", () => writeFileSync(${JSON.stringify(requestLog)}, JSON.stringify(requests)));
  `);

  try {
    execFileSync(process.execPath, ["--import", pathToFileURL(preloadPath).href, path.join(scriptsDir, "syncStats.mjs")], {
      env: {
        ...process.env,
        GITHUB_ACTIONS: "true",
        GITHUB_TOKEN: "fixture-github-token",
        MOCK_SCENARIO: scenario,
      },
      stdio: "pipe",
    });
    return {
      snapshot: JSON.parse(await readFile(path.join(dataDir, "liveStats.json"), "utf8")),
      requests: JSON.parse(await readFile(requestLog, "utf8")),
    };
  } finally {
    await rm(tempRoot, { recursive: true, force: true });
  }
}

test("refreshes changed GitHub and LeetCode data and scopes the token to GitHub", async () => {
  const { snapshot, requests } = await runSync("events-online");

  assert.equal(snapshot.github.publicRepos, 2);
  assert.equal(snapshot.github.stars, 7);
  assert.equal(snapshot.github.commitsLast30Days, 4);
  assert.equal(snapshot.github.pullRequestsLast30Days, 1);
  assert.equal(snapshot.github.recentActivity[0].repo, "fresh-repo");
  assert.equal(snapshot.github.recentActivity[0].title, "3 commits pushed");
  assert.equal(snapshot.github.recentActivity[0].commitCount, 3);
  assert.equal(snapshot.github.recentActivity[2].title, "1 commit pushed");
  assert.equal(snapshot.leetcode.totalSolved, 30);
  assert.equal(snapshot.leetcode.ranking, 42);
  assert.notEqual(snapshot.lastSynced, initialSnapshot.lastSynced);
  assert.ok(requests.length > 0);
  for (const request of requests) {
    assert.equal(
      request.authorization,
      request.url.startsWith("https://api.github.com/") ? "Bearer fixture-github-token" : null,
    );
  }
});

test("keeps cached contribution counts when GitHub events are unavailable", async () => {
  const { snapshot } = await runSync("events-offline");

  assert.equal(snapshot.github.publicRepos, 2);
  assert.equal(snapshot.github.commitsLast30Days, 40);
  assert.equal(snapshot.github.pullRequestsLast30Days, 7);
  assert.equal(snapshot.github.recentActivity[0].repo, initialSnapshot.github.recentActivity[0].repo);
  assert.equal(snapshot.github.recentActivity[0].date, initialSnapshot.github.recentActivity[0].date);
  assert.equal(snapshot.github.recentActivity[0].title, "1 commit pushed");
  assert.equal(snapshot.leetcode.totalSolved, 30);
});

test("normalizes cached GitHub activity if the profile API is unavailable", async () => {
  const { snapshot } = await runSync("github-offline");

  assert.equal(snapshot.github.publicRepos, initialSnapshot.github.publicRepos);
  assert.equal(snapshot.github.commitsLast30Days, initialSnapshot.github.commitsLast30Days);
  assert.equal(snapshot.github.recentActivity[0].title, "1 commit pushed");
});
