export default function BrandMark({ className = 'w-8 h-8' }: { className?: string }) {
    return (
        <div
            className={`${className} rounded-lg bg-gradient-to-br from-emerald-500 via-teal-500 to-cyan-600 flex items-center justify-center shadow-sm shadow-emerald-500/20 text-white shrink-0`}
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
                <circle cx="4" cy="16" r="1.8" fill="currentColor" />
                <circle cx="8.5" cy="11.5" r="1.8" fill="currentColor" />
                <circle cx="12" cy="15" r="1.8" fill="currentColor" />
                <circle cx="20" cy="7" r="2.2" fill="currentColor" />
            </svg>
        </div>
    )
}
