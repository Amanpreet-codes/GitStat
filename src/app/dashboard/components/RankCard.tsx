'use client'

import { useState } from 'react'
import { ChevronDown, ChevronUp, Sparkles, X } from 'lucide-react'
import { RANK_TIERS, XpBreakdown } from '@/app/lib/ranks'
import RankBadge from '@/components/RankBadge'

export default function RankCard({ rank }: { rank: XpBreakdown }) {
    const [showLadder, setShowLadder] = useState(false)
    const [showBreakdown, setShowBreakdown] = useState(false)

    return (
        <>
            <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 shadow-sm space-y-4">
                <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <RankBadge rank={rank.currentRank} size="lg" />
                        <div>
                            <div className="flex items-center gap-2 flex-wrap">
                                <h2 className="text-lg font-black tracking-tight text-zinc-900 dark:text-white">
                                    {rank.currentRank.name}
                                </h2>
                                <span
                                    className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${rank.currentRank.bgSoft}`}
                                >
                                    {rank.currentRank.division}
                                </span>
                            </div>
                            <p className="text-xs font-mono text-zinc-500 dark:text-zinc-400 mt-0.5">
                                Level {rank.level} ·{' '}
                                {rank.totalXp.toLocaleString()} XP
                            </p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={() => setShowLadder(true)}
                        className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline shrink-0 cursor-pointer"
                    >
                        Ladder →
                    </button>
                </div>

                <p className="text-xs text-zinc-600 dark:text-zinc-400">
                    {rank.currentRank.tagline}
                </p>

                {/* Progress to next division */}
                <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-zinc-600 dark:text-zinc-400">
                            {rank.nextRank
                                ? `Progress to ${rank.nextRank.name}`
                                : 'Max Rank Reached'}
                        </span>
                        <span className="font-mono font-semibold text-zinc-900 dark:text-white">
                            {rank.progressToNext}%
                        </span>
                    </div>
                    <div className="h-2.5 w-full rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
                        <div
                            className={`h-full rounded-full bg-gradient-to-r ${rank.currentRank.gradient} transition-all duration-500`}
                            style={{ width: `${rank.progressToNext}%` }}
                        />
                    </div>
                    {rank.nextRank && (
                        <p className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400">
                            {rank.xpToNext.toLocaleString()} XP needed for{' '}
                            {rank.nextRank.name} ({rank.nextRank.division})
                        </p>
                    )}
                </div>

                <button
                    type="button"
                    onClick={() => setShowBreakdown((v) => !v)}
                    className="w-full pt-2 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between text-xs font-medium text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition cursor-pointer"
                >
                    <span className="inline-flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-emerald-500" />
                        XP Breakdown
                    </span>
                    {showBreakdown ? (
                        <ChevronUp className="w-3.5 h-3.5" />
                    ) : (
                        <ChevronDown className="w-3.5 h-3.5" />
                    )}
                </button>

                {showBreakdown && (
                    <div className="space-y-1.5 text-xs pt-1">
                        {[
                            { label: 'Commits (10 XP ea)', value: rank.fromCommits },
                            {
                                label: 'Active Days (15 XP ea)',
                                value: rank.fromActiveDays,
                            },
                            { label: 'Streak Bonuses', value: rank.fromStreaks },
                            {
                                label: 'Achievements Unlocked',
                                value: rank.fromAchievements,
                            },
                            {
                                label: 'Repos & Stars',
                                value: rank.fromReposAndStars,
                            },
                        ].map((row) => (
                            <div
                                key={row.label}
                                className="flex items-center justify-between text-zinc-600 dark:text-zinc-400"
                            >
                                <span>{row.label}</span>
                                <span className="font-mono font-semibold text-zinc-900 dark:text-white">
                                    +{row.value.toLocaleString()}
                                </span>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {showLadder && (
                <div
                    className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
                    onClick={() => setShowLadder(false)}
                >
                    <div
                        className="w-full max-w-lg rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xl p-6 max-h-[85vh] overflow-y-auto"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-center justify-between mb-5">
                            <div>
                                <h3 className="text-lg font-bold text-zinc-900 dark:text-white">
                                    Rank Ladder
                                </h3>
                                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                                    Your current XP:{' '}
                                    <span className="font-mono font-semibold text-zinc-900 dark:text-white">
                                        {rank.totalXp.toLocaleString()} XP
                                    </span>
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setShowLadder(false)}
                                className="p-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-500 cursor-pointer"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="space-y-2.5">
                            {RANK_TIERS.map((tier) => {
                                const isCurrent =
                                    tier.id === rank.currentRank.id
                                const reached = rank.totalXp >= tier.minXp
                                return (
                                    <div
                                        key={tier.id}
                                        className={`rounded-xl border p-3.5 flex items-center gap-3.5 transition ${
                                            isCurrent
                                                ? 'border-emerald-500/50 bg-emerald-500/5 ring-1 ring-emerald-500/20'
                                                : reached
                                                  ? 'border-zinc-200 dark:border-zinc-800 bg-zinc-50/60 dark:bg-zinc-950/40'
                                                  : 'border-zinc-200/70 dark:border-zinc-800/70 opacity-60'
                                        }`}
                                    >
                                        <RankBadge rank={tier} size="md" />
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2">
                                                <span className="font-bold text-sm text-zinc-900 dark:text-white">
                                                    {tier.name}
                                                </span>
                                                <span className="text-xs text-zinc-500 dark:text-zinc-400">
                                                    {tier.division}
                                                </span>
                                                {isCurrent && (
                                                    <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-emerald-500 text-white dark:text-zinc-950">
                                                        You
                                                    </span>
                                                )}
                                            </div>
                                            <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate">
                                                {tier.tagline}
                                            </p>
                                        </div>
                                        <span className="font-mono text-xs font-semibold text-zinc-700 dark:text-zinc-300 shrink-0">
                                            {tier.minXp.toLocaleString()} XP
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
