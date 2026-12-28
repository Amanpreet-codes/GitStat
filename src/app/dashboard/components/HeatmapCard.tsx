'use client'

import { useMemo, useState } from 'react'
import { GitHubCommit } from '@/app/lib/github'
import { buildHeatmap, HeatmapCell } from '@/app/lib/chart'

const LEVEL_COLORS = [
    'var(--heat-0)',
    'var(--heat-1)',
    'var(--heat-2)',
    'var(--heat-3)',
    'var(--heat-4)',
]

export default function HeatmapCard({ commits }: { commits: GitHubCommit[] }) {
    const [weeksCount, setWeeksCount] = useState<26 | 36>(26)
    const [hovered, setHovered] = useState<HeatmapCell | null>(null)

    const heatmap = useMemo(
        () => buildHeatmap(commits, weeksCount),
        [commits, weeksCount]
    )

    const formatDate = (dateStr: string) =>
        new Date(`${dateStr}T00:00:00Z`).toLocaleDateString('en-US', {
            weekday: 'short',
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            timeZone: 'UTC',
        })

    return (
        <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 sm:p-6 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                <div>
                    <h2 className="text-base font-bold text-zinc-900 dark:text-white">
                        Contribution Heatmap
                    </h2>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                        {hovered ? (
                            <span className="font-medium text-zinc-800 dark:text-zinc-200">
                                <span className="font-mono text-emerald-600 dark:text-emerald-400">
                                    {hovered.count}{' '}
                                    {hovered.count === 1
                                        ? 'commit'
                                        : 'commits'}
                                </span>{' '}
                                on {formatDate(hovered.date)}
                            </span>
                        ) : (
                            <>
                                <span className="font-mono font-semibold text-zinc-800 dark:text-zinc-200">
                                    {heatmap.totalCommits.toLocaleString()}
                                </span>{' '}
                                commits in the last {weeksCount} weeks
                            </>
                        )}
                    </p>
                </div>

                <div className="flex items-center gap-1 rounded-lg bg-zinc-100 dark:bg-zinc-800 p-0.5 self-start">
                    {([26, 36] as const).map((w) => (
                        <button
                            key={w}
                            type="button"
                            onClick={() => setWeeksCount(w)}
                            className={`px-2.5 py-1 rounded-md text-xs font-semibold transition cursor-pointer ${
                                weeksCount === w
                                    ? 'bg-white dark:bg-zinc-950 text-zinc-900 dark:text-white shadow-xs'
                                    : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
                            }`}
                        >
                            {w}w
                        </button>
                    ))}
                </div>
            </div>

            <div className="overflow-x-auto pb-1">
                <div className="min-w-[540px]">
                    {/* Month labels */}
                    <div
                        className="grid text-[10px] font-medium text-zinc-500 dark:text-zinc-400 mb-1.5 pl-7"
                        style={{
                            gridTemplateColumns: `repeat(${heatmap.weeks.length}, minmax(0, 1fr))`,
                        }}
                    >
                        {heatmap.weeks.map((_, idx) => {
                            const found = heatmap.monthLabels.find(
                                (m) => m.weekIndex === idx
                            )
                            return (
                                <span key={idx} className="truncate">
                                    {found ? found.label : ''}
                                </span>
                            )
                        })}
                    </div>

                    <div className="flex gap-1.5">
                        {/* Weekday axis */}
                        <div className="flex flex-col justify-between text-[10px] font-medium text-zinc-400 dark:text-zinc-500 pr-1 py-[2px] w-6 shrink-0">
                            <span></span>
                            <span>Mon</span>
                            <span></span>
                            <span>Wed</span>
                            <span></span>
                            <span>Fri</span>
                            <span></span>
                        </div>

                        {/* Grid */}
                        <div
                            className="flex-1 grid gap-1"
                            style={{
                                gridTemplateColumns: `repeat(${heatmap.weeks.length}, minmax(0, 1fr))`,
                            }}
                        >
                            {heatmap.weeks.map((week, wi) => (
                                <div key={wi} className="grid gap-1">
                                    {week.map((cell) => (
                                        <div
                                            key={cell.date}
                                            onMouseEnter={() =>
                                                cell.inRange && setHovered(cell)
                                            }
                                            onMouseLeave={() => setHovered(null)}
                                            title={
                                                cell.inRange
                                                    ? `${cell.count} commits on ${cell.date}`
                                                    : undefined
                                            }
                                            className={`aspect-square rounded-[3px] transition-transform ${
                                                cell.inRange
                                                    ? 'hover:scale-125 hover:ring-1 hover:ring-emerald-400 cursor-pointer'
                                                    : 'opacity-20'
                                            }`}
                                            style={{
                                                backgroundColor: cell.inRange
                                                    ? LEVEL_COLORS[cell.level]
                                                    : 'transparent',
                                            }}
                                        />
                                    ))}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Legend */}
            <div className="flex items-center justify-between mt-3 pt-3 border-t border-zinc-100 dark:border-zinc-800 text-[11px] text-zinc-500 dark:text-zinc-400">
                <span>Hover any square for daily commit details</span>
                <div className="flex items-center gap-1.5">
                    <span>Less</span>
                    {LEVEL_COLORS.map((color, i) => (
                        <span
                            key={i}
                            className="w-3 h-3 rounded-[3px] inline-block"
                            style={{ backgroundColor: color }}
                        />
                    ))}
                    <span>More</span>
                </div>
            </div>
        </div>
    )
}
