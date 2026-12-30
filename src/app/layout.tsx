import type { Metadata } from 'next'
import { Space_Grotesk, JetBrains_Mono } from 'next/font/google'
import './globals.css'
import Header from '@/components/Header'
import Providers from '@/components/Providers'
import { getSafeSession } from './lib/authOptions'

const spaceGrotesk = Space_Grotesk({
    variable: '--font-space-grotesk',
    subsets: ['latin'],
    weight: ['400', '500', '600', '700'],
})

const jetbrainsMono = JetBrains_Mono({
    variable: '--font-jetbrains-mono',
    subsets: ['latin'],
    weight: ['400', '500', '600', '700'],
})

export const metadata: Metadata = {
    title: 'GitStat — Commit Training Log',
    description:
        'Track GitHub commits across repos with streaks, ranks, goals, achievements, streak-break reminders, and crisp analytics.',
}

export default async function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode
}>) {
    const session = await getSafeSession()
    return (
        <html lang="en" suppressHydrationWarning>
            <body
                className={`${spaceGrotesk.variable} ${jetbrainsMono.variable} font-sans antialiased min-h-screen flex flex-col`}
            >
                <Providers>
                    <Header
                        user={
                            session
                                ? {
                                      name: session.user?.name ?? null,
                                      login: session.user?.login ?? null,
                                      avatar_url: session.user?.image ?? null,
                                  }
                                : null
                        }
                    />
                    <main className="flex-1">{children}</main>
                </Providers>
            </body>
        </html>
    )
}
