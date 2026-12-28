import Link from 'next/link'
import {
    ArrowRight,
    BarChart3,
    BellRing,
    Flame,
    Play,
    Shield,
    Target,
    Trophy,
    Zap,
} from 'lucide-react'
import { getSafeSession, isGitHubAuthConfigured } from './lib/authOptions'
import { RANK_TIERS } from './lib/ranks'
import RankBadge from '@/components/RankBadge'
import Footer from '@/components/Footer'
import GitHubIcon from '@/components/GitHubIcon'

const PREVIEW_HEAT = [
    [1, 2, 0, 3, 2, 1, 0],
    [2, 3, 2, 1, 4, 2, 1],
    [0, 1, 2, 3, 3, 0, 2],
    [3, 2, 4, 3, 2, 1, 1],
    [1, 0, 2, 2, 3, 2, 0],
    [2, 3, 1, 4, 3, 2, 1],
    [3, 4, 2, 3, 4, 1, 2],
    [2, 1, 3, 2, 3, 3, 1],
    [4, 3, 2, 4, 3, 2, 1],
    [1, 2, 3, 2, 4, 2, 0],
    [3, 3, 4, 2, 3, 1, 2],
    [2, 4, 3, 3, 4, 2, 2],
]

const HEAT_CLASSES = [
    'bg-[var(--heat-0)]',
    'bg-[var(--heat-1)]',
    'bg-[var(--heat-2)]',
    'bg-[var(--heat-3)]',
    'bg-[var(--heat-4)]',
]

export default async function LandingPage() {
    const session = await getSafeSession()
    const oauthConfigured = isGitHubAuthConfigured()

    return (
        <div className="bg-[var(--bg-canvas)] text-[var(--text-primary)]">
            {/* Hero */}
            <section className="relative overflow-hidden border-b border-zinc-200/70 dark:border-zinc-800/70">
                <div className="absolute inset-0 bg-grid-pattern opacity-80 pointer-events-none" />
                <div className="absolute -top-24 right-0 w-[34rem] h-[34rem] rounded-full bg-emerald-500/10 dark:bg-emerald-500/15 blur-3xl pointer-events-none" />
                <div className="absolute -bottom-24 left-0 w-[28rem] h-[28rem] rounded-full bg-cyan-500/10 dark:bg-cyan-500/10 blur-3xl pointer-events-none" />

                <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-24 grid gap-12 lg:grid-cols-12 items-center">
                    {/* Left Copy */}
                    <div className="lg:col-span-6 space-y-6">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-xs font-semibold tracking-wide">
                            <Zap className="w-3.5 h-3.5" />
                            Fitness-style gamification for GitHub commits
                        </div>

                        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.06] text-zinc-900 dark:text-white">
                            Log commits like{' '}
                            <span className="bg-gradient-to-r from-emerald-600 via-teal-500 to-cyan-500 dark:from-emerald-400 dark:via-teal-300 dark:to-cyan-400 bg-clip-text text-transparent">
                                gym PRs.
                            </span>
                        </h1>

                        <p className="text-base sm:text-lg text-zinc-600 dark:text-zinc-400 max-w-xl leading-relaxed">
                            Inspired by Strong and Liftoff — GitStat turns your
                            daily GitHub activity into streaks, XP ranks, custom
                            volume goals, unlockable badges, and streak-break
                            reminders.
                        </p>

                        <div className="flex flex-col sm:flex-row gap-3 pt-2">
                            <Link
                                href="/dashboard?demo=1"
                                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-zinc-950 font-semibold text-sm shadow-lg shadow-emerald-600/20 dark:shadow-emerald-500/20 transition"
                            >
                                <Play className="w-4 h-4 fill-current" />
                                Try Live Demo
                                <ArrowRight className="w-4 h-4" />
                            </Link>

                            <Link
                                href={session ? '/dashboard' : '/signin'}
                                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-900 dark:text-white font-semibold text-sm transition"
                            >
                                <GitHubIcon className="w-4 h-4" />
                                {session
                                    ? 'Open My Dashboard'
                                    : oauthConfigured
                                      ? 'Sign in with GitHub'
                                      : 'Setup GitHub OAuth'}
                            </Link>
                        </div>

                        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-3 text-xs font-medium text-zinc-500 dark:text-zinc-400">
                            <span className="inline-flex items-center gap-1.5">
                                <Flame className="w-3.5 h-3.5 text-orange-500" />
                                Streak shields & reminders
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                                <Trophy className="w-3.5 h-3.5 text-amber-500" />
                                7 rank divisions
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                                <BarChart3 className="w-3.5 h-3.5 text-emerald-500" />
                                Full light & dark mode
                            </span>
                        </div>
                    </div>

                    {/* Right Interactive-style Preview Card */}
                    <div className="lg:col-span-6 relative">
                        <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xl shadow-zinc-900/10 dark:shadow-black/50 p-5 sm:p-6 space-y-5">
                            {/* Top strip: Rank & Streak */}
                            <div className="flex items-center justify-between gap-4">
                                <div className="flex items-center gap-3">
                                    <RankBadge rank={RANK_TIERS[3]} size="md" />
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <span className="font-bold text-zinc-900 dark:text-white">
                                                Platinum Athlete
                                            </span>
                                            <span className="text-[11px] font-mono font-semibold px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-700 dark:text-emerald-300">
                                                LVL 12
                                            </span>
                                        </div>
                                        <p className="text-xs text-zinc-500 dark:text-zinc-400 font-mono">
                                            2,840 XP · 660 to Diamond
                                        </p>
                                    </div>
                                </div>

                                <div className="text-right">
                                    <div className="inline-flex items-center gap-1 text-orange-500 font-black font-mono text-xl">
                                        <Flame className="w-5 h-5 fill-orange-500" />
                                        11d
                                    </div>
                                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                                        Active streak
                                    </p>
                                </div>
                            </div>

                            {/* XP Bar */}
                            <div>
                                <div className="h-2.5 w-full rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
                                    <div className="h-full w-[56%] rounded-full bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-400" />
                                </div>
                            </div>

                            {/* Heatmap preview */}
                            <div className="rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/60 p-4">
                                <div className="flex items-center justify-between mb-3">
                                    <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                                        Commit Consistency
                                    </span>
                                    <span className="text-xs font-mono text-emerald-600 dark:text-emerald-400 font-semibold">
                                        142 commits · +18% vs last mo
                                    </span>
                                </div>
                                <div className="grid grid-cols-12 gap-1.5">
                                    {PREVIEW_HEAT.map((col, ci) => (
                                        <div key={ci} className="grid gap-1.5">
                                            {col.map((lvl, ri) => (
                                                <div
                                                    key={ri}
                                                    className={`aspect-square rounded-[4px] ${HEAT_CLASSES[lvl]}`}
                                                />
                                            ))}
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Mini PRs row */}
                            <div className="grid grid-cols-3 gap-3">
                                <div className="rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-950/40 p-3">
                                    <p className="text-[11px] uppercase tracking-wider font-semibold text-zinc-500 dark:text-zinc-400">
                                        Best Day
                                    </p>
                                    <p className="text-lg font-bold font-mono text-zinc-900 dark:text-white mt-0.5">
                                        14
                                    </p>
                                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                                        commits PR
                                    </p>
                                </div>
                                <div className="rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-950/40 p-3">
                                    <p className="text-[11px] uppercase tracking-wider font-semibold text-zinc-500 dark:text-zinc-400">
                                        Longest
                                    </p>
                                    <p className="text-lg font-bold font-mono text-zinc-900 dark:text-white mt-0.5">
                                        16d
                                    </p>
                                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                                        streak record
                                    </p>
                                </div>
                                <div className="rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-950/40 p-3">
                                    <p className="text-[11px] uppercase tracking-wider font-semibold text-zinc-500 dark:text-zinc-400">
                                        Goals
                                    </p>
                                    <p className="text-lg font-bold font-mono text-emerald-600 dark:text-emerald-400 mt-0.5">
                                        3/4
                                    </p>
                                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                                        on track
                                    </p>
                                </div>
                            </div>

                            {/* Streak reminder preview strip */}
                            <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 flex items-center justify-between gap-3">
                                <div className="flex items-center gap-2.5 text-xs font-medium text-amber-800 dark:text-amber-200">
                                    <BellRing className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                                    <span>
                                        Streak reminder: log 1 commit today to
                                        keep your 11-day streak alive.
                                    </span>
                                </div>
                                <span className="text-[11px] font-mono font-semibold text-amber-700 dark:text-amber-300 shrink-0">
                                    07h left
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Feature Grid */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-20">
                <div className="max-w-2xl mb-12">
                    <p className="text-xs font-bold uppercase tracking-widest text-emerald-600 dark:text-emerald-400 mb-2">
                        Built for momentum
                    </p>
                    <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-zinc-900 dark:text-white">
                        Everything you love about fitness trackers, tuned for
                        code.
                    </h2>
                </div>

                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {[
                        {
                            icon: Shield,
                            color: 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10',
                            title: 'XP Ranks & Divisions',
                            desc: 'Climb from Bronze Rookie to Mythic Legend as you accumulate commits, streaks, stars, and badges.',
                        },
                        {
                            icon: BellRing,
                            color: 'text-amber-600 dark:text-amber-400 bg-amber-500/10',
                            title: 'Streak Break Reminders',
                            desc: 'Live countdown alerts when your streak is at risk, optional browser notifications, and earned streak shields.',
                        },
                        {
                            icon: Target,
                            color: 'text-cyan-600 dark:text-cyan-400 bg-cyan-500/10',
                            title: 'Custom Commit Goals',
                            desc: 'Set daily, weekly, monthly, or streak targets. Track completion rings automatically across all your repos.',
                        },
                        {
                            icon: BarChart3,
                            color: 'text-indigo-600 dark:text-indigo-400 bg-indigo-500/10',
                            title: 'Deep Activity Charts',
                            desc: 'Interactive heatmap calendar, rolling 7-day average trendline, peak weekday chart, and repo/language splits.',
                        },
                        {
                            icon: Trophy,
                            color: 'text-yellow-600 dark:text-yellow-400 bg-yellow-500/10',
                            title: '16 Tiered Achievements',
                            desc: 'Unlock Bronze, Silver, Gold, and Diamond badges with real progress bars showing how close each unlock is.',
                        },
                        {
                            icon: Flame,
                            color: 'text-orange-600 dark:text-orange-400 bg-orange-500/10',
                            title: 'Personal Records (PRs)',
                            desc: 'Track your best single day, best week, longest unbroken streak, and average commits per active day.',
                        },
                    ].map((f) => (
                        <div
                            key={f.title}
                            className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 hover:border-zinc-300 dark:hover:border-zinc-700 transition shadow-sm"
                        >
                            <div
                                className={`w-10 h-10 rounded-xl flex items-center justify-center mb-4 ${f.color}`}
                            >
                                <f.icon className="w-5 h-5" />
                            </div>
                            <h3 className="text-base font-bold text-zinc-900 dark:text-white mb-1.5">
                                {f.title}
                            </h3>
                            <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                                {f.desc}
                            </p>
                        </div>
                    ))}
                </div>
            </section>

            {/* Rank Ladder Preview */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-12">
                <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 sm:p-8 shadow-sm">
                    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                        <div>
                            <p className="text-xs font-bold uppercase tracking-widest text-emerald-600 dark:text-emerald-400 mb-1.5">
                                Rank Ladder
                            </p>
                            <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-zinc-900 dark:text-white">
                                Seven divisions to conquer
                            </h2>
                        </div>
                        <Link
                            href="/dashboard?demo=1"
                            className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
                        >
                            See your rank in Demo
                            <ArrowRight className="w-4 h-4" />
                        </Link>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
                        {RANK_TIERS.map((tier) => (
                            <div
                                key={tier.id}
                                className="rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-950/50 p-3.5 flex flex-col items-center text-center gap-2"
                            >
                                <RankBadge rank={tier} size="md" />
                                <div>
                                    <p className="text-sm font-bold text-zinc-900 dark:text-white">
                                        {tier.name}
                                    </p>
                                    <p className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400">
                                        {tier.minXp.toLocaleString()}+ XP
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <Footer />
        </div>
    )
}
