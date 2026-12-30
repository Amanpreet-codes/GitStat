import Link from 'next/link'
import BrandMark from './BrandMark'

export default function Footer() {
    return (
        <footer className="border-t border-[var(--border-subtle)] mt-16">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[var(--text-muted)]">
                <div className="flex items-center gap-2.5">
                    <BrandMark className="w-5 h-5" />
                    <span className="font-semibold text-[var(--text-primary)]">
                        GitStat
                    </span>
                    <span>·</span>
                    <span>Train your commit habit like a lift.</span>
                </div>
                <div className="flex items-center gap-5">
                    <Link
                        href="/dashboard?demo=1"
                        className="hover:text-[var(--text-primary)] transition"
                    >
                        Live Demo
                    </Link>
                    <Link
                        href="/signin"
                        className="hover:text-[var(--text-primary)] transition"
                    >
                        Connect GitHub
                    </Link>
                    <a
                        href="https://github.com/Amanpreet-codes/GitStat"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:text-[var(--text-primary)] transition"
                    >
                        Source
                    </a>
                </div>
            </div>
        </footer>
    )
}
