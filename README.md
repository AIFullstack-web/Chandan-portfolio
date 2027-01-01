# Chandan Kumar Sah Teli · Engineering Portfolio

A role-focused engineering portfolio built with React, Vite, TypeScript, and Framer Motion. The QA/SDET and AI Developer profiles are separate direct links with role-specific projects, experience, skills, and credentials; the root URL opens QA by default and each profile has no cross-role switcher. Each track has its own skippable five-second workflow teaser on first visit per browser session.

## GitHub Pages setup

1. Use this repository as `Chandan-portfolio`. Vite uses `base: "./"` and `HashRouter`, so both role-specific URLs and their detail routes work on GitHub Pages without server rewrites: `/#/qa` and `/#/dev`. Each URL plays its QA or Dev teaser once per browser session; Skip/Explore or scrolling opens its matching `/home` route.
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
- Experience entries and certifications declare the roles they belong to, so unrelated training and credentials stay off the other profile.
- The GitHub activity and repository highlights on each home feed are scoped to that profile's listed repositories; account-wide GitHub and LeetCode totals remain account-wide.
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
