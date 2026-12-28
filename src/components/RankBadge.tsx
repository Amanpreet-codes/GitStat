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
              ? 'w-14 h-14'
              : 'w-10 h-10'

    return (
        <div
            className={`${dims} rounded-xl bg-gradient-to-br ${rank.gradient} p-[2px] shadow-sm shrink-0`}
            title={`${rank.name} · ${rank.division}`}
        >
            <div className="w-full h-full rounded-[10px] bg-white dark:bg-zinc-950 flex items-center justify-center">
                <svg
                    viewBox="0 0 24 24"
                    className="w-[62%] h-[62%]"
                    fill="none"
                    aria-hidden="true"
                >
                    <path
                        d="M12 2.5L20 7v6.2c0 4.2-3.2 7.2-8 8.3-4.8-1.1-8-4.1-8-8.3V7l8-4.5z"
                        fill={rank.color}
                        fillOpacity="0.18"
                        stroke={rank.color}
                        strokeWidth="1.9"
                        strokeLinejoin="round"
                    />
                    <path
                        d="M8.5 12.2l2.3 2.3 4.7-4.7"
                        stroke={rank.color}
                        strokeWidth="2.1"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                </svg>
            </div>
        </div>
    )
}
