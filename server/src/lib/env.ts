import dotenv from 'dotenv'
import path from 'path'
import fs from 'fs'

// Load server/.env first, then override with root .env.local (managed by `neon deploy` / `neon env pull`)
dotenv.config()
const rootEnvLocal = path.resolve(process.cwd(), '../.env.local')
if (fs.existsSync(rootEnvLocal)) {
  dotenv.config({ path: rootEnvLocal, override: true })
}

const JWT_SECRET = process.env.JWT_SECRET

if (!JWT_SECRET || JWT_SECRET === 'fallback-secret' || JWT_SECRET.length < 16) {
  if (process.env.NODE_ENV === 'production') {
    throw new Error(
      'CRITICAL SECURITY ERROR: JWT_SECRET environment variable is missing, too short, or using default fallback in production.'
    )
  } else {
    console.warn(
      '⚠️  [SECURITY WARNING]: Using local development JWT secret. Ensure a strong JWT_SECRET (>= 32 chars) is set in .env for production.'
    )
  }
}

export const ENV = {
  PORT: parseInt(process.env.PORT || '3001', 10),
  CLIENT_URL: process.env.CLIENT_URL || 'http://localhost:5173',
  JWT_SECRET: JWT_SECRET || 'local-development-secret-key-min-32-chars-long-do-not-use-prod',
  NODE_ENV: process.env.NODE_ENV || 'development',
}

export default ENV
