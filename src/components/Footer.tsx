import Link from 'next/link'
import BrandMark from './BrandMark'

export default function Footer() {
    return (
        <footer className="border-t border-zinc-200/80 dark:border-zinc-800/80 bg-white/60 dark:bg-zinc-950/60 mt-16">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-zinc-500 dark:text-zinc-400">
                <div className="flex items-center gap-2.5">
                    <BrandMark className="w-6 h-6" />
                    <span className="font-semibold text-zinc-800 dark:text-zinc-200">
                        GitStat
                    </span>
                    <span className="text-zinc-300 dark:text-zinc-700">·</span>
                    <span>Train your commit habit like a lift.</span>
                </div>
                <div className="flex items-center gap-5">
                    <Link
                        href="/dashboard?demo=1"
                        className="hover:text-zinc-900 dark:hover:text-white transition"
                    >
                        Live Demo
                    </Link>
                    <Link
                        href="/signin"
                        className="hover:text-zinc-900 dark:hover:text-white transition"
                    >
                        Connect GitHub
                    </Link>
                    <a
                        href="https://github.com/Amanpreet-codes/GitStat"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:text-zinc-900 dark:hover:text-white transition"
                    >
                        GitHub Repo
                    </a>
                </div>
            </div>
        </footer>
    )
}
