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
            <div className="min-h-[calc(100vh-3.5rem)] flex items-center justify-center px-4 py-16 bg-[var(--bg-canvas)]">
                <div className="max-w-md w-full card-surface p-6 text-center space-y-4">
                    <div className="w-11 h-11 mx-auto rounded-lg border border-[var(--warn-border)] bg-[var(--warn-soft)] text-[var(--warn)] flex items-center justify-center">
                        <AlertTriangle className="w-5 h-5" />
                    </div>
                    <div>
                        <h1 className="text-base font-bold text-[var(--text-primary)]">
                            Could not load GitHub data
                        </h1>
                        <p className="text-xs text-[var(--text-secondary)] mt-1">
                            {message}
                        </p>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
                        <Link
                            href="/dashboard"
                            className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[var(--text-primary)] text-[var(--bg-canvas)] text-xs font-semibold transition hover:opacity-90"
                        >
                            <RefreshCw className="w-3.5 h-3.5" />
                            Retry
                        </Link>
                        <Link
                            href="/dashboard?demo=1"
                            className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-fg)] text-xs font-semibold transition"
                        >
                            <Play className="w-3.5 h-3.5 fill-current" />
                            Open Demo
                        </Link>
                    </div>
                </div>
            </div>
        )
    }
}
