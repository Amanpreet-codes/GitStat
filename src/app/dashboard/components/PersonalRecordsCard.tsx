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
            label: 'Best Day PR',
            value: streakStats.bestDay ? String(streakStats.bestDay.count) : '0',
            sub: streakStats.bestDay
                ? `commits on ${formatShortDate(streakStats.bestDay.date)}`
                : 'no commits yet',
        },
        {
            icon: Calendar,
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
            label: 'Longest Streak',
            value: `${streakStats.longestStreak}d`,
            sub: `${streakStats.totalDays} active days logged`,
        },
        {
            icon: Gauge,
            label: 'Avg / Active Day',
            value: String(streakStats.averagePerActiveDay),
            sub: 'commits per session',
        },
    ]

    return (
        <div className="card-surface p-5">
            <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-bold text-[var(--text-primary)]">
                    Personal Records
                </h2>
                <span className="font-mono text-[10px] uppercase tracking-widest text-[var(--text-muted)]">
                    All-time
                </span>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
                {records.map((r) => (
                    <div key={r.label} className="card-muted p-3.5">
                        <div className="flex items-center gap-1.5 mb-2 text-[var(--text-muted)]">
                            <r.icon className="w-3.5 h-3.5 shrink-0" />
                            <span className="text-[11px] font-medium truncate">
                                {r.label}
                            </span>
                        </div>
                        <p className="text-2xl font-bold font-mono tabular-nums tracking-tight text-[var(--text-primary)]">
                            {r.value}
                        </p>
                        <p className="text-[11px] text-[var(--text-muted)] mt-0.5 truncate">
                            {r.sub}
                        </p>
                    </div>
                ))}
            </div>
        </div>
    )
}
