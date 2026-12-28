import Link from 'next/link'
import { AlertTriangle, Play, RefreshCw } from 'lucide-react'
import { getSafeSession, isGitHubAuthConfigured } from '../lib/authOptions'
import { fetchLiveDashboardData } from '../lib/github'
import { generateDemoDashboardData } from '../lib/demoData'
import DashboardClient from './components/DashboardClient'

export const dynamic = 'force-dynamic'

export default async function DashboardPage({
    searchParams,
}: {
    searchParams: Promise<{ demo?: string }>
}) {
    const params = await searchParams
    const forceDemo = params.demo === '1'
    const oauthConfigured = isGitHubAuthConfigured()
    const session = await getSafeSession()

    // No session or explicit ?demo=1 -> instantly show rich interactive Demo Mode!
    if (!session || forceDemo) {
        const demoData = generateDemoDashboardData({
            includeTodayCommit: false,
        })
        return (
            <DashboardClient
                initialData={demoData}
                oauthConfigured={oauthConfigured}
            />
        )
    }

    // Live GitHub session -> fetch real data in a single pass
    try {
        const liveData = await fetchLiveDashboardData()
        return (
            <DashboardClient
                initialData={liveData}
                oauthConfigured={oauthConfigured}
            />
        )
    } catch (err) {
        const message =
            err instanceof Error
                ? err.message
                : 'Unable to reach the GitHub API right now.'
        return (
            <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-16 bg-[var(--bg-canvas)]">
                <div className="max-w-md w-full rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 text-center space-y-4 shadow-sm">
                    <div className="w-12 h-12 mx-auto rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                        <AlertTriangle className="w-6 h-6" />
                    </div>
                    <div>
                        <h1 className="text-lg font-bold text-zinc-900 dark:text-white">
                            Could not load GitHub data
                        </h1>
                        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
                            {message}
                        </p>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
                        <Link
                            href="/dashboard"
                            className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 text-sm font-semibold transition"
                        >
                            <RefreshCw className="w-4 h-4" />
                            Retry
                        </Link>
                        <Link
                            href="/dashboard?demo=1"
                            className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition"
                        >
                            <Play className="w-4 h-4 fill-current" />
                            Open Demo
                        </Link>
                    </div>
                </div>
            </div>
        )
    }
}
