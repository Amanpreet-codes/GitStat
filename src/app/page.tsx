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
            <section className="border-b border-[var(--border-subtle)]">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-24 grid gap-12 lg:grid-cols-12 items-center">
                    {/* Left Copy */}
                    <div className="lg:col-span-6 space-y-6">
                        <p className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
                            <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)]" />
                            Commit training log
                        </p>

                        <h1 className="text-4xl sm:text-5xl lg:text-[56px] font-bold tracking-[-0.03em] leading-[1.04] text-[var(--text-primary)]">
                            Log commits like{' '}
                            <span className="text-[var(--accent)]">
                                gym PRs.
                            </span>
                        </h1>

                        <p className="text-base sm:text-[17px] text-[var(--text-secondary)] max-w-lg leading-relaxed">
                            Built for builders who miss the momentum of Strong
                            and Liftoff. Track streaks, earn ranks, hit weekly
                            volume targets, and keep your streak alive.
                        </p>

                        <div className="flex flex-col sm:flex-row gap-3 pt-1">
                            <Link
                                href="/dashboard?demo=1"
                                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-fg)] font-semibold text-sm transition"
                            >
                                <Play className="w-3.5 h-3.5 fill-current" />
                                Try Live Demo
                                <ArrowRight className="w-4 h-4" />
                            </Link>

                            <Link
                                href={session ? '/dashboard' : '/signin'}
                                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-muted)] text-[var(--text-primary)] font-semibold text-sm transition"
                            >
                                <GitHubIcon className="w-4 h-4" />
                                {session
                                    ? 'Open Dashboard'
                                    : oauthConfigured
                                      ? 'Sign in with GitHub'
                                      : 'Setup GitHub OAuth'}
                            </Link>
                        </div>

                        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-3 border-t border-[var(--border-subtle)] text-xs text-[var(--text-muted)]">
                            <span>Read-only GitHub OAuth</span>
                            <span className="text-[var(--border-strong)]">/</span>
                            <span>7 rank divisions</span>
                            <span className="text-[var(--border-strong)]">/</span>
                            <span>Zero webhooks</span>
                        </div>
                    </div>

                    {/* Right Instrument Panel Preview */}
                    <div className="lg:col-span-6">
                        <div className="card-surface p-5 sm:p-6 space-y-5">
                            <div className="flex items-center justify-between gap-4">
                                <div className="flex items-center gap-3">
                                    <RankBadge rank={RANK_TIERS[3]} size="md" />
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <span className="font-bold text-sm text-[var(--text-primary)]">
                                                Brass Athlete
                                            </span>
                                            <span className="font-mono text-[10px] font-semibold px-1.5 py-0.5 rounded bg-[var(--bg-surface-muted)] text-[var(--text-secondary)] border border-[var(--border-subtle)]">
                                                LVL 12
                                            </span>
                                        </div>
                                        <p className="text-xs font-mono text-[var(--text-muted)] tabular-nums">
                                            2,840 XP · 660 to Steel
                                        </p>
                                    </div>
                                </div>

                                <div className="text-right">
                                    <div className="inline-flex items-center gap-1 text-[var(--accent)] font-bold font-mono text-xl tabular-nums">
                                        <Flame className="w-4 h-4" />
                                        11d
                                    </div>
                                    <p className="text-[11px] text-[var(--text-muted)]">
                                        Current streak
                                    </p>
                                </div>
                            </div>

                            {/* Flat progress bar */}
                            <div className="h-2 w-full rounded-full bg-[var(--bg-surface-muted)] overflow-hidden">
                                <div className="h-full w-[56%] rounded-full bg-[var(--accent)]" />
                            </div>

                            {/* Heatmap */}
                            <div className="card-muted p-4">
                                <div className="flex items-center justify-between mb-3 text-xs">
                                    <span className="font-semibold text-[var(--text-primary)]">
                                        Consistency
                                    </span>
                                    <span className="font-mono text-[var(--text-muted)] tabular-nums">
                                        142 commits · +18%
                                    </span>
                                </div>
                                <div className="grid grid-cols-12 gap-1.5">
                                    {PREVIEW_HEAT.map((col, ci) => (
                                        <div key={ci} className="grid gap-1.5">
                                            {col.map((lvl, ri) => (
                                                <div
                                                    key={ri}
                                                    className={`aspect-square rounded-[3px] ${HEAT_CLASSES[lvl]}`}
                                                />
                                            ))}
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* PR row */}
                            <div className="grid grid-cols-3 gap-2.5">
                                <div className="card-muted p-3">
                                    <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                                        Best Day
                                    </p>
                                    <p className="text-xl font-bold font-mono tabular-nums text-[var(--text-primary)] mt-0.5">
                                        14
                                    </p>
                                    <p className="text-[11px] text-[var(--text-muted)]">
                                        commits PR
                                    </p>
                                </div>
                                <div className="card-muted p-3">
                                    <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                                        Longest
                                    </p>
                                    <p className="text-xl font-bold font-mono tabular-nums text-[var(--text-primary)] mt-0.5">
                                        16d
                                    </p>
                                    <p className="text-[11px] text-[var(--text-muted)]">
                                        streak record
                                    </p>
                                </div>
                                <div className="card-muted p-3">
                                    <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                                        Goals
                                    </p>
                                    <p className="text-xl font-bold font-mono tabular-nums text-[var(--accent)] mt-0.5">
                                        3/4
                                    </p>
                                    <p className="text-[11px] text-[var(--text-muted)]">
                                        on track
                                    </p>
                                </div>
                            </div>

                            <div className="rounded-lg border border-[var(--warn-border)] bg-[var(--warn-soft)] px-3.5 py-2.5 flex items-center justify-between gap-3">
                                <div className="flex items-center gap-2 text-xs text-[var(--warn)] font-medium">
                                    <BellRing className="w-3.5 h-3.5 shrink-0" />
                                    <span>
                                        Log 1 commit today to keep your 11-day
                                        streak alive.
                                    </span>
                                </div>
                                <span className="font-mono text-[11px] font-semibold text-[var(--warn)] shrink-0 tabular-nums">
                                    07h left
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Feature Grid */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-20">
                <div className="max-w-xl mb-10">
                    <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--accent)] mb-2">
                        What&apos;s inside
                    </p>
                    <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
                        Discipline tools, without the noise.
                    </h2>
                </div>

                <div className="grid gap-px bg-[var(--border-subtle)] border border-[var(--border-subtle)] rounded-xl overflow-hidden sm:grid-cols-2 lg:grid-cols-3">
                    {[
                        {
                            icon: Shield,
                            title: 'XP Ranks & Divisions',
                            desc: 'Climb from Iron Rookie to Apex Legend through commits, streaks, stars, and badges.',
                        },
                        {
                            icon: BellRing,
                            title: 'Streak Break Reminders',
                            desc: 'Live UTC countdown alerts when a streak is at risk, browser notifications, and earned shields.',
                        },
                        {
                            icon: Target,
                            title: 'Custom Commit Goals',
                            desc: 'Set daily, weekly, monthly, or streak targets. Progress updates automatically across repos.',
                        },
                        {
                            icon: BarChart3,
                            title: 'Crisp Activity Charts',
                            desc: 'Heatmap calendar, 7-day rolling average area chart, peak weekdays, and repo leaderboard.',
                        },
                        {
                            icon: Trophy,
                            title: '16 Tiered Achievements',
                            desc: 'Unlock Bronze, Silver, Gold, and Elite badges with real progress bars toward every milestone.',
                        },
                        {
                            icon: Flame,
                            title: 'Personal Records (PRs)',
                            desc: 'Track your best single day, best week, longest unbroken streak, and average commits per session.',
                        },
                    ].map((f) => (
                        <div
                            key={f.title}
                            className="bg-[var(--bg-surface)] p-6 space-y-2.5"
                        >
                            <div className="w-8 h-8 rounded-md bg-[var(--bg-surface-muted)] border border-[var(--border-subtle)] text-[var(--text-primary)] flex items-center justify-center">
                                <f.icon className="w-4 h-4" />
                            </div>
                            <h3 className="text-[15px] font-bold text-[var(--text-primary)]">
                                {f.title}
                            </h3>
                            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                                {f.desc}
                            </p>
                        </div>
                    ))}
                </div>
            </section>

            {/* Rank Ladder */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-8">
                <div className="card-surface p-6 sm:p-8">
                    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
                        <div>
                            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--accent)] mb-1.5">
                                Rank ladder
                            </p>
                            <h2 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
                                Seven divisions to climb
                            </h2>
                        </div>
                        <Link
                            href="/dashboard?demo=1"
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)] hover:underline"
                        >
                            Check your rank in Demo
                            <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
                        {RANK_TIERS.map((tier) => (
                            <div
                                key={tier.id}
                                className="card-muted p-3.5 flex flex-col items-center text-center gap-2"
                            >
                                <RankBadge rank={tier} size="md" />
                                <div>
                                    <p className="text-sm font-bold text-[var(--text-primary)]">
                                        {tier.name}
                                    </p>
                                    <p className="text-[11px] font-mono tabular-nums text-[var(--text-muted)]">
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
