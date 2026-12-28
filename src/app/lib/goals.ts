import { StreakStats } from './streaks'

export type GoalPeriod = 'daily' | 'weekly' | 'monthly' | 'streak'

export interface Goal {
    id: string
    title: string
    period: GoalPeriod
    target: number
}

export interface EvaluatedGoal extends Goal {
    current: number
    progress: number
    completed: boolean
    unit: string
}

export const DEFAULT_GOALS: Goal[] = [
    {
        id: 'daily-commit',
        title: 'Daily Reps',
        period: 'daily',
        target: 3,
    },
    {
        id: 'weekly-volume',
        title: 'Weekly Volume',
        period: 'weekly',
        target: 20,
    },
    {
        id: 'monthly-push',
        title: 'Monthly Push',
        period: 'monthly',
        target: 75,
    },
    {
        id: 'streak-target',
        title: 'Streak Milestone',
        period: 'streak',
        target: 14,
    },
]

export function evaluateGoals(
    goals: Goal[],
    streakStats: StreakStats
): EvaluatedGoal[] {
    return goals.map((g) => {
        let current = 0
        let unit = 'commits'
        switch (g.period) {
            case 'daily':
                current = streakStats.commitsToday
                unit = 'commits today'
                break
            case 'weekly':
                current = streakStats.currentWeekCommits
                unit = 'commits / 7d'
                break
            case 'monthly':
                current = streakStats.currentMonthCommits
                unit = 'commits / 30d'
                break
            case 'streak':
                current = streakStats.currentStreak
                unit = 'days'
                break
        }
        const safeTarget = Math.max(1, g.target)
        return {
            ...g,
            current,
            progress: Math.min(100, Math.round((current / safeTarget) * 100)),
            completed: current >= safeTarget,
            unit,
        }
    })
}
