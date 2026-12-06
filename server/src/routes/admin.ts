import { Router } from 'express'
import { z } from 'zod'
import { prisma } from '../lib/prisma'
import { requireAuth, requireAdmin } from '../lib/auth'

const router = Router()

router.use(requireAuth, requireAdmin)

function parsePositiveInt(raw: unknown): number | null {
  const n = parseInt(String(raw), 10)
  return Number.isInteger(n) && n > 0 ? n : null
}

// GET /api/admin/reports - list open reports
router.get('/reports', async (req, res) => {
  const { status = 'open' } = req.query
  const reports = await prisma.report.findMany({
    where: { status: status as string },
    include: { reporter: { select: { id: true, username: true } } },
    orderBy: { createdAt: 'desc' }
  })
  res.json({ reports })
})

// PATCH /api/admin/reports/:id - resolve/dismiss a report
router.patch('/reports/:id', async (req, res) => {
  const id = parsePositiveInt(req.params.id)
  if (!id) return res.status(400).json({ error: 'Invalid report ID' })

  const parsed = z.object({
    status: z.enum(['resolved', 'dismissed']),
    action: z.enum(['hide', 'none']).optional()
  }).safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() })

  const { status, action } = parsed.data

  const report = await prisma.report.findUnique({ where: { id } })
  if (!report) return res.status(404).json({ error: 'Report not found' })

  if (action === 'hide') {
    if (report.targetType === 'review') {
      await prisma.review.update({ where: { id: report.targetId }, data: { isHidden: true } })
    } else {
      await prisma.comment.update({ where: { id: report.targetId }, data: { isHidden: true } })
    }
  }

  await prisma.report.update({ where: { id }, data: { status } })
  res.json({ message: `Report ${status}` })
})

// GET /api/admin/stats - site-wide stats
router.get('/stats', async (req, res) => {
  const [users, subjects, ratings, reviews, reports] = await Promise.all([
    prisma.user.count(),
    prisma.subject.count(),
    prisma.rating.count(),
    prisma.review.count(),
    prisma.report.count({ where: { status: 'open' } }),
  ])
  res.json({ users, subjects, ratings, reviews, openReports: reports })
})

// GET /api/admin/subjects/pending
router.get('/subjects/pending', async (req, res) => {
  const subjects = await prisma.subject.findMany({ where: { status: 'pending' }, orderBy: { createdAt: 'desc' } })
  res.json({ subjects })
})

// PATCH /api/admin/subjects/:id/approve
router.patch('/subjects/:id/approve', async (req, res) => {
  const id = parsePositiveInt(req.params.id)
  if (!id) return res.status(400).json({ error: 'Invalid subject ID' })

  const existing = await prisma.subject.findUnique({ where: { id } })
  if (!existing) return res.status(404).json({ error: 'Subject not found' })

  await prisma.subject.update({ where: { id }, data: { status: 'approved' } })
  res.json({ message: 'Subject approved' })
})

// DELETE /api/admin/subjects/:id
router.delete('/subjects/:id', async (req, res) => {
  const id = parsePositiveInt(req.params.id)
  if (!id) return res.status(400).json({ error: 'Invalid subject ID' })

  const existing = await prisma.subject.findUnique({ where: { id } })
  if (!existing) return res.status(404).json({ error: 'Subject not found' })

  await prisma.subject.delete({ where: { id } })
  res.json({ message: 'Subject deleted' })
})

export default router
