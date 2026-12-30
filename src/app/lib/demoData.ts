import { DashboardPayload, GitHubCommit, GitHubRepo, GitHubUser } from './github'

// Deterministic PRNG so SSR and client never mismatch hydration
function mulberry32(seed: number) {
    let a = seed
    return function () {
        let t = (a += 0x6d2b79f5)
        t = Math.imul(t ^ (t >>> 15), t | 1)
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296
    }
}

const DEMO_USER: GitHubUser = {
    login: 'alexdev',
    name: 'Alex Rivera',
    avatar_url: 'https://avatars.githubusercontent.com/u/9919?v=4',
    html_url: 'https://github.com/alexdev',
    bio: 'Building full-stack tools, CLIs & side projects. Chasing daily commits like gym PRs.',
    followers: 184,
    following: 62,
    public_repos: 9,
}

const DEMO_REPOS: GitHubRepo[] = [
    {
        name: 'gitstat-web',
        full_name: 'alexdev/gitstat-web',
        description: 'Gamified GitHub commit tracker with ranks, streaks & goals',
        html_url: 'https://github.com/alexdev/gitstat-web',
        stargazers_count: 64,
        forks_count: 11,
        language: 'TypeScript',
        pushed_at: new Date().toISOString(),
    },
    {
        name: 'forge-cli',
        full_name: 'alexdev/forge-cli',
        description: 'Blazing-fast project scaffolding CLI written in Rust',
        html_url: 'https://github.com/alexdev/forge-cli',
        stargazers_count: 42,
        forks_count: 6,
        language: 'Rust',
        pushed_at: new Date(Date.now() - 1 * 86400000).toISOString(),
    },
    {
        name: 'pulse-api',
        full_name: 'alexdev/pulse-api',
        description: 'Lightweight Go telemetry ingestion service',
        html_url: 'https://github.com/alexdev/pulse-api',
        stargazers_count: 19,
        forks_count: 3,
        language: 'Go',
        pushed_at: new Date(Date.now() - 2 * 86400000).toISOString(),
    },
    {
        name: 'workout-ml',
        full_name: 'alexdev/workout-ml',
        description: 'Volume progression & fatigue predictor for strength training',
        html_url: 'https://github.com/alexdev/workout-ml',
        stargazers_count: 27,
        forks_count: 4,
        language: 'Python',
        pushed_at: new Date(Date.now() - 4 * 86400000).toISOString(),
    },
    {
        name: 'ui-tokens',
        full_name: 'alexdev/ui-tokens',
        description: 'Zero-runtime Tailwind v4 design system tokens',
        html_url: 'https://github.com/alexdev/ui-tokens',
        stargazers_count: 15,
        forks_count: 2,
        language: 'CSS',
        pushed_at: new Date(Date.now() - 6 * 86400000).toISOString(),
    },
    {
        name: 'dotfiles',
        full_name: 'alexdev/dotfiles',
        description: 'Neovim, tmux & shell setup synced across machines',
        html_url: 'https://github.com/alexdev/dotfiles',
        stargazers_count: 9,
        forks_count: 1,
        language: 'Shell',
        pushed_at: new Date(Date.now() - 8 * 86400000).toISOString(),
    },
    {
        name: 'query-bench',
        full_name: 'alexdev/query-bench',
        description: 'Postgres query plan visualizer and regression tracker',
        html_url: 'https://github.com/alexdev/query-bench',
        stargazers_count: 12,
        forks_count: 2,
        language: 'TypeScript',
        pushed_at: new Date(Date.now() - 12 * 86400000).toISOString(),
    },
    {
        name: 'note-sync',
        full_name: 'alexdev/note-sync',
        description: 'Local-first markdown sync daemon',
        html_url: 'https://github.com/alexdev/note-sync',
        stargazers_count: 7,
        forks_count: 0,
        language: 'Rust',
        pushed_at: new Date(Date.now() - 16 * 86400000).toISOString(),
    },
    {
        name: 'habit-scripts',
        full_name: 'alexdev/habit-scripts',
        description: 'Automation utilities for weekly coding recaps',
        html_url: 'https://github.com/alexdev/habit-scripts',
        stargazers_count: 4,
        forks_count: 0,
        language: 'JavaScript',
        pushed_at: new Date(Date.now() - 25 * 86400000).toISOString(),
    },
]

const COMMIT_MESSAGES: Record<string, string[]> = {
    'gitstat-web': [
        'feat: add rank ladder modal and XP breakdown card',
        'fix: resolve dark mode surface contrast on landing hero',
        'feat: build interactive 26-week contribution heatmap',
        'refactor: unify GitHub API fetching into single server pass',
        'feat: add streak break reminder countdown banner',
        'style: polish dashboard card borders and spacing',
        'feat: add custom weekly and monthly goal tracker',
        'perf: memoize daily series aggregation for 1y view',
    ],
    'forge-cli': [
        'feat: support monorepo template scaffolding',
        'perf: parallelize file writes with rayon',
        'fix: handle trailing slash in output path',
        'test: add integration tests for config parser',
        'chore: bump clap to latest minor release',
    ],
    'pulse-api': [
        'feat: add batch ingestion endpoint with compression',
        'fix: prevent goroutine leak on graceful shutdown',
        'refactor: extract metric ring buffer package',
        'docs: document rate limiting headers',
    ],
    'workout-ml': [
        'feat: compute estimated 1RM trendline with Epley formula',
        'fix: handle missing rest-day entries in dataset',
        'feat: add deload week detection heuristic',
        'chore: clean up notebook visualization helpers',
    ],
    'ui-tokens': [
        'feat: add neutral stone and GitHub green contrast scales',
        'fix: align dark surface tokens across browsers',
        'docs: add Tailwind v4 usage snippet',
    ],
    dotfiles: [
        'chore: tune neovim telescope keymaps',
        'feat: add git alias for streak recap',
        'fix: tmux status bar colors in light terminal',
    ],
    'query-bench': [
        'feat: highlight sequential scans in explain tree',
        'fix: parse nested CTE timings accurately',
    ],
    'note-sync': [
        'feat: add debounced fs watcher for markdown notes',
        'fix: avoid duplicate conflict copies on rename',
    ],
    'habit-scripts': [
        'feat: generate Sunday summary markdown report',
        'fix: timezone drift in weekly cutoff calculation',
    ],
}

export function generateDemoDashboardData(
    options: { includeTodayCommit?: boolean } = {}
): DashboardPayload {
    const includeToday = options.includeTodayCommit ?? false
    const rand = mulberry32(20261228)
    const now = new Date()
    const todayUtc = new Date(
        Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
    )

    const commits: GitHubCommit[] = []
    let counter = 1

    // Build 180 days of realistic coding activity + an active 11-day streak
    for (let daysAgo = 180; daysAgo >= 0; daysAgo--) {
        if (daysAgo === 0 && !includeToday) continue

        const d = new Date(todayUtc.getTime() - daysAgo * 86400000)
        const dow = d.getUTCDay()
        const isWeekend = dow === 0 || dow === 6

        // Guarantee an active 11-day streak (daysAgo 1..11) and an earlier 16-day best streak (daysAgo 42..57)
        const inActiveStreak = daysAgo >= 1 && daysAgo <= 11
        const inBestStreak = daysAgo >= 42 && daysAgo <= 57
        const isTodayDemo = daysAgo === 0 && includeToday

        let count = 0
        if (isTodayDemo) {
            count = 2
        } else if (inActiveStreak || inBestStreak) {
            count = 1 + Math.floor(rand() * (isWeekend ? 3 : 5))
        } else {
            const activeChance = isWeekend ? 0.38 : 0.68
            if (rand() < activeChance) {
                count = 1 + Math.floor(rand() * (isWeekend ? 3 : 6))
                // Occasional big PR day
                if (rand() > 0.93) count += 4
            }
        }

        for (let k = 0; k < count; k++) {
            // Bias recent commits toward top repos
            const repoWeight = rand()
            const repoIdx =
                repoWeight < 0.34
                    ? 0
                    : repoWeight < 0.54
                      ? 1
                      : repoWeight < 0.68
                        ? 2
                        : repoWeight < 0.8
                          ? 3
                          : 4 + Math.floor(rand() * (DEMO_REPOS.length - 4))
            const repo = DEMO_REPOS[repoIdx]
            const pool = COMMIT_MESSAGES[repo.name] || ['chore: update project']
            const msg = pool[Math.floor(rand() * pool.length)]

            const hour =
                daysAgo === 0
                    ? Math.max(8, now.getUTCHours() - k)
                    : 8 + Math.floor(rand() * 14)
            const minute = Math.floor(rand() * 59)
            const commitDate = new Date(
                Date.UTC(
                    d.getUTCFullYear(),
                    d.getUTCMonth(),
                    d.getUTCDate(),
                    hour,
                    minute,
                    Math.floor(rand() * 59)
                )
            )
            const shaHex = (counter++ * 2654435761)
                .toString(16)
                .padStart(8, '0')
                .slice(0, 8)
            const fullSha = `${shaHex}${Math.floor(rand() * 1e12)
                .toString(16)
                .padStart(10, '0')}`

            commits.push({
                sha: fullSha,
                commit: {
                    message: msg,
                    author: {
                        name: DEMO_USER.name || DEMO_USER.login,
                        date: commitDate.toISOString(),
                    },
                },
                html_url: `https://github.com/${repo.full_name}/commit/${fullSha}`,
                author: {
                    login: DEMO_USER.login,
                    avatar_url: DEMO_USER.avatar_url,
                },
                repoName: repo.name,
                repoOwner: 'alexdev',
                language: repo.language,
            })
        }
    }

    commits.sort(
        (a, b) =>
            new Date(b.commit.author.date).getTime() -
            new Date(a.commit.author.date).getTime()
    )

    return {
        mode: 'demo',
        user: DEMO_USER,
        repos: DEMO_REPOS,
        commits,
        generatedAt: now.toISOString(),
    }
}
