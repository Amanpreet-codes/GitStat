import { redirect } from 'next/navigation'
import {
    consumeLastOAuthErrorHint,
    getSafeSession,
    isGitHubAuthConfigured,
} from '../lib/authOptions'
import SignInClient from '@/components/SignInClient'

export default async function SignInPage({
    searchParams,
}: {
    searchParams: Promise<{ error?: string; callbackUrl?: string }>
}) {
    const session = await getSafeSession()
    if (session) {
        redirect('/dashboard')
    }

    const params = await searchParams
    const oauthConfigured = isGitHubAuthConfigured()
    const errorHint = params.error ? consumeLastOAuthErrorHint() : null

    return (
        <SignInClient
            oauthConfigured={oauthConfigured}
            errorCode={params.error}
            errorHint={errorHint}
            callbackUrl={params.callbackUrl || '/dashboard'}
        />
    )
}
