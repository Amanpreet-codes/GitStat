import { getServerSession } from 'next-auth'
import { authOptions } from './authOptions'

const GITHUB_API = 'https://api.github.com'

export interface GitHubUser {
    login: string
    avatar_url: string
    html_url: string
    name: string | null
    bio?: string | null
    followers: number
    following: number
    public_repos?: number
    created_at?: string
}

export interface GitHubRepo {
    name: string
    full_name: string
    description?: string | null
    html_url?: string
    stargazers_count: number
    forks_count?: number
    open_issues_count?: number
    language: string | null
    pushed_at: string
    private?: boolean
}

export interface GitHubCommit {
    sha: string
    commit: {
        message: string
        author: {
            name: string
            date: string
        }
    }
    html_url: string
    author?: {
        login?: string
        avatar_url?: string
    } | null
    repoName?: string
    repoOwner?: string
    language?: string | null
}

export interface CommitCountsPerRepo {
    repo: string
    owner: string
    count: number
    language?: string | null
    stars?: number
}

export interface CommitCountsResult {
    total: number
    perRepo: CommitCountsPerRepo[]
}

export interface DashboardPayload {
    mode: 'live' | 'demo'
    user: GitHubUser
    repos: GitHubRepo[]
    commits: GitHubCommit[]
    generatedAt: string
}

export async function githubRequest<T>(
    endpoint: string,
    options?: RequestInit
): Promise<T> {
    const session = await getServerSession(authOptions)

    if (!session?.accessToken) {
        throw new Error('No GitHub access token found in session')
    }

    const res = await fetch(`${GITHUB_API}${endpoint}`, {
        ...options,
        headers: {
            Authorization: `Bearer ${session.accessToken}`,
            Accept: 'application/vnd.github+json',
            'X-GitHub-Api-Version': '2022-11-28',
            ...options?.headers,
        },
        next: { revalidate: 300 },
    })

    if (
        res.status === 403 &&
        res.headers.get('X-RateLimit-Remaining') === '0'
    ) {
        throw new Error('GitHub API rate limit exceeded. Try again shortly.')
    }

    if (!res.ok) {
        const text = await res.text().catch(() => '')
        throw new Error(
            `GitHub API error ${res.status}: ${text || res.statusText}`
        )
    }

    return res.json() as Promise<T>
}

export async function getGitHubUser(): Promise<GitHubUser> {
    return githubRequest<GitHubUser>('/user')
}

export async function getGitHubRepos(): Promise<GitHubRepo[]> {
    return githubRequest<GitHubRepo[]>(
        '/user/repos?per_page=100&sort=pushed&direction=desc&affiliation=owner,collaborator'
    )
}

export async function getRepoCommits(
    owner: string,
    repo: string,
    options?: { author?: string; since?: string; perPage?: number }
): Promise<GitHubCommit[]> {
    const params = new URLSearchParams({
        per_page: String(options?.perPage ?? 100),
    })
    if (options?.author) params.set('author', options.author)
    if (options?.since) params.set('since', options.since)

    const commits = await githubRequest<GitHubCommit[]>(
        `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/commits?${params.toString()}`
    )

    return commits.map((c) => ({
        ...c,
        repoName: repo,
        repoOwner: owner,
    }))
}

export async function getCommitCounts(
    days = 30,
    repoLimit = 12
): Promise<CommitCountsResult> {
    const [user, repos] = await Promise.all([getGitHubUser(), getGitHubRepos()])
    const username = user.login

    const topRepos = [...repos]
        .sort(
            (a, b) =>
                new Date(b.pushed_at).getTime() -
                new Date(a.pushed_at).getTime()
        )
        .slice(0, repoLimit)

    const since = new Date(
        Date.now() - days * 24 * 60 * 60 * 1000
    ).toISOString()

    const settled = await Promise.allSettled(
        topRepos.map(async (r) => {
            const [owner] = r.full_name.split('/')
            const commits = await getRepoCommits(owner, r.name, {
                author: username,
                since,
                perPage: 100,
            })
            return {
                repo: r.name,
                owner,
                count: commits.length,
                language: r.language,
                stars: r.stargazers_count,
            }
        })
    )

    const perRepo: CommitCountsPerRepo[] = settled.map((s, i) =>
        s.status === 'fulfilled'
            ? s.value
            : {
                  repo: topRepos[i].name,
                  owner: topRepos[i].full_name.split('/')[0],
                  count: 0,
                  language: topRepos[i].language,
                  stars: topRepos[i].stargazers_count,
              }
    )

    const total = perRepo.reduce((sum, r) => sum + r.count, 0)
    return { total, perRepo }
}

/**
 * Fetches all live dashboard data in one pass (avoids duplicate API calls across cards).
 */
export async function fetchLiveDashboardData(): Promise<DashboardPayload> {
    const [user, repos] = await Promise.all([getGitHubUser(), getGitHubRepos()])
    const since = new Date(
        Date.now() - 365 * 24 * 60 * 60 * 1000
    ).toISOString()

    const sortedRepos = [...repos].sort(
        (a, b) =>
            new Date(b.pushed_at).getTime() - new Date(a.pushed_at).getTime()
    )
    const targetRepos = sortedRepos.slice(0, 15)

    const settled = await Promise.allSettled(
        targetRepos.map(async (r) => {
            const [owner] = r.full_name.split('/')
            const commits = await getRepoCommits(owner, r.name, {
                author: user.login,
                since,
                perPage: 100,
            })
            return commits.map((c) => ({
                ...c,
                repoName: r.name,
                repoOwner: owner,
                language: r.language,
            }))
        })
    )

    const seenShas = new Set<string>()
    const commits: GitHubCommit[] = []
    for (const res of settled) {
        if (res.status === 'fulfilled') {
            for (const c of res.value) {
                if (!seenShas.has(c.sha)) {
                    seenShas.add(c.sha)
                    commits.push(c)
                }
            }
        }
    }

    commits.sort(
        (a, b) =>
            new Date(b.commit.author.date).getTime() -
            new Date(a.commit.author.date).getTime()
    )

    return {
        mode: 'live',
        user,
        repos: sortedRepos,
        commits,
        generatedAt: new Date().toISOString(),
    }
}
