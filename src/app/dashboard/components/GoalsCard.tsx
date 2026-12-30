'use client'

import { useEffect, useState } from 'react'
import { Check, Plus, Target, Trash2 } from 'lucide-react'
import {
    DEFAULT_GOALS,
    evaluateGoals,
    Goal,
    GoalPeriod,
} from '@/app/lib/goals'
import { StreakStats } from '@/app/lib/streaks'

const STORAGE_KEY = 'gitstat_goals_v1'

const PERIOD_LABELS: Record<GoalPeriod, string> = {
    daily: 'Daily',
    weekly: 'Weekly (7d)',
    monthly: 'Monthly (30d)',
    streak: 'Streak (days)',
}

export default function GoalsCard({
    streakStats,
}: {
    streakStats: StreakStats
}) {
    const [goals, setGoals] = useState<Goal[]>(DEFAULT_GOALS)
    const [loaded, setLoaded] = useState(false)
    const [adding, setAdding] = useState(false)
    const [title, setTitle] = useState('')
    const [period, setPeriod] = useState<GoalPeriod>('weekly')
    const [target, setTarget] = useState(15)

    useEffect(() => {
        try {
            const raw = localStorage.getItem(STORAGE_KEY)
            if (raw) {
                const parsed = JSON.parse(raw)
                if (Array.isArray(parsed) && parsed.length > 0) {
                    setGoals(parsed)
                }
            }
        } catch {
            // fallback to defaults
        } finally {
            setLoaded(true)
        }
    }, [])

    useEffect(() => {
        if (!loaded) return
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(goals))
        } catch {
            // ignore
        }
    }, [goals, loaded])

    const evaluated = evaluateGoals(goals, streakStats)
    const completedCount = evaluated.filter((g) => g.completed).length

    const handleAdd = (e: React.FormEvent) => {
        e.preventDefault()
        if (!title.trim()) return
        const next: Goal = {
            id: `goal-${Date.now()}`,
            title: title.trim(),
            period,
            target: Math.max(1, Number(target) || 1),
        }
        setGoals((prev) => [...prev, next])
        setTitle('')
        setTarget(15)
        setAdding(false)
    }

    const handleDelete = (id: string) => {
        setGoals((prev) => prev.filter((g) => g.id !== id))
    }

    return (
        <div className="card-surface p-5 space-y-4">
            <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                    <Target className="w-4 h-4 text-[var(--text-secondary)]" />
                    <div>
                        <h2 className="text-sm font-bold text-[var(--text-primary)]">
                            Goals
                        </h2>
                        <p className="text-[11px] font-mono tabular-nums text-[var(--text-muted)]">
                            {completedCount}/{evaluated.length} completed
                        </p>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={() => setAdding((v) => !v)}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-semibold border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] hover:border-[var(--border-strong)] text-[var(--text-primary)] transition cursor-pointer"
                >
                    <Plus className="w-3 h-3" />
                    {adding ? 'Close' : 'Add'}
                </button>
            </div>

            {adding && (
                <form onSubmit={handleAdd} className="card-muted p-3 space-y-2.5">
                    <input
                        type="text"
                        placeholder="e.g. Weekend Sprint"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        className="w-full rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)]"
                    />
                    <div className="grid grid-cols-2 gap-2">
                        <select
                            value={period}
                            onChange={(e) =>
                                setPeriod(e.target.value as GoalPeriod)
                            }
                            className="rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2 py-1.5 text-xs text-[var(--text-primary)]"
                        >
                            {Object.entries(PERIOD_LABELS).map(([k, label]) => (
                                <option key={k} value={k}>
                                    {label}
                                </option>
                            ))}
                        </select>
                        <input
                            type="number"
                            min={1}
                            max={3650}
                            value={target}
                            onChange={(e) =>
                                setTarget(parseInt(e.target.value, 10) || 1)
                            }
                            className="rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs font-mono tabular-nums text-[var(--text-primary)]"
                        />
                    </div>
                    <button
                        type="submit"
                        className="w-full py-1.5 rounded-md bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-fg)] text-xs font-semibold transition cursor-pointer"
                    >
                        Save Goal
                    </button>
                </form>
            )}

            <div className="space-y-2.5">
                {evaluated.map((g) => (
                    <div
                        key={g.id}
                        className={`rounded-lg border p-3 ${
                            g.completed
                                ? 'border-[var(--ok-border)] bg-[var(--ok-soft)]'
                                : 'border-[var(--border-subtle)] bg-[var(--bg-surface-muted)]/60'
                        }`}
                    >
                        <div className="flex items-start justify-between gap-2 mb-2">
                            <div className="flex items-center gap-2 min-w-0">
                                {g.completed && (
                                    <span className="w-4 h-4 rounded-full bg-[var(--ok)] text-white flex items-center justify-center shrink-0">
                                        <Check className="w-2.5 h-2.5 stroke-[3]" />
                                    </span>
                                )}
                                <div className="min-w-0">
                                    <p className="text-xs font-semibold text-[var(--text-primary)] truncate">
                                        {g.title}
                                    </p>
                                    <p className="text-[10px] font-mono uppercase tracking-wide text-[var(--text-muted)]">
                                        {PERIOD_LABELS[g.period]}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                                <span className="text-xs font-mono tabular-nums font-bold text-[var(--text-primary)]">
                                    {g.current}
                                    <span className="text-[var(--text-muted)] font-normal">
                                        /{g.target}
                                    </span>
                                </span>
                                <button
                                    type="button"
                                    onClick={() => handleDelete(g.id)}
                                    title="Remove goal"
                                    className="text-[var(--text-muted)] hover:text-[var(--danger)] transition cursor-pointer"
                                >
                                    <Trash2 className="w-3 h-3" />
                                </button>
                            </div>
                        </div>

                        <div className="h-1.5 w-full rounded-full bg-[var(--border-subtle)] overflow-hidden">
                            <div
                                className="h-full rounded-full transition-all duration-500"
                                style={{
                                    width: `${g.progress}%`,
                                    backgroundColor: g.completed
                                        ? 'var(--ok)'
                                        : 'var(--accent)',
                                }}
                            />
                        </div>
                    </div>
                ))}

                {evaluated.length === 0 && (
                    <p className="text-xs text-center text-[var(--text-muted)] py-4">
                        No goals yet.
                    </p>
                )}
            </div>
        </div>
    )
}
