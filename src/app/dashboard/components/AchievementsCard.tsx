'use client'

import { useMemo, useState } from 'react'
import {
    Activity,
    Award,
    CalendarCheck,
    Crown,
    Dumbbell,
    Flame,
    FolderGit2,
    Globe2,
    Lock,
    Rocket,
    ShieldCheck,
    Sparkles,
    Star,
    Sun,
    Target,
    Trophy,
    Zap,
} from 'lucide-react'
import {
    Achievement,
    AchievementCategory,
    TIER_STYLES,
} from '@/app/lib/achievements'

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
    Sparkles,
    Zap,
    Trophy,
    Dumbbell,
    Crown,
    Flame,
    Rocket,
    ShieldCheck,
    CalendarCheck,
    Target,
    Activity,
    Award,
    FolderGit2,
    Globe2,
    Star,
    Sun,
}

const CATEGORIES: { key: 'all' | AchievementCategory; label: string }[] = [
    { key: 'all', label: 'All' },
    { key: 'streak', label: 'Streaks' },
    { key: 'volume', label: 'Volume' },
    { key: 'consistency', label: 'Consistency' },
    { key: 'repos', label: 'Repos' },
    { key: 'special', label: 'Special' },
]

export default function AchievementsCard({
    achievements,
}: {
    achievements: Achievement[]
}) {
    const [statusFilter, setStatusFilter] = useState<
        'all' | 'unlocked' | 'locked'
    >('all')
    const [category, setCategory] = useState<'all' | AchievementCategory>('all')

    const unlockedCount = achievements.filter((a) => a.unlocked).length
    const xpEarned = achievements
        .filter((a) => a.unlocked)
        .reduce((sum, a) => sum + a.points, 0)

    const filtered = useMemo(() => {
        return achievements.filter((a) => {
            if (statusFilter === 'unlocked' && !a.unlocked) return false
            if (statusFilter === 'locked' && a.unlocked) return false
            if (category !== 'all' && a.category !== category) return false
            return true
        })
    }, [achievements, statusFilter, category])

    return (
        <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 sm:p-6 shadow-sm space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                    <h2 className="text-base font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                        <Trophy className="w-4 h-4 text-amber-500" />
                        Achievements
                    </h2>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                        <span className="font-mono font-semibold text-zinc-900 dark:text-white">
                            {unlockedCount}/{achievements.length}
                        </span>{' '}
                        unlocked ·{' '}
                        <span className="font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                            +{xpEarned} XP
                        </span>{' '}
                        earned
                    </p>
                </div>

                <div className="flex items-center gap-0.5 rounded-lg bg-zinc-100 dark:bg-zinc-800 p-0.5 self-start">
                    {(['all', 'unlocked', 'locked'] as const).map((s) => (
                        <button
                            key={s}
                            type="button"
                            onClick={() => setStatusFilter(s)}
                            className={`px-2.5 py-1 rounded-md text-xs font-semibold capitalize transition cursor-pointer ${
                                statusFilter === s
                                    ? 'bg-white dark:bg-zinc-950 text-zinc-900 dark:text-white shadow-xs'
                                    : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
                            }`}
                        >
                            {s}
                        </button>
                    ))}
                </div>
            </div>

            {/* Category pills */}
            <div className="flex flex-wrap gap-1.5">
                {CATEGORIES.map((c) => (
                    <button
                        key={c.key}
                        type="button"
                        onClick={() => setCategory(c.key)}
                        className={`px-2.5 py-1 rounded-full text-xs font-medium border transition cursor-pointer ${
                            category === c.key
                                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                                : 'border-zinc-200 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
                        }`}
                    >
                        {c.label}
                    </button>
                ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {filtered.map((a) => {
                    const Icon = ICON_MAP[a.icon] || Trophy
                    const tier = TIER_STYLES[a.tier]
                    const pct = Math.min(
                        100,
                        Math.round((a.progress / Math.max(1, a.target)) * 100)
                    )

                    return (
                        <div
                            key={a.id}
                            className={`rounded-xl border p-4 transition flex flex-col justify-between gap-3 ${
                                a.unlocked
                                    ? `border-zinc-200 dark:border-zinc-700 bg-zinc-50/70 dark:bg-zinc-950/60 ring-1 ${tier.ring}`
                                    : 'border-zinc-200/70 dark:border-zinc-800/80 bg-zinc-50/30 dark:bg-zinc-950/20 opacity-75'
                            }`}
                        >
                            <div className="flex items-start justify-between gap-2">
                                <div className="flex items-start gap-3">
                                    <div
                                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${
                                            a.unlocked
                                                ? tier.badge
                                                : 'bg-zinc-100 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 text-zinc-400'
                                        }`}
                                    >
                                        {a.unlocked ? (
                                            <Icon className="w-5 h-5" />
                                        ) : (
                                            <Lock className="w-4 h-4" />
                                        )}
                                    </div>
                                    <div>
                                        <p className="text-sm font-bold text-zinc-900 dark:text-white leading-snug">
                                            {a.title}
                                        </p>
                                        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5 leading-snug">
                                            {a.description}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <div className="flex items-center justify-between text-[11px]">
                                    <span
                                        className={`px-1.5 py-0.5 rounded border font-semibold ${tier.badge}`}
                                    >
                                        {tier.label} · +{a.points} XP
                                    </span>
                                    <span className="font-mono font-semibold text-zinc-600 dark:text-zinc-300">
                                        {a.progress}/{a.target}
                                    </span>
                                </div>
                                <div className="h-1.5 w-full rounded-full bg-zinc-200/70 dark:bg-zinc-800 overflow-hidden">
                                    <div
                                        className={`h-full rounded-full transition-all duration-500 ${
                                            a.unlocked ? tier.bar : 'bg-zinc-400 dark:bg-zinc-600'
                                        }`}
                                        style={{ width: `${pct}%` }}
                                    />
                                </div>
                            </div>
                        </div>
                    )
                })}
            </div>

            {filtered.length === 0 && (
                <p className="text-sm text-center text-zinc-500 dark:text-zinc-400 py-8">
                    No achievements match those filters.
                </p>
            )}
        </div>
    )
}
