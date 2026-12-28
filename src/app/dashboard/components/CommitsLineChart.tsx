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
        <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 sm:p-6 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
                <div>
                    <h2 className="text-base font-bold text-zinc-900 dark:text-white">
                        Commit Volume Over Time
                    </h2>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                        <span className="font-mono font-semibold text-zinc-900 dark:text-white">
                            {totalInRange}
                        </span>{' '}
                        commits ·{' '}
                        <span className="font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                            {avgPerDay}/day
                        </span>{' '}
                        average
                    </p>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                    <button
                        type="button"
                        onClick={() => setShowAvg((v) => !v)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition cursor-pointer ${
                            showAvg
                                ? 'border-cyan-500/40 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300'
                                : 'border-zinc-200 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
                        }`}
                    >
                        7d Avg
                    </button>

                    <div className="flex items-center gap-0.5 rounded-lg bg-zinc-100 dark:bg-zinc-800 p-0.5">
                        {RANGES.map((r) => (
                            <button
                                key={r.days}
                                type="button"
                                onClick={() => setDays(r.days)}
                                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition cursor-pointer ${
                                    days === r.days
                                        ? 'bg-white dark:bg-zinc-950 text-zinc-900 dark:text-white shadow-xs'
                                        : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
                                }`}
                            >
                                {r.label}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {series.length === 0 ? (
                <div className="flex items-center justify-center h-64 text-sm text-zinc-500 dark:text-zinc-400">
                    No commit data available
                </div>
            ) : (
                <div className="w-full h-64 sm:h-72">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart
                            data={series}
                            margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
                        >
                            <defs>
                                <linearGradient
                                    id="gitstatAreaFill"
                                    x1="0"
                                    y1="0"
                                    x2="0"
                                    y2="1"
                                >
                                    <stop
                                        offset="5%"
                                        stopColor="#10b981"
                                        stopOpacity={0.32}
                                    />
                                    <stop
                                        offset="95%"
                                        stopColor="#10b981"
                                        stopOpacity={0.02}
                                    />
                                </linearGradient>
                            </defs>
                            <CartesianGrid
                                strokeDasharray="3 3"
                                vertical={false}
                                stroke="currentColor"
                                className="text-zinc-200 dark:text-zinc-800"
                            />
                            <XAxis
                                dataKey="label"
                                tick={{ fontSize: 11, fill: 'currentColor' }}
                                tickLine={false}
                                axisLine={false}
                                minTickGap={24}
                                className="text-zinc-500 dark:text-zinc-400"
                            />
                            <YAxis
                                tick={{ fontSize: 11, fill: 'currentColor' }}
                                allowDecimals={false}
                                tickLine={false}
                                axisLine={false}
                                className="text-zinc-500 dark:text-zinc-400"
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
                                        <div className="rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white/95 dark:bg-zinc-900/95 backdrop-blur px-3 py-2 shadow-lg text-xs">
                                            <p className="font-semibold text-zinc-900 dark:text-white mb-1">
                                                {pt.label}
                                            </p>
                                            <p className="flex items-center justify-between gap-4 text-zinc-600 dark:text-zinc-300">
                                                <span>Commits</span>
                                                <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                                                    {pt.count}
                                                </span>
                                            </p>
                                            {showAvg && (
                                                <p className="flex items-center justify-between gap-4 text-zinc-600 dark:text-zinc-300 mt-0.5">
                                                    <span>7d avg</span>
                                                    <span className="font-mono font-bold text-cyan-600 dark:text-cyan-400">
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
                                stroke="#10b981"
                                strokeWidth={2.2}
                                fill="url(#gitstatAreaFill)"
                                activeDot={{ r: 5, strokeWidth: 0, fill: '#10b981' }}
                            />
                            {showAvg && (
                                <Line
                                    type="monotone"
                                    dataKey="avg7"
                                    stroke="#06b6d4"
                                    strokeWidth={1.8}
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
