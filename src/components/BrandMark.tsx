export default function BrandMark({
    className = 'w-8 h-8',
}: {
    className?: string
}) {
    return (
        <div
            className={`${className} rounded-md bg-[var(--text-primary)] text-[var(--bg-canvas)] flex items-center justify-center shrink-0`}
        >
            <svg
                viewBox="0 0 24 24"
                fill="none"
                className="w-[62%] h-[62%]"
                aria-hidden="true"
            >
                <path
                    d="M4 16l4.5-4.5 3.5 3.5L20 7"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
                <circle cx="20" cy="7" r="2.5" fill="var(--accent)" />
            </svg>
        </div>
    )
}
