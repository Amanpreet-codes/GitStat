'use client'

import { useState } from 'react'
import { ChevronDown, ChevronUp, X } from 'lucide-react'
import { RANK_TIERS, XpBreakdown } from '@/app/lib/ranks'
import RankBadge from '@/components/RankBadge'

export default function RankCard({ rank }: { rank: XpBreakdown }) {
    const [showLadder, setShowLadder] = useState(false)
    const [showBreakdown, setShowBreakdown] = useState(false)

    return (
        <>
            <div className="card-surface p-5 space-y-4">
                <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <RankBadge rank={rank.currentRank} size="lg" />
                        <div>
                            <div className="flex items-center gap-2 flex-wrap">
                                <h2 className="text-base font-bold tracking-tight text-[var(--text-primary)]">
                                    {rank.currentRank.name}
                                </h2>
                                <span className="font-mono text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded bg-[var(--bg-surface-muted)] border border-[var(--border-subtle)] text-[var(--text-secondary)]">
                                    {rank.currentRank.division}
                                </span>
                            </div>
                            <p className="text-xs font-mono tabular-nums text-[var(--text-muted)] mt-0.5">
                                LVL {rank.level} ·{' '}
                                {rank.totalXp.toLocaleString()} XP
                            </p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={() => setShowLadder(true)}
                        className="text-xs font-semibold text-[var(--accent)] hover:underline shrink-0 cursor-pointer"
                    >
                        Ladder →
                    </button>
                </div>

                <p className="text-xs text-[var(--text-secondary)]">
                    {rank.currentRank.tagline}
                </p>

                <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                        <span className="text-[var(--text-secondary)]">
                            {rank.nextRank
                                ? `To ${rank.nextRank.name}`
                                : 'Max rank reached'}
                        </span>
                        <span className="font-mono tabular-nums font-semibold text-[var(--text-primary)]">
                            {rank.progressToNext}%
                        </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-[var(--bg-surface-muted)] overflow-hidden">
                        <div
                            className="h-full rounded-full bg-[var(--accent)] transition-all duration-500"
                            style={{ width: `${rank.progressToNext}%` }}
                        />
                    </div>
                    {rank.nextRank && (
                        <p className="text-[11px] font-mono tabular-nums text-[var(--text-muted)]">
                            {rank.xpToNext.toLocaleString()} XP to{' '}
                            {rank.nextRank.name} ({rank.nextRank.division})
                        </p>
                    )}
                </div>

                <button
                    type="button"
                    onClick={() => setShowBreakdown((v) => !v)}
                    className="w-full pt-2.5 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition cursor-pointer"
                >
                    <span>XP Breakdown</span>
                    {showBreakdown ? (
                        <ChevronUp className="w-3.5 h-3.5" />
                    ) : (
                        <ChevronDown className="w-3.5 h-3.5" />
                    )}
                </button>

                {showBreakdown && (
                    <div className="space-y-1.5 text-xs">
                        {[
                            { label: 'Commits (10 XP ea)', value: rank.fromCommits },
                            {
                                label: 'Active Days (15 XP ea)',
                                value: rank.fromActiveDays,
                            },
                            { label: 'Streak Bonuses', value: rank.fromStreaks },
                            {
                                label: 'Achievements',
                                value: rank.fromAchievements,
                            },
                            {
                                label: 'Repos & Stars',
                                value: rank.fromReposAndStars,
                            },
                        ].map((row) => (
                            <div
                                key={row.label}
                                className="flex items-center justify-between text-[var(--text-secondary)]"
                            >
                                <span>{row.label}</span>
                                <span className="font-mono tabular-nums font-semibold text-[var(--text-primary)]">
                                    +{row.value.toLocaleString()}
                                </span>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {showLadder && (
                <div
                    className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
                    onClick={() => setShowLadder(false)}
                >
                    <div
                        className="w-full max-w-md card-surface p-6 max-h-[85vh] overflow-y-auto"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-center justify-between mb-5">
                            <div>
                                <h3 className="text-base font-bold text-[var(--text-primary)]">
                                    Rank Ladder
                                </h3>
                                <p className="text-xs font-mono tabular-nums text-[var(--text-muted)]">
                                    Current: {rank.totalXp.toLocaleString()} XP
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setShowLadder(false)}
                                className="p-1.5 rounded-md hover:bg-[var(--bg-surface-muted)] text-[var(--text-muted)] cursor-pointer"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        <div className="space-y-2">
                            {RANK_TIERS.map((tier) => {
                                const isCurrent =
                                    tier.id === rank.currentRank.id
                                const reached = rank.totalXp >= tier.minXp
                                return (
                                    <div
                                        key={tier.id}
                                        className={`rounded-lg border p-3 flex items-center gap-3 ${
                                            isCurrent
                                                ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                                                : reached
                                                  ? 'border-[var(--border-subtle)] bg-[var(--bg-surface-muted)]'
                                                  : 'border-[var(--border-subtle)] opacity-55'
                                        }`}
                                    >
                                        <RankBadge rank={tier} size="md" />
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2">
                                                <span className="font-bold text-sm text-[var(--text-primary)]">
                                                    {tier.name}
                                                </span>
                                                <span className="text-[11px] text-[var(--text-muted)]">
                                                    {tier.division}
                                                </span>
                                                {isCurrent && (
                                                    <span className="font-mono text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-[var(--accent)] text-[var(--accent-fg)]">
                                                        You
                                                    </span>
                                                )}
                                            </div>
                                            <p className="text-xs text-[var(--text-secondary)] truncate">
                                                {tier.tagline}
                                            </p>
                                        </div>
                                        <span className="font-mono tabular-nums text-xs font-semibold text-[var(--text-primary)] shrink-0">
                                            {tier.minXp.toLocaleString()}
                                        </span>
                                    </div>
                                )
                            })}
                        </div>
                    </div>
                </div>
            )}
        </>
    )
}
