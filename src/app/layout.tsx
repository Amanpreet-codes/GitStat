import type { Metadata } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import './globals.css'
import Header from '@/components/Header'
import Providers from '@/components/Providers'
import { getSafeSession } from './lib/authOptions'

const geistSans = Geist({
    variable: '--font-geist-sans',
    subsets: ['latin'],
})

const geistMono = Geist_Mono({
    variable: '--font-geist-mono',
    subsets: ['latin'],
})

export const metadata: Metadata = {
    title: 'GitStat — Gamify Your GitHub Commits',
    description:
        'Track GitHub commits across repos with streaks, gym-style ranks, goals, achievements, streak-break reminders, and interactive charts.',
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
                className={`${geistSans.variable} ${geistMono.variable} font-sans antialiased min-h-screen flex flex-col`}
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
