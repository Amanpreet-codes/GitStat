'use client'

import { useEffect, useState } from 'react'
import {
    Bell,
    BellRing,
    CheckCircle2,
    Flame,
    Plus,
    Shield,
} from 'lucide-react'
import { StreakStats } from '@/app/lib/streaks'

function getTimeLeftToday(): string {
    const now = new Date()
    const end = new Date(
        Date.UTC(
            now.getUTCFullYear(),
            now.getUTCMonth(),
            now.getUTCDate() + 1,
            0,
            0,
            0
        )
    )
    const diffMs = Math.max(0, end.getTime() - now.getTime())
    const hrs = Math.floor(diffMs / 3600000)
    const mins = Math.floor((diffMs % 3600000) / 60000)
    return `${hrs}h ${String(mins).padStart(2, '0')}m`
}

export default function StreakReminderBanner({
    streakStats,
    isDemo,
    onSimulateCommit,
}: {
    streakStats: StreakStats
    isDemo: boolean
    onSimulateCommit?: () => void
}) {
    const [timeLeft, setTimeLeft] = useState<string>('--h --m')
    const [reminderEnabled, setReminderEnabled] = useState(false)
    const [notifStatus, setNotifStatus] = useState<string | null>(null)

    useEffect(() => {
        setTimeLeft(getTimeLeftToday())
        const interval = setInterval(() => setTimeLeft(getTimeLeftToday()), 30000)
        return () => clearInterval(interval)
    }, [])

    useEffect(() => {
        try {
            const saved = localStorage.getItem('gitstat_reminder_enabled')
            if (saved === 'true') setReminderEnabled(true)
        } catch {
            // ignore
        }
    }, [])

    const toggleReminder = async () => {
        if (reminderEnabled) {
            setReminderEnabled(false)
            setNotifStatus('Daily reminder paused.')
            try {
                localStorage.setItem('gitstat_reminder_enabled', 'false')
            } catch {
                // ignore
            }
            return
        }

        if (typeof window !== 'undefined' && 'Notification' in window) {
            if (Notification.permission === 'default') {
                const perm = await Notification.requestPermission()
                if (perm !== 'granted') {
                    setNotifStatus(
                        'In-app reminder active (browser notifications blocked).'
                    )
                } else {
                    new Notification('GitStat Streak Reminder Active', {
                        body: `We'll help protect your ${streakStats.currentStreak}-day streak.`,
                    })
                    setNotifStatus('Browser notifications enabled.')
                }
            } else if (Notification.permission === 'granted') {
                setNotifStatus('Browser notifications enabled.')
            } else {
                setNotifStatus('In-app streak warning enabled.')
            }
        } else {
            setNotifStatus('In-app streak warning enabled.')
        }

        setReminderEnabled(true)
        try {
            localStorage.setItem('gitstat_reminder_enabled', 'true')
        } catch {
            // ignore
        }
    }

    if (streakStats.committedToday) {
        return (
            <div className="rounded-xl border border-[var(--ok-border)] bg-[var(--ok-soft)] px-4 sm:px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                    <CheckCircle2 className="w-5 h-5 text-[var(--ok)] shrink-0" />
                    <div>
                        <p className="text-sm font-bold text-[var(--text-primary)]">
                            Streak locked in for today ({streakStats.currentStreak}{' '}
                            {streakStats.currentStreak === 1 ? 'day' : 'days'})
                        </p>
                        <p className="text-xs text-[var(--text-secondary)] tabular-nums">
                            {streakStats.commitsToday}{' '}
                            {streakStats.commitsToday === 1
                                ? 'commit'
                                : 'commits'}{' '}
                            logged today · {streakStats.streakShields}{' '}
                            {streakStats.streakShields === 1
                                ? 'shield'
                                : 'shields'}{' '}
                            earned
                        </p>
                    </div>
                </div>

                {isDemo && onSimulateCommit && (
                    <button
                        type="button"
                        onClick={onSimulateCommit}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold bg-[var(--text-primary)] text-[var(--bg-canvas)] hover:opacity-90 transition cursor-pointer shrink-0"
                    >
                        <Plus className="w-3.5 h-3.5" />
                        Log Another Rep
                    </button>
                )}
            </div>
        )
    }

    if (streakStats.streakAtRisk) {
        return (
            <div className="rounded-xl border border-[var(--warn-border)] bg-[var(--warn-soft)] px-4 sm:px-5 py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="flex items-start sm:items-center gap-3">
                    <Flame className="w-5 h-5 text-[var(--warn)] shrink-0 animate-pulse-soft mt-0.5 sm:mt-0" />
                    <div>
                        <div className="flex flex-wrap items-center gap-2">
                            <p className="text-sm font-bold text-[var(--text-primary)]">
                                Don&apos;t break your{' '}
                                {streakStats.currentStreak}-day streak
                            </p>
                            <span className="font-mono text-[11px] font-semibold px-2 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--warn-border)] text-[var(--warn)] tabular-nums">
                                {timeLeft} left (UTC)
                            </span>
                            {streakStats.streakShields > 0 && (
                                <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)]">
                                    <Shield className="w-3 h-3" />
                                    {streakStats.streakShields} shield ready
                                </span>
                            )}
                        </div>
                        <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                            {notifStatus ??
                                'Ship 1 commit before midnight UTC to extend your streak and earn +15 bonus XP.'}
                        </p>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                        type="button"
                        onClick={toggleReminder}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)] transition cursor-pointer"
                    >
                        {reminderEnabled ? (
                            <>
                                <BellRing className="w-3.5 h-3.5 text-[var(--warn)]" />
                                Reminder On
                            </>
                        ) : (
                            <>
                                <Bell className="w-3.5 h-3.5" />
                                Remind Me
                            </>
                        )}
                    </button>

                    {isDemo && onSimulateCommit && (
                        <button
                            type="button"
                            onClick={onSimulateCommit}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-fg)] transition cursor-pointer"
                        >
                            <Plus className="w-3.5 h-3.5" />
                            Simulate Today&apos;s Commit
                        </button>
                    )}
                </div>
            </div>
        )
    }

    return (
        <div className="card-surface px-4 sm:px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
                <Flame className="w-5 h-5 text-[var(--text-muted)] shrink-0" />
                <div>
                    <p className="text-sm font-bold text-[var(--text-primary)]">
                        Ready to start a new streak?
                    </p>
                    <p className="text-xs text-[var(--text-muted)]">
                        Log 1 commit today to start Day 1. Personal best:{' '}
                        {streakStats.longestStreak} days.
                    </p>
                </div>
            </div>
            {isDemo && onSimulateCommit && (
                <button
                    type="button"
                    onClick={onSimulateCommit}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-fg)] transition cursor-pointer"
                >
                    <Plus className="w-3.5 h-3.5" />
                    Log Commit
                </button>
            )}
        </div>
    )
}
