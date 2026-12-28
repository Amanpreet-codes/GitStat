'use client'

import { useMemo, useState } from 'react'
import {
    Bar,
    BarChart,
    Cell,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts'
import { Star } from 'lucide-react'
import { GitHubCommit, GitHubRepo } from '@/app/lib/github'
import {
    buildLanguageBreakdown,
    buildRepoBreakdown,
    getLanguageColor,
} from '@/app/lib/chart'
import { StreakStats } from '@/app/lib/streaks'

const WINDOWS = [
    { label: '7d', days: 7 },
    { label: '30d', days: 30 },
    { label: '90d', days: 90 },
    { label: 'All', days: undefined },
]

export default function InsightsChartsCard({
    commits,
    repos,
    streakStats,
}: {
    commits: GitHubCommit[]
    repos: GitHubRepo[]
    streakStats: StreakStats
}) {
    const [repoDays, setRepoDays] = useState<number | undefined>(30)

    const peakDayCount = useMemo(
        () => Math.max(0, ...streakStats.dayOfWeek.map((d) => d.count)),
        [streakStats.dayOfWeek]
    )

    const languages = useMemo(() => buildLanguageBreakdown(repos), [repos])

    const repoBreakdown = useMemo(
        () => buildRepoBreakdown(commits, repos, repoDays),
        [commits, repos, repoDays]
    )

    const maxRepoCommits = Math.max(1, ...repoBreakdown.map((r) => r.count))

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Peak Days Bar Chart */}
            <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 shadow-sm">
                <div className="mb-4">
                    <h2 className="text-base font-bold text-zinc-900 dark:text-white">
                        Peak Coding Days
                    </h2>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                        Which days of the week you push the hardest
                    </p>
                </div>

                <div className="h-52 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                            data={streakStats.dayOfWeek}
                            margin={{ top: 8, right: 4, left: -24, bottom: 0 }}
                        >
                            <XAxis
                                dataKey="short"
                                tick={{ fontSize: 11, fill: 'currentColor' }}
                                tickLine={false}
                                axisLine={false}
                                className="text-zinc-500 dark:text-zinc-400"
                            />
                            <YAxis
                                allowDecimals={false}
                                tick={{ fontSize: 11, fill: 'currentColor' }}
                                tickLine={false}
                                axisLine={false}
                                className="text-zinc-500 dark:text-zinc-400"
                            />
                            <Tooltip
                                cursor={{ fill: 'rgba(113,113,122,0.08)' }}
                                content={({ active, payload }) => {
                                    if (!active || !payload?.length) return null
                                    const d = payload[0].payload as {
                                        day: string
                                        count: number
                                    }
                                    return (
                                        <div className="rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-1.5 shadow-lg text-xs">
                                            <p className="font-semibold text-zinc-900 dark:text-white">
                                                {d.day}
                                            </p>
                                            <p className="font-mono text-emerald-600 dark:text-emerald-400 font-bold">
                                                {d.count} commits
                                            </p>
                                        </div>
                                    )
                                }}
                            />
                            <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                                {streakStats.dayOfWeek.map((entry) => (
                                    <Cell
                                        key={entry.short}
                                        fill={
                                            entry.count === peakDayCount &&
                                            peakDayCount > 0
                                                ? '#10b981'
                                                : '#64748b'
                                        }
                                        fillOpacity={
                                            entry.count === peakDayCount &&
                                            peakDayCount > 0
                                                ? 1
                                                : 0.45
                                        }
                                    />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Language Mix */}
            <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 shadow-sm flex flex-col justify-between">
                <div>
                    <h2 className="text-base font-bold text-zinc-900 dark:text-white">
                        Language Mix
                    </h2>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                        Primary languages across {repos.length} repositories
                    </p>
                </div>

                {languages.length === 0 ? (
                    <p className="text-sm text-zinc-500 dark:text-zinc-400 py-10 text-center">
                        No language metadata found.
                    </p>
                ) : (
                    <div className="space-y-4 mt-4">
                        {/* Stacked bar */}
                        <div className="h-3 w-full rounded-full overflow-hidden flex bg-zinc-100 dark:bg-zinc-800">
                            {languages.map((lang) => (
                                <div
                                    key={lang.name}
                                    style={{
                                        width: `${Math.max(lang.percent, 2)}%`,
                                        backgroundColor: lang.color,
                                    }}
                                    title={`${lang.name}: ${lang.percent}%`}
                                />
                            ))}
                        </div>

                        <div className="grid grid-cols-2 gap-x-4 gap-y-2.5">
                            {languages.map((lang) => (
                                <div
                                    key={lang.name}
                                    className="flex items-center justify-between text-xs"
                                >
                                    <span className="flex items-center gap-2 text-zinc-700 dark:text-zinc-300 font-medium truncate">
                                        <span
                                            className="w-2.5 h-2.5 rounded-full shrink-0"
                                            style={{
                                                backgroundColor: lang.color,
                                            }}
                                        />
                                        {lang.name}
                                    </span>
                                    <span className="font-mono font-semibold text-zinc-500 dark:text-zinc-400">
                                        {lang.percent}%
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* Commits by Repository */}
            <div className="lg:col-span-2 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                    <div>
                        <h2 className="text-base font-bold text-zinc-900 dark:text-white">
                            Repository Leaderboard
                        </h2>
                        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                            Commits distributed across your active repos
                        </p>
                    </div>

                    <div className="flex items-center gap-0.5 rounded-lg bg-zinc-100 dark:bg-zinc-800 p-0.5 self-start">
                        {WINDOWS.map((w) => (
                            <button
                                key={w.label}
                                type="button"
                                onClick={() => setRepoDays(w.days)}
                                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition cursor-pointer ${
                                    repoDays === w.days
                                        ? 'bg-white dark:bg-zinc-950 text-zinc-900 dark:text-white shadow-xs'
                                        : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
                                }`}
                            >
                                {w.label}
                            </button>
                        ))}
                    </div>
                </div>

                {repoBreakdown.length === 0 ? (
                    <p className="text-sm text-zinc-500 dark:text-zinc-400 py-8 text-center">
                        No commits logged in this window.
                    </p>
                ) : (
                    <div className="space-y-3">
                        {repoBreakdown.slice(0, 7).map((r, idx) => (
                            <div key={r.repo} className="space-y-1.5">
                                <div className="flex items-center justify-between gap-3 text-xs">
                                    <div className="flex items-center gap-2 min-w-0">
                                        <span className="font-mono text-[11px] text-zinc-400 w-4 shrink-0">
                                            #{idx + 1}
                                        </span>
                                        <span
                                            className="w-2 h-2 rounded-full shrink-0"
                                            style={{
                                                backgroundColor:
                                                    getLanguageColor(
                                                        r.language
                                                    ),
                                            }}
                                        />
                                        <span className="font-semibold text-zinc-900 dark:text-white truncate">
                                            {r.repo}
                                        </span>
                                        {r.language && (
                                            <span className="hidden sm:inline text-[11px] text-zinc-400">
                                                {r.language}
                                            </span>
                                        )}
                                    </div>
                                    <div className="flex items-center gap-3 shrink-0">
                                        {r.stars > 0 && (
                                            <span className="hidden sm:inline-flex items-center gap-1 text-[11px] text-zinc-400 font-mono">
                                                <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                                                {r.stars}
                                            </span>
                                        )}
                                        <span className="font-mono font-bold text-zinc-900 dark:text-white w-16 text-right">
                                            {r.count}{' '}
                                            <span className="text-zinc-400 font-normal">
                                                {r.count === 1
                                                    ? 'commit'
                                                    : 'commits'}
                                            </span>
                                        </span>
                                    </div>
                                </div>
                                <div className="h-2 w-full rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
                                    <div
                                        className="h-full rounded-full transition-all duration-500"
                                        style={{
                                            width: `${Math.max(4, Math.round((r.count / maxRepoCommits) * 100))}%`,
                                            backgroundColor: getLanguageColor(
                                                r.language
                                            ),
                                        }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}
