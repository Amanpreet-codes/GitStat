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
        <div className="card-surface p-5 sm:p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                    <h2 className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-2">
                        <Trophy className="w-4 h-4 text-[var(--accent)]" />
                        Achievements
                    </h2>
                    <p className="text-xs text-[var(--text-muted)] mt-0.5 tabular-nums">
                        <span className="font-mono font-semibold text-[var(--text-primary)]">
                            {unlockedCount}/{achievements.length}
                        </span>{' '}
                        unlocked ·{' '}
                        <span className="font-mono font-semibold text-[var(--accent)]">
                            +{xpEarned} XP
                        </span>{' '}
                        earned
                    </p>
                </div>

                <div className="flex items-center gap-0.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] p-0.5 self-start">
                    {(['all', 'unlocked', 'locked'] as const).map((s) => (
                        <button
                            key={s}
                            type="button"
                            onClick={() => setStatusFilter(s)}
                            className={`px-2.5 py-1 rounded text-xs font-mono font-semibold capitalize transition cursor-pointer ${
                                statusFilter === s
                                    ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-subtle)]'
                                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                            }`}
                        >
                            {s}
                        </button>
                    ))}
                </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
                {CATEGORIES.map((c) => (
                    <button
                        key={c.key}
                        type="button"
                        onClick={() => setCategory(c.key)}
                        className={`px-2.5 py-1 rounded-md text-xs font-medium border transition cursor-pointer ${
                            category === c.key
                                ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)]'
                                : 'border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                        }`}
                    >
                        {c.label}
                    </button>
                ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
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
                            className={`rounded-lg border p-4 flex flex-col justify-between gap-3 ${
                                a.unlocked
                                    ? 'border-[var(--border-strong)] bg-[var(--bg-surface-muted)]/60'
                                    : 'border-[var(--border-subtle)] opacity-70'
                            }`}
                        >
                            <div className="flex items-start gap-3">
                                <div
                                    className={`w-9 h-9 rounded-md flex items-center justify-center shrink-0 border ${
                                        a.unlocked
                                            ? tier.badge
                                            : 'bg-[var(--bg-surface-muted)] border-[var(--border-subtle)] text-[var(--text-muted)]'
                                    }`}
                                >
                                    {a.unlocked ? (
                                        <Icon className="w-4 h-4" />
                                    ) : (
                                        <Lock className="w-3.5 h-3.5" />
                                    )}
                                </div>
                                <div>
                                    <p className="text-sm font-bold text-[var(--text-primary)] leading-snug">
                                        {a.title}
                                    </p>
                                    <p className="text-xs text-[var(--text-secondary)] mt-0.5 leading-snug">
                                        {a.description}
                                    </p>
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <div className="flex items-center justify-between text-[11px]">
                                    <span
                                        className={`px-1.5 py-0.5 rounded border font-mono font-semibold ${tier.badge}`}
                                    >
                                        {tier.label} · +{a.points}
                                    </span>
                                    <span className="font-mono tabular-nums font-semibold text-[var(--text-secondary)]">
                                        {a.progress}/{a.target}
                                    </span>
                                </div>
                                <div className="h-1.5 w-full rounded-full bg-[var(--border-subtle)] overflow-hidden">
                                    <div
                                        className={`h-full rounded-full transition-all duration-500 ${
                                            a.unlocked
                                                ? tier.bar
                                                : 'bg-[var(--text-muted)]'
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
                <p className="text-xs text-center text-[var(--text-muted)] py-8">
                    No achievements match those filters.
                </p>
            )}
        </div>
    )
}
