import { Achievement } from './achievements'
import { StreakStats } from './streaks'

export interface RankTier {
    id: string
    name: string
    division: string
    minXp: number
    color: string
    tagline: string
}

// Mineral & metallic progression — restrained, flat, athletic
export const RANK_TIERS: RankTier[] = [
    {
        id: 'iron',
        name: 'Iron',
        division: 'Rookie',
        minXp: 0,
        color: '#78716c',
        tagline: 'Building your base — show up and log reps.',
    },
    {
        id: 'bronze',
        name: 'Bronze',
        division: 'Regular',
        minXp: 400,
        color: '#a16236',
        tagline: 'Consistency is clicking into place.',
    },
    {
        id: 'pewter',
        name: 'Pewter',
        division: 'Committed',
        minXp: 1000,
        color: '#6b7280',
        tagline: 'Strong cadence across repos and weeks.',
    },
    {
        id: 'brass',
        name: 'Brass',
        division: 'Athlete',
        minXp: 2000,
        color: '#b08938',
        tagline: 'Relentless output. You ship when it counts.',
    },
    {
        id: 'steel',
        name: 'Steel',
        division: 'Elite',
        minXp: 3500,
        color: '#52525b',
        tagline: 'Top-tier discipline and multi-repo mastery.',
    },
    {
        id: 'obsidian',
        name: 'Obsidian',
        division: 'Master',
        minXp: 5500,
        color: '#292524',
        tagline: 'Rare volume. Unstoppable shipping streak.',
    },
    {
        id: 'apex',
        name: 'Apex',
        division: 'Legend',
        minXp: 8500,
        color: '#26a641',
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
