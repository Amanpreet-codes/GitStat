'use client'

import { useMemo, useState } from 'react'
import {
    Area,
    AreaChart,
    CartesianGrid,
    Line,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts'
import { GitHubCommit } from '@/app/lib/github'
import { buildDailySeries } from '@/app/lib/chart'

const RANGES = [
    { label: '7D', days: 7 },
    { label: '30D', days: 30 },
    { label: '90D', days: 90 },
    { label: '180D', days: 180 },
]

export default function CommitsLineChart({
    commits,
}: {
    commits: GitHubCommit[]
}) {
    const [days, setDays] = useState(30)
    const [showAvg, setShowAvg] = useState(true)

    const series = useMemo(
        () => buildDailySeries(commits, days),
        [commits, days]
    )

    const totalInRange = useMemo(
        () => series.reduce((sum, p) => sum + p.count, 0),
        [series]
    )

    const avgPerDay = (totalInRange / days).toFixed(1)

    return (
        <div className="card-surface p-5 sm:p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
                <div>
                    <h2 className="text-sm font-bold text-[var(--text-primary)]">
                        Commit Volume
                    </h2>
                    <p className="text-xs text-[var(--text-muted)] mt-0.5 tabular-nums">
                        <span className="font-mono font-semibold text-[var(--text-primary)]">
                            {totalInRange}
                        </span>{' '}
                        commits ·{' '}
                        <span className="font-mono font-semibold text-[var(--accent)]">
                            {avgPerDay}/day
                        </span>{' '}
                        average
                    </p>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                    <button
                        type="button"
                        onClick={() => setShowAvg((v) => !v)}
                        className={`px-2.5 py-1 rounded-md text-xs font-mono font-medium border transition cursor-pointer ${
                            showAvg
                                ? 'border-[var(--border-strong)] bg-[var(--bg-surface-muted)] text-[var(--text-primary)]'
                                : 'border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                        }`}
                    >
                        7d avg
                    </button>

                    <div className="flex items-center gap-0.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] p-0.5">
                        {RANGES.map((r) => (
                            <button
                                key={r.days}
                                type="button"
                                onClick={() => setDays(r.days)}
                                className={`px-2.5 py-1 rounded text-xs font-mono font-semibold transition cursor-pointer ${
                                    days === r.days
                                        ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-subtle)]'
                                        : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                                }`}
                            >
                                {r.label}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {series.length === 0 ? (
                <div className="flex items-center justify-center h-64 text-sm text-[var(--text-muted)]">
                    No commit data available
                </div>
            ) : (
                <div className="w-full h-64 sm:h-72">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart
                            data={series}
                            margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
                        >
                            <CartesianGrid
                                strokeDasharray="3 3"
                                vertical={false}
                                stroke="var(--chart-grid)"
                            />
                            <XAxis
                                dataKey="label"
                                tick={{
                                    fontSize: 11,
                                    fill: 'var(--text-muted)',
                                }}
                                tickLine={false}
                                axisLine={false}
                                minTickGap={24}
                            />
                            <YAxis
                                tick={{
                                    fontSize: 11,
                                    fill: 'var(--text-muted)',
                                }}
                                allowDecimals={false}
                                tickLine={false}
                                axisLine={false}
                            />
                            <Tooltip
                                content={({ active, payload }) => {
                                    if (!active || !payload?.length) return null
                                    const pt = payload[0].payload as {
                                        label: string
                                        count: number
                                        avg7: number
                                    }
                                    return (
                                        <div className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-xs shadow-sm">
                                            <p className="font-semibold text-[var(--text-primary)] mb-1">
                                                {pt.label}
                                            </p>
                                            <p className="flex items-center justify-between gap-4 text-[var(--text-secondary)]">
                                                <span>Commits</span>
                                                <span className="font-mono font-bold tabular-nums text-[var(--accent)]">
                                                    {pt.count}
                                                </span>
                                            </p>
                                            {showAvg && (
                                                <p className="flex items-center justify-between gap-4 text-[var(--text-secondary)] mt-0.5">
                                                    <span>7d avg</span>
                                                    <span className="font-mono font-bold tabular-nums text-[var(--text-primary)]">
                                                        {pt.avg7}
                                                    </span>
                                                </p>
                                            )}
                                        </div>
                                    )
                                }}
                            />
                            <Area
                                type="monotone"
                                dataKey="count"
                                stroke="var(--accent)"
                                strokeWidth={2}
                                fill="var(--accent)"
                                fillOpacity={0.08}
                                activeDot={{
                                    r: 4,
                                    strokeWidth: 0,
                                    fill: 'var(--accent)',
                                }}
                            />
                            {showAvg && (
                                <Line
                                    type="monotone"
                                    dataKey="avg7"
                                    stroke="var(--chart-secondary)"
                                    strokeWidth={1.5}
                                    strokeDasharray="4 4"
                                    dot={false}
                                />
                            )}
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            )}
        </div>
    )
}
