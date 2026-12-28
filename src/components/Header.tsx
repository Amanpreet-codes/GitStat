'use client'

import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { signOut } from 'next-auth/react'
import { useEffect, useState } from 'react'
import { useTheme } from 'next-themes'
import { LogOut, Moon, Sun, Play, LayoutDashboard } from 'lucide-react'
import BrandMark from './BrandMark'

interface Props {
    user: {
        name: string | null
        avatar_url: string | null
        login: string | null
    } | null
}

export default function Header({ user }: Props) {
    const { setTheme, resolvedTheme } = useTheme()
    const [mounted, setMounted] = useState(false)
    const pathname = usePathname()

    useEffect(() => {
        setMounted(true)
    }, [])

    const isDark = resolvedTheme === 'dark'

    return (
        <header className="sticky top-0 z-40 w-full border-b border-zinc-200/80 dark:border-zinc-800/80 bg-white/80 dark:bg-zinc-950/80 backdrop-blur-md">
            <div className="max-w-7xl mx-auto h-16 px-4 sm:px-6 flex items-center justify-between gap-4">
                <div className="flex items-center gap-6">
                    <Link
                        href="/"
                        className="flex items-center gap-2.5 group"
                    >
                        <BrandMark className="w-8 h-8 transition-transform group-hover:scale-105" />
                        <span className="text-lg font-bold tracking-tight text-zinc-900 dark:text-white">
                            Git<span className="text-emerald-600 dark:text-emerald-400">Stat</span>
                        </span>
                    </Link>

                    <nav className="hidden sm:flex items-center gap-1">
                        <Link
                            href="/dashboard"
                            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition inline-flex items-center gap-1.5 ${
                                pathname === '/dashboard'
                                    ? 'bg-zinc-100 dark:bg-zinc-900 text-zinc-900 dark:text-white'
                                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100/70 dark:hover:bg-zinc-900/70'
                            }`}
                        >
                            <LayoutDashboard className="w-3.5 h-3.5" />
                            {user ? 'Dashboard' : 'Live Demo'}
                        </Link>
                    </nav>
                </div>

                <div className="flex items-center gap-2 sm:gap-3">
                    <button
                        type="button"
                        aria-label="Toggle theme"
                        title={
                            mounted
                                ? isDark
                                    ? 'Switch to light mode'
                                    : 'Switch to dark mode'
                                : 'Toggle theme'
                        }
                        onClick={() => setTheme(isDark ? 'light' : 'dark')}
                        className="w-9 h-9 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 flex items-center justify-center transition cursor-pointer"
                    >
                        {mounted ? (
                            isDark ? (
                                <Sun className="w-4 h-4 text-amber-400" />
                            ) : (
                                <Moon className="w-4 h-4 text-zinc-700" />
                            )
                        ) : (
                            <span className="w-4 h-4" />
                        )}
                    </button>

                    {user ? (
                        <div className="flex items-center gap-2.5 pl-1">
                            <div className="hidden md:flex flex-col items-end leading-tight">
                                <span className="text-xs font-semibold text-zinc-900 dark:text-white">
                                    {user.name ?? user.login ?? 'Developer'}
                                </span>
                                {user.login && (
                                    <span className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400">
                                        @{user.login}
                                    </span>
                                )}
                            </div>
                            {user.avatar_url && (
                                <Image
                                    src={user.avatar_url}
                                    alt={user.name ?? 'User avatar'}
                                    width={34}
                                    height={34}
                                    className="rounded-full ring-2 ring-emerald-500/30"
                                />
                            )}
                            <button
                                type="button"
                                onClick={() => signOut({ callbackUrl: '/' })}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-600 dark:hover:text-rose-400 transition cursor-pointer"
                            >
                                <LogOut className="w-3.5 h-3.5" />
                                <span className="hidden sm:inline">Sign Out</span>
                            </button>
                        </div>
                    ) : (
                        <div className="flex items-center gap-2">
                            {pathname !== '/dashboard' && (
                                <Link
                                    href="/dashboard?demo=1"
                                    className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition"
                                >
                                    <Play className="w-3.5 h-3.5 text-emerald-500 fill-emerald-500" />
                                    Demo
                                </Link>
                            )}
                            <Link
                                href="/signin"
                                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-sm font-semibold bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-zinc-950 transition shadow-sm"
                            >
                                Sign in
                            </Link>
                        </div>
                    )}
                </div>
            </div>
        </header>
    )
}
