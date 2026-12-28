export type AchievementTier = 'bronze' | 'silver' | 'gold' | 'diamond'
export type AchievementCategory =
    | 'streak'
    | 'volume'
    | 'consistency'
    | 'repos'
    | 'special'

export type Achievement = {
    id: string
    title: string
    description: string
    points: number
    tier: AchievementTier
    category: AchievementCategory
    icon: string
    progress: number
    target: number
    unlocked: boolean
}

export type Stats = {
    totalCommits: number
    currentStreak: number
    longestStreak: number
    repos: number
    activeDays: number
    totalStars: number
    languages: number
    bestDayCommits: number
    weekendCommits: number
    lateNightCommits: number
    earlyBirdCommits: number
}

type AchievementDef = Omit<Achievement, 'unlocked' | 'progress'> & {
    getProgress: (s: Stats) => number
}

const ACHIEVEMENT_DEFINITIONS: AchievementDef[] = [
    // Volume
    {
        id: 'first-commit',
        title: 'First Rep',
        description: 'Log your very first GitHub commit',
        points: 20,
        tier: 'bronze',
        category: 'volume',
        icon: 'Sparkles',
        target: 1,
        getProgress: (s) => s.totalCommits,
    },
    {
        id: 'commit-25',
        title: 'Warming Up',
        description: 'Ship 25 commits across your repos',
        points: 40,
        tier: 'bronze',
        category: 'volume',
        icon: 'Zap',
        target: 25,
        getProgress: (s) => s.totalCommits,
    },
    {
        id: 'century',
        title: 'Century Club',
        description: 'Log 100 total commits',
        points: 100,
        tier: 'silver',
        category: 'volume',
        icon: 'Trophy',
        target: 100,
        getProgress: (s) => s.totalCommits,
    },
    {
        id: 'volume-300',
        title: 'Heavy Lifter',
        description: 'Push 300 commits in your history',
        points: 180,
        tier: 'gold',
        category: 'volume',
        icon: 'Dumbbell',
        target: 300,
        getProgress: (s) => s.totalCommits,
    },
    {
        id: 'volume-500',
        title: '500 Club',
        description: 'Reach 500 commits — serious iron',
        points: 300,
        tier: 'diamond',
        category: 'volume',
        icon: 'Crown',
        target: 500,
        getProgress: (s) => s.totalCommits,
    },
    // Streaks
    {
        id: '3-day-streak',
        title: 'Ignition',
        description: 'Hit a 3-day commit streak',
        points: 35,
        tier: 'bronze',
        category: 'streak',
        icon: 'Flame',
        target: 3,
        getProgress: (s) => s.longestStreak,
    },
    {
        id: '7-day-streak',
        title: 'Full Week Split',
        description: 'Maintain a 7-day commit streak',
        points: 75,
        tier: 'silver',
        category: 'streak',
        icon: 'Rocket',
        target: 7,
        getProgress: (s) => s.longestStreak,
    },
    {
        id: '14-day-streak',
        title: 'Fortnight Force',
        description: 'Keep shipping for 14 straight days',
        points: 140,
        tier: 'gold',
        category: 'streak',
        icon: 'ShieldCheck',
        target: 14,
        getProgress: (s) => s.longestStreak,
    },
    {
        id: '30-day-streak',
        title: 'Iron Discipline',
        description: 'Maintain a 30-day unbroken streak',
        points: 300,
        tier: 'diamond',
        category: 'streak',
        icon: 'CalendarCheck',
        target: 30,
        getProgress: (s) => s.longestStreak,
    },
    // Consistency
    {
        id: 'active-15',
        title: 'Consistent',
        description: 'Log commits on 15 different days',
        points: 60,
        tier: 'silver',
        category: 'consistency',
        icon: 'Target',
        target: 15,
        getProgress: (s) => s.activeDays,
    },
    {
        id: 'active-50',
        title: 'Habit Formed',
        description: 'Be active on 50 separate days',
        points: 150,
        tier: 'gold',
        category: 'consistency',
        icon: 'Activity',
        target: 50,
        getProgress: (s) => s.activeDays,
    },
    {
        id: 'big-day',
        title: 'PR Day',
        description: 'Ship 8 or more commits in a single day',
        points: 90,
        tier: 'gold',
        category: 'consistency',
        icon: 'Award',
        target: 8,
        getProgress: (s) => s.bestDayCommits,
    },
    // Repos & Community
    {
        id: 'repo-starter',
        title: 'Multi-Repo',
        description: 'Own or contribute to 3+ repositories',
        points: 40,
        tier: 'bronze',
        category: 'repos',
        icon: 'FolderGit2',
        target: 3,
        getProgress: (s) => s.repos,
    },
    {
        id: 'polyglot',
        title: 'Polyglot',
        description: 'Code across 5+ programming languages',
        points: 100,
        tier: 'silver',
        category: 'repos',
        icon: 'Globe2',
        target: 5,
        getProgress: (s) => s.languages,
    },
    {
        id: 'star-collector',
        title: 'Star Collector',
        description: 'Earn 25+ total stars across repos',
        points: 120,
        tier: 'gold',
        category: 'repos',
        icon: 'Star',
        target: 25,
        getProgress: (s) => s.totalStars,
    },
    // Special
    {
        id: 'weekend-warrior',
        title: 'Weekend Warrior',
        description: 'Log 15 commits on Saturdays or Sundays',
        points: 85,
        tier: 'silver',
        category: 'special',
        icon: 'Sun',
        target: 15,
        getProgress: (s) => s.weekendCommits,
    },
]

export function computeAchievements(stats: Stats): Achievement[] {
    return ACHIEVEMENT_DEFINITIONS.map((d) => {
        const raw = Math.max(0, d.getProgress(stats))
        return {
            id: d.id,
            title: d.title,
            description: d.description,
            points: d.points,
            tier: d.tier,
            category: d.category,
            icon: d.icon,
            target: d.target,
            progress: Math.min(raw, d.target),
            unlocked: raw >= d.target,
        }
    })
}

export const TIER_STYLES: Record<
    AchievementTier,
    { label: string; badge: string; ring: string; bar: string }
> = {
    bronze: {
        label: 'Bronze',
        badge: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30',
        ring: 'ring-amber-500/30',
        bar: 'bg-amber-500',
    },
    silver: {
        label: 'Silver',
        badge: 'bg-slate-500/15 text-slate-700 dark:text-slate-300 border-slate-400/30',
        ring: 'ring-slate-400/30',
        bar: 'bg-slate-400',
    },
    gold: {
        label: 'Gold',
        badge: 'bg-yellow-500/15 text-yellow-700 dark:text-yellow-300 border-yellow-500/30',
        ring: 'ring-yellow-500/30',
        bar: 'bg-yellow-500',
    },
    diamond: {
        label: 'Diamond',
        badge: 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border-cyan-400/30',
        ring: 'ring-cyan-400/30',
        bar: 'bg-cyan-400',
    },
}
