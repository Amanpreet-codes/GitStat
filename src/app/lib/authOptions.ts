import GithubProvider from 'next-auth/providers/github'
import { getServerSession, NextAuthOptions, Session } from 'next-auth'

export function isGitHubAuthConfigured(): boolean {
    return Boolean(
        process.env.GITHUB_ID &&
            process.env.GITHUB_SECRET &&
            process.env.GITHUB_ID.trim() !== '' &&
            process.env.GITHUB_SECRET.trim() !== '' &&
            (process.env.NEXTAUTH_SECRET ||
                process.env.NODE_ENV !== 'production')
    )
}

// Stores only a sanitized, non-secret reason from the latest OAuth error
// on globalThis so /signin can read what failed across route bundles.
const globalForAuthHint = globalThis as typeof globalThis & {
    __gitstatLastOAuthErrorHint?: string | null
}

export function consumeLastOAuthErrorHint(): string | null {
    const hint = globalForAuthHint.__gitstatLastOAuthErrorHint ?? null
    globalForAuthHint.__gitstatLastOAuthErrorHint = null
    return hint
}

function sanitizeErrorHint(err: unknown): string | null {
    if (!err) return null
    const raw =
        err instanceof Error
            ? err.message
            : typeof err === 'object' && 'error' in err
              ? String((err as { error: unknown }).error)
              : String(err)

    if (/state cookie was missing/i.test(raw)) {
        return 'State cookie was missing. Make sure you start and finish sign-in on the exact same host (http://localhost:3000, not 127.0.0.1) and cookies are allowed.'
    }
    if (/state value could not be parsed|decryption/i.test(raw)) {
        return 'State cookie could not be decrypted (usually because NEXTAUTH_SECRET changed while the server was running). Restart npm run dev, clear localhost cookies, and try again.'
    }
    if (/state mismatch/i.test(raw)) {
        return 'OAuth state mismatch. Avoid double-clicking Sign in and try again in a fresh tab on http://localhost:3000.'
    }
    if (/timeout/i.test(raw)) {
        return 'Timed out waiting for GitHub. Check your network connection and retry.'
    }
    if (/incorrect_client_credentials/i.test(raw)) {
        return 'GitHub rejected GITHUB_ID or GITHUB_SECRET (incorrect_client_credentials).'
    }
    if (/redirect_uri_mismatch/i.test(raw)) {
        return 'GitHub rejected the callback URL (redirect_uri_mismatch). Set it to http://localhost:3000/api/auth/callback/github.'
    }
    if (/bad_verification_code/i.test(raw)) {
        return 'GitHub authorization code expired or was already used (bad_verification_code). Click Continue with GitHub again.'
    }
    if (/reading 'email'/i.test(raw)) {
        return 'GitHub did not return a primary email address for your account.'
    }
    // Never leak tokens/secrets; keep only a short safe snippet
    const safe = raw
        .replace(/gh[pousr]_[A-Za-z0-9_]+/g, '[redacted]')
        .replace(/access_token=[^&\s]+/gi, 'access_token=[redacted]')
        .replace(/client_secret=[^&\s]+/gi, 'client_secret=[redacted]')
        .slice(0, 180)
    return safe || null
}

export async function getSafeSession(): Promise<Session | null> {
    if (
        process.env.NODE_ENV === 'production' &&
        !process.env.NEXTAUTH_SECRET
    ) {
        return null
    }
    try {
        return await getServerSession(authOptions)
    } catch {
        return null
    }
}

export const authOptions: NextAuthOptions = {
    providers: [
        GithubProvider({
            clientId: process.env.GITHUB_ID || 'missing-github-client-id',
            clientSecret:
                process.env.GITHUB_SECRET || 'missing-github-client-secret',
            issuer: 'https://github.com/login/oauth',
            httpOptions: {
                timeout: 10000,
            },
            authorization: {
                params: {
                    scope: 'read:user user:email public_repo',
                },
            },
            userinfo: {
                url: 'https://api.github.com/user',
                async request({ tokens }) {
                    const tokenErr = (
                        tokens as unknown as {
                            error?: string
                            error_description?: string
                        }
                    ).error
                    if (tokenErr) {
                        const desc = (
                            tokens as unknown as { error_description?: string }
                        ).error_description
                        throw new Error(
                            `${tokenErr}${desc ? `: ${desc}` : ''}`
                        )
                    }
                    if (!tokens.access_token) {
                        throw new Error(
                            'GitHub token exchange returned no access_token.'
                        )
                    }

                    const headers = {
                        Authorization: `Bearer ${tokens.access_token}`,
                        Accept: 'application/vnd.github+json',
                        'X-GitHub-Api-Version': '2022-11-28',
                        'User-Agent': 'GitStat-App',
                    }

                    const userRes = await fetch('https://api.github.com/user', {
                        headers,
                    })
                    if (!userRes.ok) {
                        throw new Error(
                            `GitHub /user request failed (${userRes.status})`
                        )
                    }
                    const profile = (await userRes.json()) as {
                        id: number
                        login: string
                        name?: string | null
                        email?: string | null
                        avatar_url?: string | null
                    }

                    let resolvedEmail: string | undefined =
                        profile.email ?? undefined

                    // Safely fetch primary email without crashing if GitHub returns []
                    if (!resolvedEmail) {
                        try {
                            const emailRes = await fetch(
                                'https://api.github.com/user/emails',
                                { headers }
                            )
                            if (emailRes.ok) {
                                const emails = (await emailRes.json()) as Array<{
                                    email: string
                                    primary?: boolean
                                    verified?: boolean
                                }>
                                if (Array.isArray(emails) && emails.length > 0) {
                                    const picked =
                                        emails.find((e) => e.primary && e.verified) ??
                                        emails.find((e) => e.primary) ??
                                        emails[0]
                                    resolvedEmail = picked?.email ?? undefined
                                }
                            }
                        } catch {
                            // Email is optional for GitStat
                        }
                    }

                    return {
                        id: profile.id,
                        login: profile.login,
                        name: profile.name ?? undefined,
                        email: resolvedEmail,
                        avatar_url: profile.avatar_url ?? undefined,
                    }
                },
            },
            profile(profile) {
                return {
                    id: profile.id.toString(),
                    name: profile.name ?? profile.login,
                    email: profile.email ?? null,
                    image: profile.avatar_url ?? null,
                    login: profile.login,
                }
            },
        }),
    ],
    secret:
        process.env.NEXTAUTH_SECRET ||
        (process.env.NODE_ENV !== 'production'
            ? 'gitstat-local-dev-secret-change-in-env'
            : undefined),
    session: {
        strategy: 'jwt',
    },
    pages: {
        signIn: '/signin',
        error: '/signin',
    },
    logger: {
        error(code, metadata) {
            if (code === 'OAUTH_CALLBACK_ERROR' || code === 'OAUTH_CALLBACK_HANDLER_ERROR') {
                const candidate =
                    metadata &&
                    typeof metadata === 'object' &&
                    'error' in metadata
                        ? (metadata as { error: unknown }).error
                        : metadata
                globalForAuthHint.__gitstatLastOAuthErrorHint =
                    sanitizeErrorHint(candidate)
            }
            console.error('[next-auth][error]', code, metadata)
        },
        warn(code) {
            console.warn('[next-auth][warn]', code)
        },
    },
    callbacks: {
        async jwt({ token, account, profile }) {
            if (account) {
                token.accessToken = account.access_token
            }
            if (
                profile &&
                'login' in profile &&
                typeof profile.login === 'string'
            ) {
                token.login = profile.login
            }
            return token
        },
        async session({ session, token }) {
            if (token?.accessToken) {
                session.accessToken = token.accessToken
            }
            if (session.user && token?.login) {
                session.user.login = token.login
            }
            return session
        },
    },
}
