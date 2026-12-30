import { RankTier } from '@/app/lib/ranks'

export default function RankBadge({
    rank,
    size = 'md',
}: {
    rank: RankTier
    size?: 'sm' | 'md' | 'lg'
}) {
    const dims =
        size === 'sm'
            ? 'w-7 h-7'
            : size === 'lg'
              ? 'w-12 h-12'
              : 'w-9 h-9'

    return (
        <div
            className={`${dims} rounded-lg border flex items-center justify-center shrink-0 bg-[var(--bg-surface-muted)]`}
            style={{ borderColor: rank.color }}
            title={`${rank.name} · ${rank.division}`}
        >
            <svg
                viewBox="0 0 24 24"
                className="w-[60%] h-[60%]"
                fill="none"
                aria-hidden="true"
            >
                <path
                    d="M12 2.75L19.5 6.8v5.9c0 4.05-3.05 6.95-7.5 8.05-4.45-1.1-7.5-4-7.5-8.05V6.8L12 2.75z"
                    fill={rank.color}
                    fillOpacity="0.16"
                    stroke={rank.color}
                    strokeWidth="1.9"
                    strokeLinejoin="round"
                />
                <path
                    d="M8.7 12.2l2.2 2.2 4.4-4.4"
                    stroke={rank.color}
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
            </svg>
        </div>
    )
}
