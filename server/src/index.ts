import express from 'express'
import path from 'path'
import fs from 'fs'
import cors from 'cors'
import cookieParser from 'cookie-parser'
import helmet from 'helmet'
import { rateLimit } from 'express-rate-limit'

import { ENV } from './lib/env'
import { prisma } from './lib/prisma'
import { csrfProtection } from './lib/auth'

import authRouter from './routes/auth'
import subjectsRouter from './routes/subjects'
import ratingsRouter from './routes/ratings'
import reviewsRouter from './routes/reviews'
import chartsRouter from './routes/charts'
import usersRouter from './routes/users'
import reportsRouter from './routes/reports'
import adminRouter from './routes/admin'
import eventsRouter from './routes/events'
import archetypesRouter from './routes/archetypes'
import creditsRouter, { creditActionsRouter } from './routes/credits'
import compareRouter from './routes/compare'
import listsRouter from './routes/lists'
import forecastRouter from './routes/forecast'
import resourcesRouter, { resourceActionsRouter } from './routes/resources'
import docsRouter from './routes/docs'

const app = express()
const PORT = ENV.PORT

// Trust reverse proxy (Render, Railway, Cloudflare, Fly.io) for accurate rate-limiter IPs & secure cookies
app.set('trust proxy', 1)

// Security headers with helmet & tailored CSP for Google Fonts + html-to-image PNG exports
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'"],
      styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
      fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
      imgSrc: ["'self'", 'data:', 'blob:', 'https:'],
      connectSrc: ["'self'"],
    },
  },
}))

// CORS configuration
app.use(cors({
  origin: ENV.CLIENT_URL,
  credentials: true,
}))

app.use(express.json({ limit: '1mb' }))
app.use(cookieParser())

// Double-submit CSRF protection for all state-changing /api requests
app.use('/api', csrfProtection)

// Rate limiting middleware
const authLimiter = rateLimit({ windowMs: 60 * 1000, max: 30, message: { error: 'Too many authentication attempts' } })
const rateLimiter = rateLimit({ windowMs: 60 * 1000, max: 10, message: { error: 'Rating rate limit exceeded' } })
const reviewLimiter = rateLimit({ windowMs: 60 * 60 * 1000, max: 15, message: { error: 'Review submission limit exceeded' } })
const forecastLimiter = rateLimit({ windowMs: 60 * 1000, max: 25, message: { error: 'Forecast simulation rate limit exceeded' } })

// Route mounting
app.use('/api/auth', authLimiter, authRouter)
app.use('/api/subjects', subjectsRouter)
app.use('/api/subjects', archetypesRouter)
app.use('/api/subjects', creditsRouter)
app.use('/api/credits', creditActionsRouter)
app.use('/api/compare', compareRouter)
app.use('/api/lists', listsRouter)
app.use('/api/forecast', forecastLimiter, forecastRouter)
app.use('/api/subjects', resourcesRouter)
app.use('/api/resources', resourceActionsRouter)
app.use('/api/ratings', rateLimiter, ratingsRouter)
app.use('/api/reviews', reviewLimiter, reviewsRouter)
app.use('/api/charts', chartsRouter)
app.use('/api/users', usersRouter)
app.use('/api/reports', reportsRouter)
app.use('/api/admin', adminRouter)
app.use('/api/events', eventsRouter)
app.use('/api', docsRouter)

// Health check with active database connectivity verification
app.get('/api/health', async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`
    res.json({ status: 'ok', database: 'connected', message: 'EngiRate API is live & hardened' })
  } catch (err: any) {
    res.status(503).json({ status: 'degraded', database: 'disconnected', error: err.message })
  }
})

// Serve built React SPA in production (single-origin hosting)
const clientDistPath = path.resolve(__dirname, '../../client/dist')
if (ENV.NODE_ENV === 'production' && fs.existsSync(clientDistPath)) {
  app.use(express.static(clientDistPath))
  app.get('/{*splat}', (req, res, next) => {
    if (req.path.startsWith('/api')) return next()
    res.sendFile(path.join(clientDistPath, 'index.html'))
  })
}

app.listen(PORT, () => {
  console.log(`🎬 EngiRate server running on port ${PORT} [Mode: ${ENV.NODE_ENV}]`)
})
