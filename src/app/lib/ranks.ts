import { Achievement } from './achievements'
import { StreakStats } from './streaks'

export interface RankTier {
    id: string
    name: string
    division: string
    minXp: number
    color: string
    gradient: string
    border: string
    bgSoft: string
    tagline: string
}

export const RANK_TIERS: RankTier[] = [
    {
        id: 'bronze',
        name: 'Bronze',
        division: 'Rookie',
        minXp: 0,
        color: '#cd7f32',
        gradient: 'from-amber-700 to-orange-500',
        border: 'border-amber-600/30',
        bgSoft: 'bg-amber-500/10 text-amber-700 dark:text-amber-300',
        tagline: 'Building your base — show up and log reps.',
    },
    {
        id: 'silver',
        name: 'Silver',
        division: 'Regular',
        minXp: 400,
        color: '#94a3b8',
        gradient: 'from-slate-400 to-zinc-300',
        border: 'border-slate-400/30',
        bgSoft: 'bg-slate-500/10 text-slate-700 dark:text-slate-300',
        tagline: 'Consistency is clicking into place.',
    },
    {
        id: 'gold',
        name: 'Gold',
        division: 'Committed',
        minXp: 1000,
        color: '#eab308',
        gradient: 'from-yellow-500 to-amber-300',
        border: 'border-yellow-500/30',
        bgSoft: 'bg-yellow-500/10 text-yellow-700 dark:text-yellow-300',
        tagline: 'Strong cadence across repos and weeks.',
    },
    {
        id: 'platinum',
        name: 'Platinum',
        division: 'Athlete',
        minXp: 2000,
        color: '#10b981',
        gradient: 'from-emerald-500 to-teal-300',
        border: 'border-emerald-500/30',
        bgSoft: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
        tagline: 'Relentless output. You ship when it counts.',
    },
    {
        id: 'diamond',
        name: 'Diamond',
        division: 'Elite',
        minXp: 3500,
        color: '#06b6d4',
        gradient: 'from-cyan-400 to-blue-500',
        border: 'border-cyan-400/30',
        bgSoft: 'bg-cyan-500/10 text-cyan-700 dark:text-cyan-300',
        tagline: 'Top-tier discipline and multi-repo mastery.',
    },
    {
        id: 'obsidian',
        name: 'Obsidian',
        division: 'Master',
        minXp: 5500,
        color: '#8b5cf6',
        gradient: 'from-violet-500 to-fuchsia-500',
        border: 'border-violet-500/30',
        bgSoft: 'bg-violet-500/10 text-violet-700 dark:text-violet-300',
        tagline: 'Rare volume. Unstoppable shipping streak.',
    },
    {
        id: 'mythic',
        name: 'Mythic',
        division: 'Legend',
        minXp: 8500,
        color: '#f43f5e',
        gradient: 'from-rose-500 via-amber-400 to-emerald-400',
        border: 'border-rose-500/30',
        bgSoft: 'bg-rose-500/10 text-rose-700 dark:text-rose-300',
        tagline: 'Hall of fame contributor.',
    },
]

export interface XpBreakdown {
    totalXp: number
    fromCommits: number
    fromActiveDays: number
    fromStreaks: number
    fromAchievements: number
    fromReposAndStars: number
    level: number
    xpInLevel: number
    xpPerLevel: number
    currentRank: RankTier
    nextRank: RankTier | null
    progressToNext: number
    xpToNext: number
}

export function calculateRank(params: {
    totalCommits: number
    streakStats: StreakStats
    achievements: Achievement[]
    repoCount: number
    totalStars: number
}): XpBreakdown {
    const { totalCommits, streakStats, achievements, repoCount, totalStars } =
        params

    const fromCommits = totalCommits * 10
    const fromActiveDays = streakStats.totalDays * 15
    const fromStreaks =
        streakStats.longestStreak * 25 + streakStats.currentStreak * 15
    const fromAchievements = achievements
        .filter((a) => a.unlocked)
        .reduce((sum, a) => sum + a.points, 0)
    const fromReposAndStars = repoCount * 20 + Math.min(totalStars, 500) * 4

    const totalXp =
        fromCommits +
        fromActiveDays +
        fromStreaks +
        fromAchievements +
        fromReposAndStars

    const xpPerLevel = 250
    const level = Math.floor(totalXp / xpPerLevel) + 1
    const xpInLevel = totalXp % xpPerLevel

    let currentIdx = 0
    for (let i = 0; i < RANK_TIERS.length; i++) {
        if (totalXp >= RANK_TIERS[i].minXp) {
            currentIdx = i
        }
    }

    const currentRank = RANK_TIERS[currentIdx]
    const nextRank =
        currentIdx < RANK_TIERS.length - 1 ? RANK_TIERS[currentIdx + 1] : null

    const progressToNext = nextRank
        ? Math.min(
              100,
              Math.round(
                  ((totalXp - currentRank.minXp) /
                      (nextRank.minXp - currentRank.minXp)) *
                      100
              )
          )
        : 100

    const xpToNext = nextRank ? Math.max(0, nextRank.minXp - totalXp) : 0

    return {
        totalXp,
        fromCommits,
        fromActiveDays,
        fromStreaks,
        fromAchievements,
        fromReposAndStars,
        level,
        xpInLevel,
        xpPerLevel,
        currentRank,
        nextRank,
        progressToNext,
        xpToNext,
    }
}
