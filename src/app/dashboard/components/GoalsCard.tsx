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
        <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 sm:p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 flex items-center justify-center">
                        <Target className="w-4 h-4" />
                    </div>
                    <div>
                        <h2 className="text-base font-bold text-zinc-900 dark:text-white">
                            Active Goals
                        </h2>
                        <p className="text-xs text-zinc-500 dark:text-zinc-400">
                            {completedCount} of {evaluated.length} completed
                        </p>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={() => setAdding((v) => !v)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-200 transition cursor-pointer"
                >
                    <Plus className="w-3.5 h-3.5" />
                    {adding ? 'Close' : 'Add Goal'}
                </button>
            </div>

            {adding && (
                <form
                    onSubmit={handleAdd}
                    className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/60 p-3.5 space-y-3"
                >
                    <input
                        type="text"
                        placeholder="e.g. Weekend Sprint"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm text-zinc-900 dark:text-white placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
                    />
                    <div className="grid grid-cols-2 gap-2">
                        <select
                            value={period}
                            onChange={(e) =>
                                setPeriod(e.target.value as GoalPeriod)
                            }
                            className="rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-2.5 py-2 text-xs font-medium text-zinc-900 dark:text-white"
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
                            className="rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-xs font-mono text-zinc-900 dark:text-white"
                        />
                    </div>
                    <button
                        type="submit"
                        className="w-full py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition cursor-pointer"
                    >
                        Save Goal
                    </button>
                </form>
            )}

            <div className="space-y-3">
                {evaluated.map((g) => (
                    <div
                        key={g.id}
                        className={`rounded-xl border p-3.5 transition ${
                            g.completed
                                ? 'border-emerald-500/35 bg-emerald-500/5'
                                : 'border-zinc-200/80 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-950/30'
                        }`}
                    >
                        <div className="flex items-start justify-between gap-2 mb-2">
                            <div className="flex items-center gap-2 min-w-0">
                                {g.completed && (
                                    <span className="w-5 h-5 rounded-full bg-emerald-500 text-white dark:text-zinc-950 flex items-center justify-center shrink-0">
                                        <Check className="w-3 h-3 stroke-[3]" />
                                    </span>
                                )}
                                <div className="min-w-0">
                                    <p className="text-sm font-semibold text-zinc-900 dark:text-white truncate">
                                        {g.title}
                                    </p>
                                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                                        {PERIOD_LABELS[g.period]}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                                <span className="text-xs font-mono font-bold text-zinc-900 dark:text-white">
                                    {g.current}
                                    <span className="text-zinc-400 font-normal">
                                        /{g.target}
                                    </span>
                                </span>
                                <button
                                    type="button"
                                    onClick={() => handleDelete(g.id)}
                                    title="Remove goal"
                                    className="text-zinc-400 hover:text-rose-500 transition cursor-pointer"
                                >
                                    <Trash2 className="w-3.5 h-3.5" />
                                </button>
                            </div>
                        </div>

                        <div className="h-2 w-full rounded-full bg-zinc-200/70 dark:bg-zinc-800 overflow-hidden">
                            <div
                                className={`h-full rounded-full transition-all duration-500 ${
                                    g.completed
                                        ? 'bg-emerald-500'
                                        : 'bg-gradient-to-r from-cyan-500 to-emerald-500'
                                }`}
                                style={{ width: `${g.progress}%` }}
                            />
                        </div>
                    </div>
                ))}

                {evaluated.length === 0 && (
                    <p className="text-xs text-center text-zinc-500 dark:text-zinc-400 py-4">
                        No goals yet. Add your first daily or weekly target!
                    </p>
                )}
            </div>
        </div>
    )
}
