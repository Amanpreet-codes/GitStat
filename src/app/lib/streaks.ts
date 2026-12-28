import { GitHubCommit } from './github'

export function toDateKey(input: string | Date): string {
    const d = typeof input === 'string' ? new Date(input) : input
    return d.toISOString().split('T')[0]
}

export interface StreakStats {
    currentStreak: number
    longestStreak: number
    totalDays: number
    days: string[]
    committedToday: boolean
    commitsToday: number
    streakAtRisk: boolean
    lastCommitDate: string | null
    currentWeekCommits: number
    previousWeekCommits: number
    currentMonthCommits: number
    previousMonthCommits: number
    bestDay: { date: string; count: number } | null
    bestWeek: { label: string; count: number } | null
    dayOfWeek: { day: string; short: string; count: number }[]
    weekendCommits: number
    lateNightCommits: number
    earlyBirdCommits: number
    streakShields: number
    averagePerActiveDay: number
}

const DAY_NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const DAY_FULL = [
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
    'Sunday',
]

function addDays(dateStr: string, offset: number): string {
    const d = new Date(`${dateStr}T00:00:00Z`)
    d.setUTCDate(d.getUTCDate() + offset)
    return d.toISOString().split('T')[0]
}

function getMondayKey(dateStr: string): string {
    const d = new Date(`${dateStr}T00:00:00Z`)
    const dow = d.getUTCDay() // 0 = Sun
    const diff = dow === 0 ? -6 : 1 - dow
    d.setUTCDate(d.getUTCDate() + diff)
    return d.toISOString().split('T')[0]
}

export function calculateStreaks(
    commits: GitHubCommit[],
    referenceDate: Date = new Date()
): StreakStats {
    const dayCounts: Record<string, number> = {}
    const dowCounts = [0, 0, 0, 0, 0, 0, 0] // Mon..Sun
    let weekendCommits = 0
    let lateNightCommits = 0
    let earlyBirdCommits = 0

    for (const c of commits) {
        const dt = new Date(c.commit.author.date)
        if (Number.isNaN(dt.getTime())) continue
        const key = toDateKey(dt)
        dayCounts[key] = (dayCounts[key] || 0) + 1

        const jsDay = dt.getUTCDay() // 0 Sun..6 Sat
        const monIdx = jsDay === 0 ? 6 : jsDay - 1
        dowCounts[monIdx]++
        if (jsDay === 0 || jsDay === 6) weekendCommits++

        const hour = dt.getHours()
        if (hour >= 22 || hour < 4) lateNightCommits++
        if (hour >= 5 && hour < 9) earlyBirdCommits++
    }

    const days = Object.keys(dayCounts).sort()
    const todayKey = toDateKey(referenceDate)
    const yesterdayKey = addDays(todayKey, -1)

    if (days.length === 0) {
        return {
            currentStreak: 0,
            longestStreak: 0,
            totalDays: 0,
            days: [],
            committedToday: false,
            commitsToday: 0,
            streakAtRisk: false,
            lastCommitDate: null,
            currentWeekCommits: 0,
            previousWeekCommits: 0,
            currentMonthCommits: 0,
            previousMonthCommits: 0,
            bestDay: null,
            bestWeek: null,
            dayOfWeek: DAY_NAMES.map((short, idx) => ({
                day: DAY_FULL[idx],
                short,
                count: 0,
            })),
            weekendCommits: 0,
            lateNightCommits: 0,
            earlyBirdCommits: 0,
            streakShields: 0,
            averagePerActiveDay: 0,
        }
    }

    // Compute longest streak
    let longestStreak = 1
    let run = 1
    for (let i = 1; i < days.length; i++) {
        const prev = new Date(`${days[i - 1]}T00:00:00Z`).getTime()
        const curr = new Date(`${days[i]}T00:00:00Z`).getTime()
        const diffDays = Math.round((curr - prev) / 86400000)
        if (diffDays === 1) {
            run++
            if (run > longestStreak) longestStreak = run
        } else {
            run = 1
        }
    }

    // Compute current streak backwards from today or yesterday
    const daySet = new Set(days)
    const committedToday = daySet.has(todayKey)
    const commitsToday = dayCounts[todayKey] || 0

    let currentStreak = 0
    if (committedToday || daySet.has(yesterdayKey)) {
        let cursor = committedToday ? todayKey : yesterdayKey
        while (daySet.has(cursor)) {
            currentStreak++
            cursor = addDays(cursor, -1)
        }
    }

    const streakAtRisk = !committedToday && currentStreak > 0

    // Best day PR
    let bestDay: { date: string; count: number } | null = null
    for (const [date, count] of Object.entries(dayCounts)) {
        if (!bestDay || count > bestDay.count) {
            bestDay = { date, count }
        }
    }

    // Weekly buckets for best week PR
    const weekBuckets: Record<string, number> = {}
    for (const [date, count] of Object.entries(dayCounts)) {
        const wk = getMondayKey(date)
        weekBuckets[wk] = (weekBuckets[wk] || 0) + count
    }
    let bestWeek: { label: string; count: number } | null = null
    for (const [wk, count] of Object.entries(weekBuckets)) {
        if (!bestWeek || count > bestWeek.count) {
            const label = new Date(`${wk}T00:00:00Z`).toLocaleDateString(
                'en-US',
                { month: 'short', day: 'numeric', timeZone: 'UTC' }
            )
            bestWeek = { label: `Week of ${label}`, count }
        }
    }

    // Rolling 7d vs prev 7d, 30d vs prev 30d
    let currentWeekCommits = 0
    let previousWeekCommits = 0
    let currentMonthCommits = 0
    let previousMonthCommits = 0

    const refMs = new Date(`${todayKey}T23:59:59Z`).getTime()
    for (const [date, count] of Object.entries(dayCounts)) {
        const ms = new Date(`${date}T12:00:00Z`).getTime()
        const ageDays = (refMs - ms) / 86400000
        if (ageDays < 0) continue
        if (ageDays < 7) currentWeekCommits += count
        else if (ageDays < 14) previousWeekCommits += count

        if (ageDays < 30) currentMonthCommits += count
        else if (ageDays < 60) previousMonthCommits += count
    }

    // Rest-day streak shields earned every 7 days of current streak (max 3)
    const streakShields = Math.min(3, Math.floor(currentStreak / 7))
    const totalCommitsCount = Object.values(dayCounts).reduce(
        (sum, n) => sum + n,
        0
    )

    return {
        currentStreak,
        longestStreak,
        totalDays: days.length,
        days,
        committedToday,
        commitsToday,
        streakAtRisk,
        lastCommitDate: days[days.length - 1],
        currentWeekCommits,
        previousWeekCommits,
        currentMonthCommits,
        previousMonthCommits,
        bestDay,
        bestWeek,
        dayOfWeek: DAY_NAMES.map((short, idx) => ({
            day: DAY_FULL[idx],
            short,
            count: dowCounts[idx],
        })),
        weekendCommits,
        lateNightCommits,
        earlyBirdCommits,
        streakShields,
        averagePerActiveDay:
            days.length > 0
                ? Math.round((totalCommitsCount / days.length) * 10) / 10
                : 0,
    }
}
