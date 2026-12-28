'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import {
    Activity,
    ArrowDownRight,
    ArrowUpRight,
    BarChart3,
    Flame,
    FolderGit2,
    Plus,
    RotateCcw,
    Sparkles,
    Trophy,
    Zap,
} from 'lucide-react'
import { DashboardPayload, GitHubCommit } from '@/app/lib/github'
import { calculateStreaks } from '@/app/lib/streaks'
import { computeAchievements } from '@/app/lib/achievements'
import { calculateRank } from '@/app/lib/ranks'
import ProfileCard from './ProfileCard'
import RankCard from './RankCard'
import GoalsCard from './GoalsCard'
import StreakReminderBanner from './StreakReminderBanner'
import HeatmapCard from './HeatmapCard'
import CommitsLineChart from './CommitsLineChart'
import PersonalRecordsCard from './PersonalRecordsCard'
import InsightsChartsCard from './InsightsChartsCard'
import AchievementsCard from './AchievementsCard'
import RecentActivityCard from './RecentActivityCard'
import GitHubIcon from '@/components/GitHubIcon'

type TabKey = 'overview' | 'charts' | 'achievements' | 'activity'

const SIMULATED_MESSAGES = [
    'feat: polish streak break countdown banner',
    'fix: dark mode chart tooltip contrast',
    'refactor: extract goal progress evaluator',
    'feat: add weekly PR summary metric',
    'perf: cache commit aggregation per range',
]

function pctDelta(current: number, previous: number): number | null {
    if (previous === 0) return current > 0 ? 100 : null
    return Math.round(((current - previous) / previous) * 100)
}

export default function DashboardClient({
    initialData,
    oauthConfigured,
}: {
    initialData: DashboardPayload
    oauthConfigured: boolean
}) {
    const [extraCommits, setExtraCommits] = useState<GitHubCommit[]>([])
    const [activeTab, setActiveTab] = useState<TabKey>('overview')
    const [toast, setToast] = useState<string | null>(null)

    const isDemo = initialData.mode === 'demo'

    const allCommits = useMemo(() => {
        if (extraCommits.length === 0) return initialData.commits
        return [...extraCommits, ...initialData.commits].sort(
            (a, b) =>
                new Date(b.commit.author.date).getTime() -
                new Date(a.commit.author.date).getTime()
        )
    }, [initialData.commits, extraCommits])

    const streakStats = useMemo(
        () => calculateStreaks(allCommits),
        [allCommits]
    )

    const totalStars = useMemo(
        () =>
            initialData.repos.reduce(
                (sum, r) => sum + (r.stargazers_count || 0),
                0
            ),
        [initialData.repos]
    )

    const languagesCount = useMemo(
        () =>
            new Set(initialData.repos.map((r) => r.language).filter(Boolean))
                .size,
        [initialData.repos]
    )

    const achievements = useMemo(
        () =>
            computeAchievements({
                totalCommits: allCommits.length,
                currentStreak: streakStats.currentStreak,
                longestStreak: streakStats.longestStreak,
                repos: initialData.repos.length,
                activeDays: streakStats.totalDays,
                totalStars,
                languages: languagesCount,
                bestDayCommits: streakStats.bestDay?.count ?? 0,
                weekendCommits: streakStats.weekendCommits,
                lateNightCommits: streakStats.lateNightCommits,
                earlyBirdCommits: streakStats.earlyBirdCommits,
            }),
        [allCommits.length, streakStats, initialData.repos.length, totalStars, languagesCount]
    )

    const rank = useMemo(
        () =>
            calculateRank({
                totalCommits: allCommits.length,
                streakStats,
                achievements,
                repoCount: initialData.repos.length,
                totalStars,
            }),
        [allCommits.length, streakStats, achievements, initialData.repos.length, totalStars]
    )

    const handleSimulateCommit = () => {
        const repo = initialData.repos[0]
        const msg =
            SIMULATED_MESSAGES[extraCommits.length % SIMULATED_MESSAGES.length]
        const sha = `demo${Date.now().toString(16)}${extraCommits.length}`
        const fake: GitHubCommit = {
            sha,
            commit: {
                message: msg,
                author: {
                    name: initialData.user.name || initialData.user.login,
                    date: new Date().toISOString(),
                },
            },
            html_url: `https://github.com/${repo?.full_name || 'alexdev/gitstat-web'}`,
            author: {
                login: initialData.user.login,
                avatar_url: initialData.user.avatar_url,
            },
            repoName: repo?.name || 'gitstat-web',
            repoOwner: initialData.user.login,
            language: repo?.language || 'TypeScript',
        }
        setExtraCommits((prev) => [fake, ...prev])
        setToast(
            extraCommits.length === 0
                ? 'Commit logged! +10 XP and your streak is now locked in!'
                : `Commit logged! +10 XP (${extraCommits.length + 1} demo reps today)`
        )
        setTimeout(() => setToast(null), 3200)
    }

    const handleResetDemo = () => {
        setExtraCommits([])
        setToast('Demo reset to streak-at-risk state.')
        setTimeout(() => setToast(null), 2200)
    }

    const weekDelta = pctDelta(
        streakStats.currentWeekCommits,
        streakStats.previousWeekCommits
    )
    const monthDelta = pctDelta(
        streakStats.currentMonthCommits,
        streakStats.previousMonthCommits
    )
    const unlockedCount = achievements.filter((a) => a.unlocked).length

    const tabs: {
        key: TabKey
        label: string
        icon: React.ComponentType<{ className?: string }>
    }[] = [
        { key: 'overview', label: 'Overview', icon: Sparkles },
        { key: 'charts', label: 'Charts & Repos', icon: BarChart3 },
        { key: 'achievements', label: 'Achievements', icon: Trophy },
        { key: 'activity', label: 'Session Log', icon: Activity },
    ]

    return (
        <div className="min-h-[calc(100vh-4rem)] bg-[var(--bg-canvas)] py-6 sm:py-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
                {/* Demo mode ribbon */}
                {isDemo && (
                    <div className="rounded-2xl border border-indigo-500/25 bg-indigo-500/10 px-4 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                        <div className="flex items-center gap-2 text-xs text-indigo-900 dark:text-indigo-200">
                            <span className="px-2 py-0.5 rounded-full bg-indigo-600 text-white text-[10px] font-bold uppercase tracking-wider shrink-0">
                                Demo Mode
                            </span>
                            <span>
                                Exploring interactive sample data for{' '}
                                <strong className="font-mono">
                                    @{initialData.user.login}
                                </strong>
                                . Try logging a commit to watch streaks, XP &
                                goals update live!
                            </span>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                            <button
                                type="button"
                                onClick={handleSimulateCommit}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition cursor-pointer"
                            >
                                <Plus className="w-3.5 h-3.5" />
                                +1 Commit
                            </button>
                            {extraCommits.length > 0 && (
                                <button
                                    type="button"
                                    onClick={handleResetDemo}
                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-indigo-500/30 bg-white/70 dark:bg-zinc-900/70 text-indigo-900 dark:text-indigo-200 text-xs font-medium hover:bg-white dark:hover:bg-zinc-900 transition cursor-pointer"
                                >
                                    <RotateCcw className="w-3 h-3" />
                                    Reset
                                </button>
                            )}
                            <Link
                                href="/signin"
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white text-xs font-semibold hover:bg-zinc-50 dark:hover:bg-zinc-800 transition"
                            >
                                <GitHubIcon className="w-3 h-3" />
                                {oauthConfigured ? 'Sign In' : 'Connect'}
                            </Link>
                        </div>
                    </div>
                )}

                {/* Toast feedback */}
                {toast && (
                    <div className="fixed bottom-5 right-5 z-50 rounded-xl border border-emerald-500/40 bg-zinc-900 text-white px-4 py-2.5 shadow-2xl text-xs font-semibold flex items-center gap-2">
                        <Zap className="w-4 h-4 text-emerald-400" />
                        {toast}
                    </div>
                )}

                {/* Top heading */}
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                    <div>
                        <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-zinc-900 dark:text-white">
                            Welcome back,{' '}
                            {initialData.user.name?.split(' ')[0] ??
                                initialData.user.login}
                        </h1>
                        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
                            Your GitHub training log, streaks, rank progress &
                            repository analytics.
                        </p>
                    </div>

                    {/* Tabs */}
                    <div className="flex items-center gap-1 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-1 overflow-x-auto max-w-full">
                        {tabs.map((t) => {
                            const Icon = t.icon
                            const active = activeTab === t.key
                            return (
                                <button
                                    key={t.key}
                                    type="button"
                                    onClick={() => setActiveTab(t.key)}
                                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                                        active
                                            ? 'bg-emerald-600 dark:bg-emerald-500 text-white dark:text-zinc-950 shadow-xs'
                                            : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800'
                                    }`}
                                >
                                    <Icon className="w-3.5 h-3.5" />
                                    {t.label}
                                </button>
                            )
                        })}
                    </div>
                </div>

                {/* Streak Reminder Banner */}
                <StreakReminderBanner
                    streakStats={streakStats}
                    isDemo={isDemo}
                    onSimulateCommit={handleSimulateCommit}
                />

                {/* Main Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    {/* Sidebar */}
                    <aside className="lg:col-span-4 xl:col-span-3 space-y-5 lg:sticky lg:top-22">
                        <ProfileCard
                            user={initialData.user}
                            repoCount={initialData.repos.length}
                            totalStars={totalStars}
                        />
                        <RankCard rank={rank} />
                        <GoalsCard streakStats={streakStats} />
                    </aside>

                    {/* Content */}
                    <section className="lg:col-span-8 xl:col-span-9 space-y-5 min-w-0">
                        {/* KPI Row */}
                        <div className="grid grid-cols-2 xl:grid-cols-4 gap-3.5">
                            <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 shadow-sm">
                                <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400 mb-2">
                                    <span className="font-medium">
                                        Current Streak
                                    </span>
                                    <Flame className="w-4 h-4 text-orange-500" />
                                </div>
                                <p className="text-3xl font-black font-mono tracking-tight text-zinc-900 dark:text-white">
                                    {streakStats.currentStreak}
                                    <span className="text-base font-semibold text-zinc-400 ml-1">
                                        d
                                    </span>
                                </p>
                                <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-1">
                                    Best: {streakStats.longestStreak} days
                                </p>
                            </div>

                            <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 shadow-sm">
                                <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400 mb-2">
                                    <span className="font-medium">
                                        Last 7 Days
                                    </span>
                                    <Zap className="w-4 h-4 text-emerald-500" />
                                </div>
                                <p className="text-3xl font-black font-mono tracking-tight text-zinc-900 dark:text-white">
                                    {streakStats.currentWeekCommits}
                                </p>
                                <p className="text-[11px] mt-1 flex items-center gap-1">
                                    {weekDelta !== null ? (
                                        <span
                                            className={`inline-flex items-center font-mono font-semibold ${
                                                weekDelta >= 0
                                                    ? 'text-emerald-600 dark:text-emerald-400'
                                                    : 'text-rose-500'
                                            }`}
                                        >
                                            {weekDelta >= 0 ? (
                                                <ArrowUpRight className="w-3 h-3" />
                                            ) : (
                                                <ArrowDownRight className="w-3 h-3" />
                                            )}
                                            {Math.abs(weekDelta)}%
                                        </span>
                                    ) : null}
                                    <span className="text-zinc-500 dark:text-zinc-400">
                                        vs prev 7d
                                    </span>
                                </p>
                            </div>

                            <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 shadow-sm">
                                <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400 mb-2">
                                    <span className="font-medium">
                                        Last 30 Days
                                    </span>
                                    <FolderGit2 className="w-4 h-4 text-cyan-500" />
                                </div>
                                <p className="text-3xl font-black font-mono tracking-tight text-zinc-900 dark:text-white">
                                    {streakStats.currentMonthCommits}
                                </p>
                                <p className="text-[11px] mt-1 flex items-center gap-1">
                                    {monthDelta !== null ? (
                                        <span
                                            className={`inline-flex items-center font-mono font-semibold ${
                                                monthDelta >= 0
                                                    ? 'text-emerald-600 dark:text-emerald-400'
                                                    : 'text-rose-500'
                                            }`}
                                        >
                                            {monthDelta >= 0 ? (
                                                <ArrowUpRight className="w-3 h-3" />
                                            ) : (
                                                <ArrowDownRight className="w-3 h-3" />
                                            )}
                                            {Math.abs(monthDelta)}%
                                        </span>
                                    ) : null}
                                    <span className="text-zinc-500 dark:text-zinc-400">
                                        vs prev 30d
                                    </span>
                                </p>
                            </div>

                            <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 shadow-sm">
                                <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400 mb-2">
                                    <span className="font-medium">
                                        Achievements
                                    </span>
                                    <Trophy className="w-4 h-4 text-amber-500" />
                                </div>
                                <p className="text-3xl font-black font-mono tracking-tight text-zinc-900 dark:text-white">
                                    {unlockedCount}
                                    <span className="text-base font-semibold text-zinc-400">
                                        /{achievements.length}
                                    </span>
                                </p>
                                <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-1 font-mono">
                                    {rank.totalXp.toLocaleString()} total XP
                                </p>
                            </div>
                        </div>

                        {activeTab === 'overview' && (
                            <>
                                <HeatmapCard commits={allCommits} />
                                <CommitsLineChart commits={allCommits} />
                                <PersonalRecordsCard
                                    streakStats={streakStats}
                                />
                                <RecentActivityCard
                                    commits={allCommits}
                                    limit={10}
                                />
                            </>
                        )}

                        {activeTab === 'charts' && (
                            <>
                                <CommitsLineChart commits={allCommits} />
                                <InsightsChartsCard
                                    commits={allCommits}
                                    repos={initialData.repos}
                                    streakStats={streakStats}
                                />
                                <PersonalRecordsCard
                                    streakStats={streakStats}
                                />
                            </>
                        )}

                        {activeTab === 'achievements' && (
                            <AchievementsCard achievements={achievements} />
                        )}

                        {activeTab === 'activity' && (
                            <RecentActivityCard
                                commits={allCommits}
                                limit={50}
                            />
                        )}
                    </section>
                </div>
            </div>
        </div>
    )
}
