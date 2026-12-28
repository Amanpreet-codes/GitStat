'use client'

import { useMemo, useState } from 'react'
import { ExternalLink, GitCommitHorizontal, Search } from 'lucide-react'
import { GitHubCommit } from '@/app/lib/github'
import { getLanguageColor } from '@/app/lib/chart'

function formatRelative(iso: string): string {
    const diffMs = Date.now() - new Date(iso).getTime()
    const mins = Math.floor(diffMs / 60000)
    if (mins < 1) return 'just now'
    if (mins < 60) return `${mins}m ago`
    const hrs = Math.floor(mins / 60)
    if (hrs < 24) return `${hrs}h ago`
    const days = Math.floor(hrs / 24)
    if (days < 30) return `${days}d ago`
    return new Date(iso).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
    })
}

export default function RecentActivityCard({
    commits,
    limit = 20,
}: {
    commits: GitHubCommit[]
    limit?: number
}) {
    const [search, setSearch] = useState('')
    const [repoFilter, setRepoFilter] = useState('all')

    const repoNames = useMemo(
        () =>
            Array.from(
                new Set(commits.map((c) => c.repoName).filter(Boolean))
            ) as string[],
        [commits]
    )

    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase()
        return commits
            .filter((c) => {
                if (repoFilter !== 'all' && c.repoName !== repoFilter)
                    return false
                if (
                    q &&
                    !c.commit.message.toLowerCase().includes(q) &&
                    !(c.repoName || '').toLowerCase().includes(q)
                )
                    return false
                return true
            })
            .slice(0, limit)
    }, [commits, search, repoFilter, limit])

    return (
        <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 sm:p-6 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                    <h2 className="text-base font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                        <GitCommitHorizontal className="w-4 h-4 text-emerald-500" />
                        Commit Session Log
                    </h2>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                        Recent pushes across your repositories
                    </p>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                    <div className="relative">
                        <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                        <input
                            type="text"
                            placeholder="Filter commits..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="pl-8 pr-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-xs text-zinc-900 dark:text-white placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 w-40 sm:w-48"
                        />
                    </div>
                    <select
                        value={repoFilter}
                        onChange={(e) => setRepoFilter(e.target.value)}
                        className="px-2.5 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-xs font-medium text-zinc-800 dark:text-zinc-200"
                    >
                        <option value="all">All repos</option>
                        {repoNames.map((name) => (
                            <option key={name} value={name}>
                                {name}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            {filtered.length === 0 ? (
                <p className="text-sm text-center text-zinc-500 dark:text-zinc-400 py-8">
                    No matching commits found.
                </p>
            ) : (
                <div className="divide-y divide-zinc-100 dark:divide-zinc-800/80 max-h-[420px] overflow-y-auto pr-1">
                    {filtered.map((c) => {
                        const firstLine = c.commit.message.split('\n')[0]
                        return (
                            <div
                                key={c.sha}
                                className="py-3 flex items-start justify-between gap-3 group"
                            >
                                <div className="flex items-start gap-3 min-w-0">
                                    <span
                                        className="w-2.5 h-2.5 rounded-full mt-1.5 shrink-0"
                                        style={{
                                            backgroundColor: getLanguageColor(
                                                c.language
                                            ),
                                        }}
                                    />
                                    <div className="min-w-0">
                                        <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100 truncate">
                                            {firstLine}
                                        </p>
                                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
                                            {c.repoName && (
                                                <span className="font-mono font-semibold text-zinc-700 dark:text-zinc-300">
                                                    {c.repoName}
                                                </span>
                                            )}
                                            <span>·</span>
                                            <span>
                                                {formatRelative(
                                                    c.commit.author.date
                                                )}
                                            </span>
                                            <span>·</span>
                                            <span className="font-mono">
                                                {c.sha.slice(0, 7)}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <a
                                    href={c.html_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    title="View on GitHub"
                                    className="p-1.5 rounded-lg text-zinc-400 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition shrink-0"
                                >
                                    <ExternalLink className="w-3.5 h-3.5" />
                                </a>
                            </div>
                        )
                    })}
                </div>
            )}
        </div>
    )
}
