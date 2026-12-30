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
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Peak Days Bar Chart */}
            <div className="card-surface p-5">
                <div className="mb-4">
                    <h2 className="text-sm font-bold text-[var(--text-primary)]">
                        Peak Coding Days
                    </h2>
                    <p className="text-xs text-[var(--text-muted)] mt-0.5">
                        Strongest days of the week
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
                                tick={{
                                    fontSize: 11,
                                    fill: 'var(--text-muted)',
                                }}
                                tickLine={false}
                                axisLine={false}
                            />
                            <YAxis
                                allowDecimals={false}
                                tick={{
                                    fontSize: 11,
                                    fill: 'var(--text-muted)',
                                }}
                                tickLine={false}
                                axisLine={false}
                            />
                            <Tooltip
                                cursor={{ fill: 'rgba(120,113,108,0.08)' }}
                                content={({ active, payload }) => {
                                    if (!active || !payload?.length) return null
                                    const d = payload[0].payload as {
                                        day: string
                                        count: number
                                    }
                                    return (
                                        <div className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-1.5 shadow-sm text-xs">
                                            <p className="font-semibold text-[var(--text-primary)]">
                                                {d.day}
                                            </p>
                                            <p className="font-mono tabular-nums text-[var(--accent)] font-bold">
                                                {d.count} commits
                                            </p>
                                        </div>
                                    )
                                }}
                            />
                            <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                                {streakStats.dayOfWeek.map((entry) => (
                                    <Cell
                                        key={entry.short}
                                        fill={
                                            entry.count === peakDayCount &&
                                            peakDayCount > 0
                                                ? 'var(--accent)'
                                                : 'var(--chart-secondary)'
                                        }
                                        fillOpacity={
                                            entry.count === peakDayCount &&
                                            peakDayCount > 0
                                                ? 1
                                                : 0.4
                                        }
                                    />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Language Mix */}
            <div className="card-surface p-5 flex flex-col justify-between">
                <div>
                    <h2 className="text-sm font-bold text-[var(--text-primary)]">
                        Language Mix
                    </h2>
                    <p className="text-xs text-[var(--text-muted)] mt-0.5">
                        Across {repos.length} repositories
                    </p>
                </div>

                {languages.length === 0 ? (
                    <p className="text-xs text-[var(--text-muted)] py-10 text-center">
                        No language metadata found.
                    </p>
                ) : (
                    <div className="space-y-4 mt-4">
                        <div className="h-2.5 w-full rounded-full overflow-hidden flex bg-[var(--bg-surface-muted)]">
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

                        <div className="grid grid-cols-2 gap-x-4 gap-y-2">
                            {languages.map((lang) => (
                                <div
                                    key={lang.name}
                                    className="flex items-center justify-between text-xs"
                                >
                                    <span className="flex items-center gap-2 text-[var(--text-secondary)] font-medium truncate">
                                        <span
                                            className="w-2 h-2 rounded-full shrink-0"
                                            style={{
                                                backgroundColor: lang.color,
                                            }}
                                        />
                                        {lang.name}
                                    </span>
                                    <span className="font-mono tabular-nums font-semibold text-[var(--text-primary)]">
                                        {lang.percent}%
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* Commits by Repository */}
            <div className="lg:col-span-2 card-surface p-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                    <div>
                        <h2 className="text-sm font-bold text-[var(--text-primary)]">
                            Repository Leaderboard
                        </h2>
                        <p className="text-xs text-[var(--text-muted)] mt-0.5">
                            Commits across active repositories
                        </p>
                    </div>

                    <div className="flex items-center gap-0.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] p-0.5 self-start">
                        {WINDOWS.map((w) => (
                            <button
                                key={w.label}
                                type="button"
                                onClick={() => setRepoDays(w.days)}
                                className={`px-2.5 py-1 rounded text-xs font-mono font-semibold transition cursor-pointer ${
                                    repoDays === w.days
                                        ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-subtle)]'
                                        : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                                }`}
                            >
                                {w.label}
                            </button>
                        ))}
                    </div>
                </div>

                {repoBreakdown.length === 0 ? (
                    <p className="text-xs text-[var(--text-muted)] py-8 text-center">
                        No commits logged in this window.
                    </p>
                ) : (
                    <div className="space-y-3">
                        {repoBreakdown.slice(0, 7).map((r, idx) => (
                            <div key={r.repo} className="space-y-1.5">
                                <div className="flex items-center justify-between gap-3 text-xs">
                                    <div className="flex items-center gap-2 min-w-0">
                                        <span className="font-mono text-[11px] text-[var(--text-muted)] w-5 shrink-0">
                                            {String(idx + 1).padStart(2, '0')}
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
                                        <span className="font-semibold text-[var(--text-primary)] truncate">
                                            {r.repo}
                                        </span>
                                        {r.language && (
                                            <span className="hidden sm:inline text-[11px] text-[var(--text-muted)]">
                                                {r.language}
                                            </span>
                                        )}
                                    </div>
                                    <div className="flex items-center gap-3 shrink-0">
                                        {r.stars > 0 && (
                                            <span className="hidden sm:inline-flex items-center gap-1 text-[11px] text-[var(--text-muted)] font-mono tabular-nums">
                                                <Star className="w-3 h-3" />
                                                {r.stars}
                                            </span>
                                        )}
                                        <span className="font-mono tabular-nums font-bold text-[var(--text-primary)] w-20 text-right">
                                            {r.count}{' '}
                                            <span className="text-[var(--text-muted)] font-normal">
                                                {r.count === 1
                                                    ? 'commit'
                                                    : 'commits'}
                                            </span>
                                        </span>
                                    </div>
                                </div>
                                <div className="h-1.5 w-full rounded-full bg-[var(--bg-surface-muted)] overflow-hidden">
                                    <div
                                        className="h-full rounded-full transition-all duration-500"
                                        style={{
                                            width: `${Math.max(4, Math.round((r.count / maxRepoCommits) * 100))}%`,
                                            backgroundColor:
                                                idx === 0
                                                    ? 'var(--accent)'
                                                    : getLanguageColor(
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
