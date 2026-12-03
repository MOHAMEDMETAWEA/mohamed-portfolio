// Bake the GitHub numbers into the build.
// Visitors used to fetch api.github.com straight from the browser; GitHub's 60-requests-an-hour
// limit per IP meant the stats block silently vanished for anyone behind a shared address.
// Here we try once at build time (with GITHUB_TOKEN when it is set) and keep the last known
// values in src/data/github-stats.json when the call is refused, so the block always renders.
import { readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const USER = 'MOHAMEDMETAWEA'
const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'src', 'data', 'github-stats.json')

const readExisting = async () => {
  try { return JSON.parse(await readFile(OUT, 'utf8')) } catch { return null }
}

const headers = { Accept: 'application/vnd.github+json', 'User-Agent': 'mohamed-portfolio-build' }
if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`

const get = async (url) => {
  const res = await fetch(url, { headers })
  if (!res.ok) throw new Error(`${url} -> ${res.status}`)
  return res.json()
}

const existing = await readExisting()

try {
  const [user, repos] = await Promise.all([
    get(`https://api.github.com/users/${USER}`),
    get(`https://api.github.com/users/${USER}/repos?sort=updated&per_page=100`),
  ])
  const keep = ['id', 'name', 'description', 'html_url', 'stargazers_count', 'forks_count', 'language', 'topics', 'pushed_at', 'fork']
  const slim = repos
    .filter((r) => !r.name.startsWith('.'))
    .map((r) => Object.fromEntries(keep.map((k) => [k, k === 'topics' ? r.topics || [] : r[k] ?? null])))
  const payload = {
    fetchedAt: new Date().toISOString(),
    user: { public_repos: user.public_repos ?? 0, followers: user.followers ?? 0 },
    repos: slim,
  }
  await writeFile(OUT, JSON.stringify(payload, null, 2) + '\n')
  console.log(`[github-stats] refreshed: ${slim.length} repos, ${user.followers} followers`)
} catch (error) {
  if (!existing) {
    console.error(`[github-stats] fetch failed and no cached file: ${error.message}`)
    process.exitCode = 1
  } else {
    console.warn(`[github-stats] fetch refused (${error.message}); keeping cached values from ${existing.fetchedAt}`)
  }
}
