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
                        body: `We'll help protect your ${streakStats.currentStreak}-day streak!`,
                    })
                    setNotifStatus('Browser notifications enabled!')
                }
            } else if (Notification.permission === 'granted') {
                setNotifStatus('Browser notifications enabled!')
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
            <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 sm:px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-emerald-500/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
                        <CheckCircle2 className="w-5 h-5" />
                    </div>
                    <div>
                        <p className="text-sm font-bold text-emerald-900 dark:text-emerald-200">
                            Streak locked in for today! ({streakStats.currentStreak}{' '}
                            {streakStats.currentStreak === 1 ? 'day' : 'days'})
                        </p>
                        <p className="text-xs text-emerald-800/80 dark:text-emerald-300/80">
                            {streakStats.commitsToday}{' '}
                            {streakStats.commitsToday === 1
                                ? 'commit'
                                : 'commits'}{' '}
                            logged today · {streakStats.streakShields} streak{' '}
                            {streakStats.streakShields === 1
                                ? 'shield'
                                : 'shields'}{' '}
                            earned
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    {isDemo && onSimulateCommit && (
                        <button
                            type="button"
                            onClick={onSimulateCommit}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white transition cursor-pointer"
                        >
                            <Plus className="w-3.5 h-3.5" />
                            Log Another Rep
                        </button>
                    )}
                </div>
            </div>
        )
    }

    if (streakStats.streakAtRisk) {
        return (
            <div className="rounded-2xl border border-amber-500/35 bg-amber-500/10 px-4 sm:px-5 py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="flex items-start sm:items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-amber-500/20 flex items-center justify-center text-amber-600 dark:text-amber-400 shrink-0 animate-pulse-soft">
                        <Flame className="w-5 h-5 fill-amber-500/40" />
                    </div>
                    <div>
                        <div className="flex flex-wrap items-center gap-2">
                            <p className="text-sm font-bold text-amber-900 dark:text-amber-200">
                                Don&apos;t lose your{' '}
                                {streakStats.currentStreak}-day streak!
                            </p>
                            <span className="inline-flex items-center gap-1 text-[11px] font-mono font-semibold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-800 dark:text-amber-200">
                                {timeLeft} left (UTC)
                            </span>
                            {streakStats.streakShields > 0 && (
                                <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full bg-white/60 dark:bg-zinc-900/60 text-zinc-700 dark:text-zinc-300 border border-amber-500/20">
                                    <Shield className="w-3 h-3 text-cyan-500" />
                                    {streakStats.streakShields} shield ready
                                </span>
                            )}
                        </div>
                        <p className="text-xs text-amber-800/80 dark:text-amber-200/80 mt-0.5">
                            {notifStatus ??
                                'Ship at least 1 commit before midnight UTC to extend your streak and earn +15 streak bonus XP.'}
                        </p>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                        type="button"
                        onClick={toggleReminder}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                            reminderEnabled
                                ? 'border-amber-500/40 bg-amber-500/20 text-amber-900 dark:text-amber-200'
                                : 'border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800'
                        }`}
                    >
                        {reminderEnabled ? (
                            <>
                                <BellRing className="w-3.5 h-3.5" />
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
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-zinc-950 transition shadow-sm cursor-pointer"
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
        <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-4 sm:px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-zinc-500 dark:text-zinc-400 shrink-0">
                    <Flame className="w-5 h-5" />
                </div>
                <div>
                    <p className="text-sm font-bold text-zinc-900 dark:text-white">
                        Ready to start a new streak?
                    </p>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                        Log 1 commit today to kick off Day 1. Your personal best
                        is {streakStats.longestStreak} days.
                    </p>
                </div>
            </div>
            {isDemo && onSimulateCommit && (
                <button
                    type="button"
                    onClick={onSimulateCommit}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white transition cursor-pointer"
                >
                    <Plus className="w-3.5 h-3.5" />
                    Log Commit
                </button>
            )}
        </div>
    )
}
