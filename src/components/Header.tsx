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
        <header className="sticky top-0 z-40 w-full border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/90 backdrop-blur-sm">
            <div className="max-w-7xl mx-auto h-14 px-4 sm:px-6 flex items-center justify-between gap-4">
                <div className="flex items-center gap-6">
                    <Link href="/" className="flex items-center gap-2.5 group">
                        <BrandMark className="w-7 h-7 transition-transform group-hover:scale-105" />
                        <span className="text-[15px] font-bold tracking-tight text-[var(--text-primary)]">
                            GitStat
                        </span>
                    </Link>

                    <nav className="hidden sm:flex items-center gap-1">
                        <Link
                            href="/dashboard"
                            className={`px-2.5 py-1.5 rounded-md text-sm font-medium transition inline-flex items-center gap-1.5 ${
                                pathname === '/dashboard'
                                    ? 'bg-[var(--bg-surface-muted)] text-[var(--text-primary)]'
                                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)]/70'
                            }`}
                        >
                            <LayoutDashboard className="w-3.5 h-3.5" />
                            {user ? 'Dashboard' : 'Live Demo'}
                        </Link>
                    </nav>
                </div>

                <div className="flex items-center gap-2">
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
                        className="w-8 h-8 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex items-center justify-center transition cursor-pointer"
                    >
                        {mounted ? (
                            isDark ? (
                                <Sun className="w-4 h-4" />
                            ) : (
                                <Moon className="w-4 h-4" />
                            )
                        ) : (
                            <span className="w-4 h-4" />
                        )}
                    </button>

                    {user ? (
                        <div className="flex items-center gap-2.5 pl-1">
                            <div className="hidden md:flex flex-col items-end leading-tight">
                                <span className="text-xs font-semibold text-[var(--text-primary)]">
                                    {user.name ?? user.login ?? 'Developer'}
                                </span>
                                {user.login && (
                                    <span className="text-[11px] font-mono text-[var(--text-muted)]">
                                        @{user.login}
                                    </span>
                                )}
                            </div>
                            {user.avatar_url && (
                                <Image
                                    src={user.avatar_url}
                                    alt={user.name ?? 'User avatar'}
                                    width={30}
                                    height={30}
                                    className="rounded-full border border-[var(--border-strong)]"
                                />
                            )}
                            <button
                                type="button"
                                onClick={() => signOut({ callbackUrl: '/' })}
                                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--danger-border)] hover:bg-[var(--danger-soft)] hover:text-[var(--danger)] transition cursor-pointer"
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
                                    className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--border-strong)] transition"
                                >
                                    <Play className="w-3 h-3 fill-current" />
                                    Demo
                                </Link>
                            )}
                            <Link
                                href="/signin"
                                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md text-xs font-semibold bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-fg)] transition"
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
