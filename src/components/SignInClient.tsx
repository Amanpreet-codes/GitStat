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
        detail: 'Verify your Authorization callback URL in GitHub OAuth settings matches your domain and that GITHUB_SECRET is exact.',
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
        detail: 'Check your GitHub OAuth app credentials, or explore the full interactive Demo Mode right now.',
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
        <div className="min-h-[calc(100vh-3.5rem)] flex items-center justify-center px-4 py-12">
            <div className="w-full max-w-md space-y-5">
                <div className="card-surface p-6 sm:p-8">
                    <div className="flex items-center gap-3 mb-6">
                        <BrandMark className="w-9 h-9" />
                        <div>
                            <h1 className="text-lg font-bold tracking-tight text-[var(--text-primary)]">
                                Connect GitHub
                            </h1>
                            <p className="text-xs text-[var(--text-muted)]">
                                Sync commits, streaks, ranks &amp; goals.
                            </p>
                        </div>
                    </div>

                    {errorInfo && (
                        <div className="mb-5 rounded-lg border border-[var(--danger-border)] bg-[var(--danger-soft)] p-3.5 flex items-start gap-2.5">
                            <AlertTriangle className="w-4 h-4 text-[var(--danger)] shrink-0 mt-0.5" />
                            <div className="text-xs space-y-1">
                                <p className="font-semibold text-[var(--danger)]">
                                    {errorInfo.title}
                                </p>
                                <p className="text-[var(--text-secondary)] leading-relaxed">
                                    {errorHint || errorInfo.detail}
                                </p>
                                {errorCode && (
                                    <p className="font-mono text-[11px] text-[var(--text-muted)]">
                                        code: {errorCode}
                                    </p>
                                )}
                            </div>
                        </div>
                    )}

                    {!oauthConfigured ? (
                        <div className="mb-5 rounded-lg border border-[var(--warn-border)] bg-[var(--warn-soft)] p-3.5">
                            <div className="flex items-start gap-2.5">
                                <AlertTriangle className="w-4 h-4 text-[var(--warn)] shrink-0 mt-0.5" />
                                <div className="text-xs space-y-2 w-full">
                                    <p className="font-semibold text-[var(--warn)]">
                                        GitHub OAuth keys are not configured yet
                                    </p>
                                    <p className="text-[var(--text-secondary)] leading-relaxed">
                                        Create an OAuth App in GitHub Settings,
                                        add these variables to{' '}
                                        <code className="font-mono px-1 py-0.5 rounded bg-[var(--bg-surface-muted)]">
                                            .env.local
                                        </code>
                                        , and restart{' '}
                                        <code className="font-mono px-1 py-0.5 rounded bg-[var(--bg-surface-muted)]">
                                            npm run dev
                                        </code>
                                        .
                                    </p>
                                    <div className="relative mt-2">
                                        <pre className="rounded-md bg-[#141413] text-[#f2f0ec] p-3 pr-16 text-[11px] font-mono overflow-x-auto leading-relaxed">
                                            {ENV_SNIPPET}
                                        </pre>
                                        <button
                                            type="button"
                                            onClick={handleCopyEnv}
                                            className="absolute top-2 right-2 inline-flex items-center gap-1 px-2 py-1 rounded bg-[#292826] hover:bg-[#3a3835] text-[#f2f0ec] text-[10px] font-medium transition cursor-pointer"
                                        >
                                            {copied ? (
                                                <>
                                                    <Check className="w-3 h-3" />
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
                                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--text-primary)] hover:underline pt-1"
                                    >
                                        Open GitHub Developer Settings
                                        <ExternalLink className="w-3 h-3" />
                                    </a>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="mb-5 rounded-lg border border-[var(--ok-border)] bg-[var(--ok-soft)] p-3 flex items-center gap-2 text-xs text-[var(--ok)]">
                            <ShieldCheck className="w-4 h-4 shrink-0" />
                            <span>
                                Read-only access to your profile &amp; public
                                repos (no write permissions).
                            </span>
                        </div>
                    )}

                    <div className="space-y-3">
                        <button
                            type="button"
                            onClick={handleGitHubSignIn}
                            disabled={!oauthConfigured || loading}
                            className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition ${
                                oauthConfigured
                                    ? 'bg-[var(--text-primary)] hover:opacity-90 text-[var(--bg-canvas)] cursor-pointer'
                                    : 'bg-[var(--bg-surface-muted)] text-[var(--text-muted)] cursor-not-allowed'
                            }`}
                        >
                            <GitHubIcon className="w-4 h-4" />
                            {loading
                                ? 'Redirecting to GitHub...'
                                : oauthConfigured
                                  ? 'Continue with GitHub'
                                  : 'GitHub OAuth Not Configured'}
                        </button>

                        <div className="relative py-1">
                            <div className="absolute inset-0 flex items-center">
                                <div className="w-full border-t border-[var(--border-subtle)]" />
                            </div>
                            <div className="relative flex justify-center text-[10px] uppercase tracking-widest">
                                <span className="bg-[var(--bg-surface)] px-3 text-[var(--text-muted)] font-mono">
                                    or
                                </span>
                            </div>
                        </div>

                        <Link
                            href="/dashboard?demo=1"
                            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-fg)] transition"
                        >
                            <Play className="w-3.5 h-3.5 fill-current" />
                            Open Interactive Demo
                            <ArrowRight className="w-4 h-4" />
                        </Link>
                    </div>
                </div>

                <div className="card-surface p-4 text-xs text-[var(--text-secondary)] space-y-1">
                    <p className="font-semibold text-[var(--text-primary)] mb-1.5">
                        Callback URL checklist
                    </p>
                    <p>
                        Local:{' '}
                        <code className="font-mono text-[11px] text-[var(--text-primary)]">
                            http://localhost:3000/api/auth/callback/github
                        </code>
                    </p>
                    <p>
                        Prod:{' '}
                        <code className="font-mono text-[11px] text-[var(--text-primary)]">
                            https://devtracker.amanpreetcodes.dev/api/auth/callback/github
                        </code>
                    </p>
                </div>
            </div>
        </div>
    )
}
