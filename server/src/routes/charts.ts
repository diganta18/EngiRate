import { Router } from 'express'
import { prisma } from '../lib/prisma'
import { chartsCache } from '../lib/cache'

const router = Router()

async function cached<T>(key: string, loader: () => Promise<T>): Promise<T> {
  const hit = chartsCache.get(key) as T | undefined
  if (hit !== undefined) return hit
  const data = await loader()
  chartsCache.set(key, data)
  return data
}

function parseLimit(raw: unknown, fallback = 10): number {
  const n = parseInt(String(raw ?? fallback), 10)
  return Number.isInteger(n) && n > 0 ? Math.min(50, n) : fallback
}

// GET /api/charts/top - top rated subjects
router.get('/top', async (req, res) => {
  const take = parseLimit(req.query.limit)
  const subjects = await cached(`top:${take}`, () =>
    prisma.subject.findMany({
      where: { status: 'approved', voteCount: { gt: 0 } },
      orderBy: { weightedScore: 'desc' },
      take,
      select: { id: true, slug: true, title: true, acronym: true, censorRating: true, weightedScore: true, avgOverall: true, voteCount: true, tagline: true }
    })
  )
  res.json({ subjects })
})

// GET /api/charts/hardest - highest brain melt
router.get('/hardest', async (req, res) => {
  const take = parseLimit(req.query.limit)
  const subjects = await cached(`hardest:${take}`, () =>
    prisma.subject.findMany({
      where: { status: 'approved', voteCount: { gt: 0 } },
      orderBy: { avgBrainMelt: 'desc' },
      take,
      select: { id: true, slug: true, title: true, acronym: true, censorRating: true, avgBrainMelt: true, voteCount: true, tagline: true }
    })
  )
  res.json({ subjects })
})

// GET /api/charts/easiest - highest survival
router.get('/easiest', async (req, res) => {
  const take = parseLimit(req.query.limit)
  const subjects = await cached(`easiest:${take}`, () =>
    prisma.subject.findMany({
      where: { status: 'approved', voteCount: { gt: 0 } },
      orderBy: { avgSurvival: 'desc' },
      take,
      select: { id: true, slug: true, title: true, acronym: true, censorRating: true, avgSurvival: true, voteCount: true, tagline: true }
    })
  )
  res.json({ subjects })
})

// GET /api/charts/most-controversial - highest stddev
router.get('/most-controversial', async (req, res) => {
  const take = parseLimit(req.query.limit)
  const subjects = await cached(`controversial:${take}`, () =>
    prisma.subject.findMany({
      where: { status: 'approved', voteCount: { gt: 2 } },
      orderBy: { scoreStddev: 'desc' },
      take,
      select: { id: true, slug: true, title: true, acronym: true, censorRating: true, scoreStddev: true, avgOverall: true, voteCount: true }
    })
  )
  res.json({ subjects })
})

// GET /api/charts/genre-breakdown - genre distribution across all ratings
router.get('/genre-breakdown', async (_req, res) => {
  const breakdown = await cached('genre-breakdown', async () => {
    const ratings = await prisma.rating.findMany({ select: { genres: true } })
    const count: Record<string, number> = {}
    for (const r of ratings) {
      const genres: string[] = JSON.parse(r.genres)
      for (const g of genres) count[g] = (count[g] || 0) + 1
    }
    return Object.entries(count)
      .map(([genre, count]) => ({ genre, count }))
      .sort((a, b) => b.count - a.count)
  })
  res.json({ breakdown })
})

// GET /api/charts/status-distribution
router.get('/status-distribution', async (_req, res) => {
  const distribution = await cached('status-distribution', async () => {
    const ratings = await prisma.rating.groupBy({
      by: ['statusTag'],
      _count: { statusTag: true }
    })
    return ratings.map(r => ({ status: r.statusTag, count: r._count.statusTag }))
  })
  res.json({ distribution })
})

export default router
