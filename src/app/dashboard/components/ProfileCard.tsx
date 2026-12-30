import { GitHubUser } from '@/app/lib/github'
import Image from 'next/image'
import { ExternalLink, Users } from 'lucide-react'

interface ProfileCardProps {
    user: GitHubUser
    repoCount: number
    totalStars: number
}

export default function ProfileCard({
    user,
    repoCount,
    totalStars,
}: ProfileCardProps) {
    return (
        <div className="card-surface p-5 space-y-4">
            <div className="flex items-center gap-3">
                <Image
                    src={user.avatar_url}
                    alt={`${user.login} avatar`}
                    width={48}
                    height={48}
                    className="rounded-full border border-[var(--border-strong)] shrink-0"
                />
                <div className="min-w-0">
                    <h2 className="text-sm font-bold text-[var(--text-primary)] truncate">
                        {user.name ?? user.login}
                    </h2>
                    <p className="text-xs font-mono text-[var(--text-muted)] truncate">
                        @{user.login}
                    </p>
                </div>
            </div>

            {user.bio && (
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                    {user.bio}
                </p>
            )}

            <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="card-muted p-2.5">
                    <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                        Repos
                    </p>
                    <p className="font-mono tabular-nums font-bold text-base text-[var(--text-primary)]">
                        {repoCount}
                    </p>
                </div>
                <div className="card-muted p-2.5">
                    <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                        Stars
                    </p>
                    <p className="font-mono tabular-nums font-bold text-base text-[var(--text-primary)]">
                        {totalStars}
                    </p>
                </div>
            </div>

            <div className="flex items-center gap-1.5 pt-2.5 border-t border-[var(--border-subtle)] text-xs text-[var(--text-muted)]">
                <Users className="w-3.5 h-3.5" />
                <strong className="text-[var(--text-primary)] font-mono tabular-nums">
                    {user.followers}
                </strong>{' '}
                followers ·{' '}
                <strong className="text-[var(--text-primary)] font-mono tabular-nums">
                    {user.following}
                </strong>{' '}
                following
            </div>

            <a
                href={user.html_url}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)] hover:underline"
            >
                View GitHub Profile
                <ExternalLink className="w-3 h-3" />
            </a>
        </div>
    )
}
