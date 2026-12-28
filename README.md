# GitStat

A GitHub commit gamification dashboard inspired by **Strong** and **Liftoff** — complete with XP ranks, streaks, streak-break reminders, custom goals, tiered achievements, personal records, interactive charts, full light/dark mode, and a zero-setup **Live Demo Mode**.

---

## Features

- **Instant Live Demo Mode**
  - Explore realistic 180-day commit data across 9 repositories at `/dashboard?demo=1` (even without OAuth keys).
  - Click **+1 Commit** / **Simulate Today's Commit** to watch streaks lock in, XP & rank bars update, goals progress, and the streak-break reminder dismiss live.
- **XP Ranks & Divisions (Bronze → Mythic)**
  - Earn XP from commits, active days, streaks, achievements, repositories, and stars.
  - Interactive Rank Ladder modal and collapsible XP breakdown.
- **Streaks, Shields & Break Reminders**
  - Live UTC countdown alert when an active streak is at risk today.
  - Optional browser notification reminder toggle.
  - Streak shields earned every 7 consecutive days (up to 3).
- **Custom Commit Goals**
  - Create daily, weekly (7d), monthly (30d), or streak targets persisted in `localStorage`.
- **16 Tiered Achievements**
  - Bronze, Silver, Gold, and Diamond badges across Streaks, Volume, Consistency, Repos, and Special categories with progress bars.
- **Personal Records (PRs)**
  - Best Day PR, Best Week PR, Longest Streak, and Avg Commits / Active Day.
- **Rich Theme-Aware Charts**
  - 26/36-week Contribution Heatmap Calendar with hover tooltips.
  - Continuous Area Chart + 7-day rolling average (`7D`, `30D`, `90D`, `180D`).
  - Peak Coding Days (Mon–Sun) bar chart, Language Mix bar, and Repository Leaderboard.
- **Commit Session Log**
  - Searchable, repo-filterable feed of recent commits with relative timestamps and SHA links.
- **Full Light & Dark Mode**
  - Semantic CSS variables power every page, card, chart tooltip, heatmap cell, and auth screen.
- **Graceful GitHub OAuth**
  - Custom `/signin` page with clear setup checklist and error messaging instead of bare NextAuth error screens.

---

## GitHub OAuth Setup

1. Go to **GitHub → Settings → Developer settings → OAuth Apps → New OAuth App** (`https://github.com/settings/developers`).
2. Fill in:
   - **Application name:** `GitStat (Local)`
   - **Homepage URL:** `http://localhost:3000`
   - **Authorization callback URL:** `http://localhost:3000/api/auth/callback/github`
3. Copy the **Client ID** and generate a new **Client Secret**.
4. Create `.env.local` in the project root:

```env
GITHUB_ID=your_github_oauth_client_id
GITHUB_SECRET=your_github_oauth_client_secret
NEXTAUTH_SECRET=generate_with_openssl_rand_base64_32
NEXTAUTH_URL=http://localhost:3000
```

5. Restart the dev server:

```bash
npm install
npm run dev
```

Generate a strong `NEXTAUTH_SECRET` with:

```bash
openssl rand -base64 32
```

---

## Scripts

```bash
npm run dev      # Start local dev server
npm run build    # Production build
npm run start    # Start production server
npm run lint     # Run ESLint
```
