import { Router } from 'express'
import { z } from 'zod'
import { prisma } from '../lib/prisma'
import { requireAuth, optionalAuth } from '../lib/auth'
import { computeCriticPersona } from '../lib/persona'

const router = Router()

// GET /api/users/:username - public profile
router.get('/:username', optionalAuth, async (req, res) => {
  const username = req.params.username as string
  const user = await prisma.user.findUnique({
    where: { username },
    select: {
      id: true, username: true, branch: true, gradYear: true, bio: true, topFourIds: true, createdAt: true,
      ratings: {
        select: { overall: true, statusTag: true, createdAt: true, subject: { select: { id: true, slug: true, title: true, acronym: true } } },
        orderBy: { createdAt: 'desc' }
      },
      reviews: {
        where: { isHidden: false },
        select: { id: true, headline: true, body: true, createdAt: true, feltThisCount: true, subject: { select: { slug: true, title: true, acronym: true } } },
        orderBy: { createdAt: 'desc' },
        take: 5
      },
      _count: { select: { ratings: true, reviews: true } }
    }
  })
  if (!user) return res.status(404).json({ error: 'User not found' })

  const topFourIds: number[] = JSON.parse(user.topFourIds)
  const topFour = topFourIds.length > 0
    ? await prisma.subject.findMany({ where: { id: { in: topFourIds } }, select: { id: true, slug: true, title: true, acronym: true } })
    : []

  const criticPersona = computeCriticPersona(user.ratings)

  res.json({
    user: {
      ...user,
      topFourIds,
      topFour,
      criticPersona,
      ratingCount: user._count.ratings,
    }
  })
})

// PUT /api/users/top-four - update top 4 subjects
router.put('/top-four', requireAuth, async (req, res) => {
  const authUser = (req as any).user
  const parsed = z.object({ subjectIds: z.array(z.number().int().positive()).max(4) }).safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() })
  const { subjectIds } = parsed.data
  await prisma.user.update({
    where: { id: authUser.userId },
    data: { topFourIds: JSON.stringify(subjectIds) }
  })
  res.json({ message: 'Top four updated', subjectIds })
})

// GET /api/users/:username/ratings - all ratings by user
router.get('/:username/ratings', async (req, res) => {
  const username = req.params.username as string
  const user = await prisma.user.findUnique({ where: { username }, select: { id: true } })
  if (!user) return res.status(404).json({ error: 'User not found' })

  const ratings = await prisma.rating.findMany({
    where: { userId: user.id },
    include: { subject: { select: { id: true, slug: true, title: true, acronym: true, censorRating: true } }, review: true },
    orderBy: { createdAt: 'desc' }
  })
  res.json({ ratings: ratings.map(r => ({ ...r, genres: JSON.parse(r.genres) })) })
})

export default router
