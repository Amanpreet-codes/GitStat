'use client'

import { useState } from 'react'
import { signIn } from 'next-auth/react'
import Link from 'next/link'
import {
    AlertTriangle,
    ArrowRight,
    Check,
    Copy,
    ExternalLink,
    Play,
    ShieldCheck,
} from 'lucide-react'
import BrandMark from './BrandMark'
import GitHubIcon from './GitHubIcon'

const ERROR_MESSAGES: Record<string, { title: string; detail: string }> = {
    OAuthAccountNotLinked: {
        title: 'Account already linked',
        detail: 'This email is associated with another sign-in method. Sign in with the original provider.',
    },
    OAuthCallback: {
        title: 'GitHub callback failed',
        detail: 'Verify your Authorization callback URL in GitHub OAuth settings matches http://localhost:3000/api/auth/callback/github and that GITHUB_SECRET is exact.',
    },
    OAuthSignin: {
        title: 'Could not start GitHub sign-in',
        detail: 'Double-check that GITHUB_ID and GITHUB_SECRET are set in .env.local and restart the dev server.',
    },
    Configuration: {
        title: 'OAuth configuration incomplete',
        detail: 'One or more environment variables (GITHUB_ID, GITHUB_SECRET, NEXTAUTH_SECRET) are missing or invalid.',
    },
    AccessDenied: {
        title: 'Access denied',
        detail: 'GitHub authorization was canceled or denied before completing sign-in.',
    },
    Default: {
        title: 'Sign-in could not be completed',
        detail: 'Check your GitHub OAuth app credentials in .env.local, or explore the full interactive Demo Mode right now.',
    },
}

const ENV_SNIPPET = `GITHUB_ID=your_github_oauth_client_id
GITHUB_SECRET=your_github_oauth_client_secret
NEXTAUTH_SECRET=replace_with_random_32_char_secret
NEXTAUTH_URL=http://localhost:3000`

export default function SignInClient({
    oauthConfigured,
    errorCode,
    errorHint,
    callbackUrl,
}: {
    oauthConfigured: boolean
    errorCode?: string
    errorHint?: string | null
    callbackUrl: string
}) {
    const [loading, setLoading] = useState(false)
    const [copied, setCopied] = useState(false)

    const errorInfo = errorCode
        ? ERROR_MESSAGES[errorCode] || ERROR_MESSAGES.Default
        : null

    const handleGitHubSignIn = async () => {
        if (!oauthConfigured) return
        setLoading(true)
        await signIn('github', { callbackUrl })
    }

    const handleCopyEnv = async () => {
        try {
            await navigator.clipboard.writeText(ENV_SNIPPET)
            setCopied(true)
            setTimeout(() => setCopied(false), 2000)
        } catch {
            // clipboard unavailable
        }
    }

    return (
        <div className="min-h-[calc(100vh-4rem)] bg-grid-pattern flex items-center justify-center px-4 py-12">
            <div className="w-full max-w-lg space-y-6">
                <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-xl shadow-zinc-900/5 dark:shadow-black/40 p-6 sm:p-8">
                    <div className="flex items-center gap-3 mb-6">
                        <BrandMark className="w-10 h-10" />
                        <div>
                            <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-white">
                                Connect GitHub to GitStat
                            </h1>
                            <p className="text-sm text-zinc-500 dark:text-zinc-400">
                                Sync your real commits, streaks, ranks & goals.
                            </p>
                        </div>
                    </div>

                    {errorInfo && (
                        <div className="mb-5 rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 flex items-start gap-3">
                            <AlertTriangle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
                            <div className="text-sm">
                                <p className="font-semibold text-rose-700 dark:text-rose-300">
                                    {errorInfo.title}
                                </p>
                                <p className="text-rose-700/80 dark:text-rose-200/80 mt-0.5">
                                    {errorHint || errorInfo.detail}
                                </p>
                                {errorCode && (
                                    <p className="font-mono text-xs text-rose-600/70 dark:text-rose-300/70 mt-1">
                                        code: {errorCode}
                                    </p>
                                )}
                            </div>
                        </div>
                    )}

                    {!oauthConfigured ? (
                        <div className="mb-6 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4">
                            <div className="flex items-start gap-3">
                                <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                                <div className="text-sm space-y-2 w-full">
                                    <p className="font-semibold text-amber-800 dark:text-amber-200">
                                        GitHub OAuth keys are not configured yet
                                    </p>
                                    <p className="text-amber-800/80 dark:text-amber-200/80 leading-relaxed">
                                        Create an OAuth App in GitHub Settings,
                                        then add these variables to{' '}
                                        <code className="font-mono text-xs px-1.5 py-0.5 rounded bg-amber-500/15">
                                            .env.local
                                        </code>{' '}
                                        and restart{' '}
                                        <code className="font-mono text-xs px-1.5 py-0.5 rounded bg-amber-500/15">
                                            npm run dev
                                        </code>
                                        .
                                    </p>
                                    <div className="relative mt-2">
                                        <pre className="rounded-lg bg-zinc-950 text-zinc-100 p-3 pr-16 text-xs font-mono overflow-x-auto leading-relaxed">
                                            {ENV_SNIPPET}
                                        </pre>
                                        <button
                                            type="button"
                                            onClick={handleCopyEnv}
                                            className="absolute top-2 right-2 inline-flex items-center gap-1 px-2 py-1 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-[11px] font-medium transition cursor-pointer"
                                        >
                                            {copied ? (
                                                <>
                                                    <Check className="w-3 h-3 text-emerald-400" />
                                                    Copied
                                                </>
                                            ) : (
                                                <>
                                                    <Copy className="w-3 h-3" />
                                                    Copy
                                                </>
                                            )}
                                        </button>
                                    </div>
                                    <a
                                        href="https://github.com/settings/developers"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800 dark:text-amber-300 hover:underline pt-1"
                                    >
                                        Open GitHub Developer Settings
                                        <ExternalLink className="w-3 h-3" />
                                    </a>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="mb-5 rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-3.5 flex items-center gap-2.5 text-sm text-emerald-800 dark:text-emerald-200">
                            <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                            <span>
                                GitHub OAuth is configured. Read-only access to
                                your profile &amp; public repos (no write
                                permissions).
                            </span>
                        </div>
                    )}

                    <div className="space-y-3">
                        <button
                            type="button"
                            onClick={handleGitHubSignIn}
                            disabled={!oauthConfigured || loading}
                            className={`w-full inline-flex items-center justify-center gap-2.5 px-4 py-3 rounded-xl text-sm font-semibold transition ${
                                oauthConfigured
                                    ? 'bg-zinc-900 hover:bg-zinc-800 dark:bg-white dark:hover:bg-zinc-200 text-white dark:text-zinc-950 cursor-pointer shadow-sm'
                                    : 'bg-zinc-200 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-500 cursor-not-allowed'
                            }`}
                        >
                            <GitHubIcon className="w-4 h-4" />
                            {loading
                                ? 'Redirecting to GitHub...'
                                : oauthConfigured
                                  ? 'Continue with GitHub'
                                  : 'GitHub OAuth Not Configured'}
                        </button>

                        <div className="relative py-2">
                            <div className="absolute inset-0 flex items-center">
                                <div className="w-full border-t border-zinc-200 dark:border-zinc-800" />
                            </div>
                            <div className="relative flex justify-center text-xs uppercase tracking-wider">
                                <span className="bg-white dark:bg-zinc-900 px-3 text-zinc-400 dark:text-zinc-500 font-medium">
                                    or explore instantly
                                </span>
                            </div>
                        </div>

                        <Link
                            href="/dashboard?demo=1"
                            className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-zinc-950 transition shadow-sm"
                        >
                            <Play className="w-4 h-4 fill-current" />
                            Launch Interactive Demo Dashboard
                            <ArrowRight className="w-4 h-4" />
                        </Link>
                    </div>
                </div>

                <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white/80 dark:bg-zinc-900/70 p-4 text-xs text-zinc-600 dark:text-zinc-400 space-y-1.5">
                    <p className="font-semibold text-zinc-800 dark:text-zinc-200">
                        GitHub OAuth App quick checklist:
                    </p>
                    <p>
                        1. Homepage URL:{' '}
                        <code className="font-mono text-zinc-800 dark:text-zinc-200">
                            http://localhost:3000
                        </code>
                    </p>
                    <p>
                        2. Authorization callback URL:{' '}
                        <code className="font-mono text-zinc-800 dark:text-zinc-200">
                            http://localhost:3000/api/auth/callback/github
                        </code>
                    </p>
                    <p>
                        3. Copy Client ID & generate a Client Secret into{' '}
                        <code className="font-mono text-zinc-800 dark:text-zinc-200">
                            .env.local
                        </code>
                        .
                    </p>
                </div>
            </div>
        </div>
    )
}
