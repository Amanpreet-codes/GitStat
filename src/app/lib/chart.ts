import { GitHubCommit, GitHubRepo } from './github'
import { toDateKey } from './streaks'

export interface DailyPoint {
    date: string
    label: string
    count: number
    avg7: number
}

export function groupCommitsByDay(commits: GitHubCommit[]) {
    const map: Record<string, number> = {}
    for (const c of commits) {
        const day = toDateKey(c.commit.author.date)
        map[day] = (map[day] || 0) + 1
    }
    return Object.entries(map)
        .map(([date, count]) => ({ date, count }))
        .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
}

/**
 * Builds a continuous zero-filled timeline for the last `days` days, plus a 7-day rolling average.
 */
export function buildDailySeries(
    commits: GitHubCommit[],
    days = 30,
    referenceDate: Date = new Date()
): DailyPoint[] {
    const counts: Record<string, number> = {}
    for (const c of commits) {
        const key = toDateKey(c.commit.author.date)
        counts[key] = (counts[key] || 0) + 1
    }

    const end = new Date(
        `${toDateKey(referenceDate)}T00:00:00Z`
    ).getTime()
    const series: { date: string; label: string; count: number }[] = []

    for (let i = days - 1; i >= 0; i--) {
        const d = new Date(end - i * 86400000)
        const key = d.toISOString().split('T')[0]
        const label = d.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            timeZone: 'UTC',
        })
        series.push({
            date: key,
            label,
            count: counts[key] || 0,
        })
    }

    return series.map((pt, idx) => {
        const start = Math.max(0, idx - 6)
        const window = series.slice(start, idx + 1)
        const avg =
            window.reduce((sum, item) => sum + item.count, 0) / window.length
        return {
            ...pt,
            avg7: Math.round(avg * 10) / 10,
        }
    })
}

export interface HeatmapCell {
    date: string
    count: number
    level: 0 | 1 | 2 | 3 | 4
    inRange: boolean
}

export interface HeatmapData {
    weeks: HeatmapCell[][]
    monthLabels: { label: string; weekIndex: number }[]
    totalCommits: number
    maxCount: number
}

export function buildHeatmap(
    commits: GitHubCommit[],
    numWeeks = 26,
    referenceDate: Date = new Date()
): HeatmapData {
    const counts: Record<string, number> = {}
    for (const c of commits) {
        const key = toDateKey(c.commit.author.date)
        counts[key] = (counts[key] || 0) + 1
    }

    const today = new Date(`${toDateKey(referenceDate)}T00:00:00Z`)
    const todayDow = today.getUTCDay() // 0 Sun..6 Sat
    // End on Saturday of current week
    const endDate = new Date(today.getTime() + (6 - todayDow) * 86400000)
    const startDate = new Date(
        endDate.getTime() - (numWeeks * 7 - 1) * 86400000
    )

    const rawCounts: number[] = []
    for (let i = 0; i < numWeeks * 7; i++) {
        const d = new Date(startDate.getTime() + i * 86400000)
        if (d.getTime() <= today.getTime()) {
            rawCounts.push(counts[d.toISOString().split('T')[0]] || 0)
        }
    }

    const maxCount = Math.max(0, ...rawCounts)
    const getLevel = (count: number): 0 | 1 | 2 | 3 | 4 => {
        if (count === 0) return 0
        if (maxCount <= 3) return Math.min(4, count) as 0 | 1 | 2 | 3 | 4
        const ratio = count / maxCount
        if (ratio <= 0.25) return 1
        if (ratio <= 0.5) return 2
        if (ratio <= 0.75) return 3
        return 4
    }

    const weeks: HeatmapCell[][] = []
    const monthLabels: { label: string; weekIndex: number }[] = []
    let lastMonth = -1
    let totalCommits = 0

    for (let w = 0; w < numWeeks; w++) {
        const week: HeatmapCell[] = []
        for (let d = 0; d < 7; d++) {
            const cur = new Date(startDate.getTime() + (w * 7 + d) * 86400000)
            const key = cur.toISOString().split('T')[0]
            const inRange = cur.getTime() <= today.getTime()
            const count = inRange ? counts[key] || 0 : 0
            totalCommits += count

            if (d === 0 && cur.getUTCMonth() !== lastMonth) {
                lastMonth = cur.getUTCMonth()
                monthLabels.push({
                    label: cur.toLocaleDateString('en-US', {
                        month: 'short',
                        timeZone: 'UTC',
                    }),
                    weekIndex: w,
                })
            }

            week.push({
                date: key,
                count,
                level: inRange ? getLevel(count) : 0,
                inRange,
            })
        }
        weeks.push(week)
    }

    return { weeks, monthLabels, totalCommits, maxCount }
}

const LANGUAGE_COLORS: Record<string, string> = {
    TypeScript: '#26a641',
    JavaScript: '#b08938',
    Python: '#57534e',
    Rust: '#a16236',
    Go: '#78716c',
    CSS: '#8c7a6b',
    HTML: '#b85c38',
    Java: '#8a5a3c',
    C: '#44403c',
    'C++': '#6b5b52',
    Shell: '#68736a',
    SQL: '#917f67',
    Swift: '#bf5b3b',
    Kotlin: '#856e57',
}

export function getLanguageColor(lang: string | null | undefined): string {
    if (!lang) return '#78716c'
    return LANGUAGE_COLORS[lang] || '#a8a29e'
}

export function buildLanguageBreakdown(repos: GitHubRepo[]) {
    const counts: Record<string, number> = {}
    for (const r of repos) {
        if (!r.language) continue
        counts[r.language] = (counts[r.language] || 0) + 1
    }
    const total = Object.values(counts).reduce((a, b) => a + b, 0)
    return Object.entries(counts)
        .map(([name, value]) => ({
            name,
            value,
            percent: total > 0 ? Math.round((value / total) * 100) : 0,
            color: getLanguageColor(name),
        }))
        .sort((a, b) => b.value - a.value)
}

export function buildRepoBreakdown(
    commits: GitHubCommit[],
    repos: GitHubRepo[],
    days?: number,
    referenceDate: Date = new Date()
) {
    const cutoff = days
        ? referenceDate.getTime() - days * 86400000
        : 0

    const repoMeta = new Map(repos.map((r) => [r.name, r]))
    const counts: Record<string, { repo: string; owner: string; count: number; language: string | null; stars: number }> = {}

    for (const c of commits) {
        const ts = new Date(c.commit.author.date).getTime()
        if (days && ts < cutoff) continue
        const repoName = c.repoName || 'other'
        if (!counts[repoName]) {
            const meta = repoMeta.get(repoName)
            counts[repoName] = {
                repo: repoName,
                owner: c.repoOwner || meta?.full_name.split('/')[0] || '',
                count: 0,
                language: c.language ?? meta?.language ?? null,
                stars: meta?.stargazers_count ?? 0,
            }
        }
        counts[repoName].count++
    }

    return Object.values(counts).sort((a, b) => b.count - a.count)
}
