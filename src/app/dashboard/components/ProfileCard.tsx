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
        <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 shadow-sm space-y-4">
            <div className="flex items-center gap-3.5">
                <Image
                    src={user.avatar_url}
                    alt={`${user.login} avatar`}
                    width={56}
                    height={56}
                    className="rounded-full ring-2 ring-emerald-500/30 shrink-0"
                />
                <div className="min-w-0">
                    <h2 className="text-base font-bold text-zinc-900 dark:text-white truncate">
                        {user.name ?? user.login}
                    </h2>
                    <p className="text-xs font-mono text-zinc-500 dark:text-zinc-400 truncate">
                        @{user.login}
                    </p>
                </div>
            </div>

            {user.bio && (
                <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    {user.bio}
                </p>
            )}

            <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div className="rounded-xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200/70 dark:border-zinc-800 p-2.5">
                    <p className="text-zinc-500 dark:text-zinc-400">Repos</p>
                    <p className="font-mono font-bold text-base text-zinc-900 dark:text-white">
                        {repoCount}
                    </p>
                </div>
                <div className="rounded-xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200/70 dark:border-zinc-800 p-2.5">
                    <p className="text-zinc-500 dark:text-zinc-400">Stars</p>
                    <p className="font-mono font-bold text-base text-zinc-900 dark:text-white">
                        {totalStars}
                    </p>
                </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-zinc-100 dark:border-zinc-800 text-xs text-zinc-500 dark:text-zinc-400">
                <span className="inline-flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5" />
                    <strong className="text-zinc-900 dark:text-white font-mono">
                        {user.followers}
                    </strong>{' '}
                    followers ·{' '}
                    <strong className="text-zinc-900 dark:text-white font-mono">
                        {user.following}
                    </strong>{' '}
                    following
                </span>
            </div>

            <a
                href={user.html_url}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
            >
                View GitHub Profile
                <ExternalLink className="w-3 h-3" />
            </a>
        </div>
    )
}
