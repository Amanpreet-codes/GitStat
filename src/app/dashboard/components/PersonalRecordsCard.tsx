import { Award, Calendar, Flame, Gauge } from 'lucide-react'
import { StreakStats } from '@/app/lib/streaks'

export default function PersonalRecordsCard({
    streakStats,
}: {
    streakStats: StreakStats
}) {
    const formatShortDate = (dateStr: string) =>
        new Date(`${dateStr}T00:00:00Z`).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            timeZone: 'UTC',
        })

    const records = [
        {
            icon: Award,
            color: 'text-amber-600 dark:text-amber-400 bg-amber-500/10',
            label: 'Best Day PR',
            value: streakStats.bestDay ? String(streakStats.bestDay.count) : '0',
            sub: streakStats.bestDay
                ? `commits on ${formatShortDate(streakStats.bestDay.date)}`
                : 'no commits yet',
        },
        {
            icon: Calendar,
            color: 'text-cyan-600 dark:text-cyan-400 bg-cyan-500/10',
            label: 'Best Week PR',
            value: streakStats.bestWeek
                ? String(streakStats.bestWeek.count)
                : '0',
            sub: streakStats.bestWeek
                ? streakStats.bestWeek.label
                : 'no commits yet',
        },
        {
            icon: Flame,
            color: 'text-orange-600 dark:text-orange-400 bg-orange-500/10',
            label: 'Longest Streak',
            value: `${streakStats.longestStreak}d`,
            sub: `${streakStats.totalDays} active days logged`,
        },
        {
            icon: Gauge,
            color: 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10',
            label: 'Avg / Active Day',
            value: String(streakStats.averagePerActiveDay),
            sub: 'commits per session',
        },
    ]

    return (
        <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 shadow-sm">
            <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-bold text-zinc-900 dark:text-white">
                    Personal Records
                </h2>
                <span className="text-[11px] font-mono uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                    All-Time PRs
                </span>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                {records.map((r) => (
                    <div
                        key={r.label}
                        className="rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-950/50 p-3.5"
                    >
                        <div className="flex items-center gap-2 mb-2">
                            <span
                                className={`w-7 h-7 rounded-lg flex items-center justify-center ${r.color}`}
                            >
                                <r.icon className="w-3.5 h-3.5" />
                            </span>
                            <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400 truncate">
                                {r.label}
                            </span>
                        </div>
                        <p className="text-2xl font-black font-mono tracking-tight text-zinc-900 dark:text-white">
                            {r.value}
                        </p>
                        <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5 truncate">
                            {r.sub}
                        </p>
                    </div>
                ))}
            </div>
        </div>
    )
}
