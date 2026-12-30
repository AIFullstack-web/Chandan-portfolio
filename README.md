# Chandan Kumar Sah Teli · Engineering Portfolio

A dual-track engineering portfolio built with React, Vite, TypeScript, and Framer Motion. The gateway separates AI-native software development from Java QA automation, while each track gets a home-only workflow simulation and live engineering activity feed. Projects, skills, education, certification, and contact details are statically rendered in focused, direct-linkable detail views.

## GitHub Pages setup

1. Use this repository as `Chandan-portfolio` (or update `deploymentRepoName` in `src/data/profileData.ts`). Vite uses `base: "./"` and React Router uses `HashRouter`, so project pages and nested views work on GitHub Pages without server rewrites.
2. In **Settings → Pages**, choose **GitHub Actions** as the build and deployment source. In **Settings → Actions → General**, allow the workflow to write repository contents so the scheduled stats job can update its JSON snapshot.
3. Push the app to `main`. The `Deploy portfolio to GitHub Pages` workflow type-checks, builds `dist/`, and deploys it with the official Pages actions. The stats workflow also calls this deployment only after a changed snapshot is committed.
4. Use **Actions → Sync live stats → Run workflow** to seed or refresh public GitHub and LeetCode statistics. The same workflow polls hourly at 17 minutes past the hour (UTC), and deploys the refreshed portfolio only when the snapshot changes. Scheduled runs can be delayed by GitHub Actions queueing, so updates are near-hourly rather than instantaneous. LinkedIn does not provide an accessible public posts API, so add verified public highlights manually as described below.

## Local development

```sh
npm ci
npm run dev
```

Run the stats-sync tests with `npm run test:stats`. Run the production type-check and build with `npm run build`, then preview the generated site using `npm run preview`.

## Profile details to personalize

- Paste the public LinkedIn profile URL into `links.linkedin` in `src/data/profileData.ts`; the label and outbound links appear automatically when it is non-empty.
- The name, education, CGPA, minors, certification, contact links, technology stacks, project descriptions, and repository URLs live together in `src/data/profileData.ts`.
- Automated public GitHub and LeetCode data is stored in `src/data/liveStats.json`; run the stats workflow to refresh it. LeetCode endpoint failures retain the last cached values.

## LinkedIn highlights

LinkedIn blocks automated scraping. `src/data/linkedinHighlights.json` is intentionally a small manual feed. Add one object to `highlights` and the home timeline renders it:

```json
{
  "type": "PROJECT MILESTONE",
  "title": "A concise post headline",
  "description": "One sentence of verified context for the milestone.",
  "date": "2026-12-30",
  "url": "https://www.linkedin.com/posts/your-public-post"
}
```

Use the canonical public post URL and only claims you can verify. The example above describes the schema; replace it with a real post before adding it to the feed.
