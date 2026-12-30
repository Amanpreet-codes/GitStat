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
        <div className="card-surface p-5 sm:p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                <div>
                    <h2 className="text-sm font-bold text-[var(--text-primary)]">
                        Contribution Heatmap
                    </h2>
                    <p className="text-xs text-[var(--text-muted)] mt-0.5">
                        {hovered ? (
                            <span className="text-[var(--text-primary)]">
                                <span className="font-mono font-semibold text-[var(--accent)] tabular-nums">
                                    {hovered.count}{' '}
                                    {hovered.count === 1
                                        ? 'commit'
                                        : 'commits'}
                                </span>{' '}
                                on {formatDate(hovered.date)}
                            </span>
                        ) : (
                            <>
                                <span className="font-mono font-semibold tabular-nums text-[var(--text-primary)]">
                                    {heatmap.totalCommits.toLocaleString()}
                                </span>{' '}
                                commits in the last {weeksCount} weeks
                            </>
                        )}
                    </p>
                </div>

                <div className="flex items-center gap-0.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] p-0.5 self-start">
                    {([26, 36] as const).map((w) => (
                        <button
                            key={w}
                            type="button"
                            onClick={() => setWeeksCount(w)}
                            className={`px-2.5 py-1 rounded text-xs font-mono font-semibold transition cursor-pointer ${
                                weeksCount === w
                                    ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-subtle)]'
                                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                            }`}
                        >
                            {w}w
                        </button>
                    ))}
                </div>
            </div>

            <div className="overflow-x-auto pb-1">
                <div className="min-w-[540px]">
                    <div
                        className="grid text-[10px] font-mono text-[var(--text-muted)] mb-1.5 pl-7"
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
                        <div className="flex flex-col justify-between text-[10px] font-mono text-[var(--text-muted)] pr-1 py-[2px] w-6 shrink-0">
                            <span />
                            <span>M</span>
                            <span />
                            <span>W</span>
                            <span />
                            <span>F</span>
                            <span />
                        </div>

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
                                            className={`aspect-square rounded-[2px] transition-transform ${
                                                cell.inRange
                                                    ? 'hover:scale-125 hover:ring-1 hover:ring-[var(--text-primary)] cursor-pointer'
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

            <div className="flex items-center justify-between mt-3 pt-3 border-t border-[var(--border-subtle)] text-[11px] font-mono text-[var(--text-muted)]">
                <span>Hover any cell for details</span>
                <div className="flex items-center gap-1.5">
                    <span>Less</span>
                    {LEVEL_COLORS.map((color, i) => (
                        <span
                            key={i}
                            className="w-2.5 h-2.5 rounded-[2px] inline-block"
                            style={{ backgroundColor: color }}
                        />
                    ))}
                    <span>More</span>
                </div>
            </div>
        </div>
    )
}
