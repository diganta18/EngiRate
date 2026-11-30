# 🚀 EngiRate — Production Deployment Guide

> Reference for deploying EngiRate to a live environment. The schema already targets **PostgreSQL** (Neon Lakebase Postgres); no database provider migration is needed.

---

## 1. Environment Variables

Create a `server/.env` file (or set these as environment variables in your hosting dashboard). See `server/.env.example` for the full key list with descriptions.

| Variable | Description | Example |
|---|---|---|
| `NODE_ENV` | Runtime environment mode | `production` |
| `PORT` | HTTP port to listen on | `3001` (or assigned by host) |
| `DATABASE_URL` | Pooled PostgreSQL connection string | `postgresql://user:pass@ep-xxx.neon.tech/engirate?sslmode=require` |
| `DATABASE_URL_UNPOOLED` | Direct (non-pooled) connection — required by Prisma migrations/push | `postgresql://user:pass@ep-xxx-direct.neon.tech/engirate?sslmode=require` |
| `JWT_SECRET` | 32+ character cryptographic secret for signing JWT cookies | `openssl rand -base64 32` |
| `CLIENT_URL` | Fully-qualified URL of frontend SPA (enforces CORS & cookies) | `https://engirate.onrender.com` |

> [!IMPORTANT]
> Never commit real credentials to the repository. Use hosting-platform secret managers or `.env` files excluded by `.gitignore`.

---

## 2. First-Time Database Setup

If you are deploying to a **brand-new** PostgreSQL database, run the following from the `server/` directory:

```bash
cd server

# 1. Push Prisma schema to the new database
npx prisma db push

# 2. Generate the Prisma client for the current schema
npx prisma generate

# 3. Seed subjects, starter reviews, and dev accounts
npm run db:seed
npx tsx prisma/seedPhase2.ts
npx tsx prisma/seedPhase3.ts
```

> [!WARNING]
> The seed script creates **development-only accounts** with well-known passwords (`admin123`, `seed1234`). These are safe for local development and staging, but review `server/prisma/seed.ts` before seeding a customer-facing production database.

If you are **re-deploying** an existing database (e.g., updating schema after a code change):

```bash
cd server
npx prisma db push   # applies new columns / tables without destroying data
npx prisma generate
```

---

## 3. Single-Origin Render Deployment (Current Setup)

The live app at **[https://engirate.onrender.com](https://engirate.onrender.com)** runs as a single Render Web Service where the Express server builds both the client SPA and the API, then serves them from one origin.

### Automated via `render.yaml` Blueprint

A `render.yaml` Blueprint is included at the root of the repository for 1-click deployment:

```bash
# From the Render dashboard: "New > Blueprint" → connect diganta18/EngiRate
```

The blueprint builds with:
```bash
npm install --include=dev && npm --prefix client install --include=dev && npm --prefix server install --include=dev && npm run build
```

And starts the server with:
```bash
node server/dist/index.js
```

Set `DATABASE_URL`, `DATABASE_URL_UNPOOLED`, `JWT_SECRET`, and `CLIENT_URL` as environment variables in the Render dashboard before the first deploy.

---

## 4. Docker Containerization (Optional)

### `server/Dockerfile` (Multi-stage build)

```dockerfile
# Stage 1: Build & TypeScript compilation
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
COPY prisma ./prisma/
RUN npm ci --include=dev
COPY . .
RUN npx prisma generate
RUN npm run build

# Stage 2: Minimal runtime image
FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY package*.json ./
RUN npm ci --omit=dev
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=builder /app/node_modules/@prisma ./node_modules/@prisma
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/prisma ./prisma

EXPOSE 3001
CMD ["node", "dist/index.js"]
```

### `docker-compose.yml` (Local production simulation)

```yaml
version: '3.8'

services:
  postgres:
    image: postgres:16-alpine
    container_name: engirate_postgres
    restart: always
    environment:
      POSTGRES_USER: engirate_admin
      POSTGRES_PASSWORD: change_me_in_production
      POSTGRES_DB: engirate
    ports:
      - "5432:5432"
    volumes:
      - pgdata:/var/lib/postgresql/data

  api:
    build: ./server
    container_name: engirate_api
    restart: always
    depends_on:
      - postgres
    environment:
      PORT: 3001
      NODE_ENV: production
      DATABASE_URL: postgresql://engirate_admin:change_me_in_production@postgres:5432/engirate?schema=public
      DATABASE_URL_UNPOOLED: postgresql://engirate_admin:change_me_in_production@postgres:5432/engirate?schema=public
      JWT_SECRET: replace_with_32_plus_character_secret
      CLIENT_URL: http://localhost:5173
    ports:
      - "3001:3001"

volumes:
  pgdata:
```

---

## 5. Split Deployment (Optional)

For teams that prefer to host the frontend separately:

#### Frontend on Vercel
1. Connect the GitHub repository.
2. Root Directory: `client`.
3. Framework Preset: `Vite`.
4. Set `VITE_API_URL` to your backend URL (e.g. `https://api.engirate.app`).

#### Backend on Render / Railway
1. Connect the GitHub repository.
2. Root Directory: `server`.
3. Build Command: `npm install --include=dev && npx prisma generate && npm run build`.
4. Start Command: `node dist/index.js`.
5. Set `DATABASE_URL`, `DATABASE_URL_UNPOOLED`, `JWT_SECRET`, `CLIENT_URL` in the dashboard.

---

## 6. Security & Hardening Checklist

- [x] **Prisma Singleton**: `server/src/lib/prisma.ts` — eliminates connection pool exhaustion.
- [x] **Env Validation**: `server/src/lib/env.ts` — fails fast on boot if any required variable is missing or uses an insecure default.
- [x] **JWT Security**: `httpOnly`, `SameSite=Lax` signed cookies; secret enforced ≥ 32 chars.
- [x] **Double-Submit CSRF**: `csrf_token` cookie + `X-CSRF-Token` request header pattern.
- [x] **HTTP Security Headers**: `helmet` CSP, HSTS, X-Frame-Options, referrer policy.
- [x] **Rate Limiting**: Auth 30/min · Rating 10/min · Review 15/hr · Forecast 25/min · Proposal 10/hr.
- [x] **Trust Proxy**: `app.set('trust proxy', 1)` — correct IP detection behind Render/Nginx.
- [x] **Error Boundary**: `client/src/components/ErrorBoundary.tsx` — no white-screen crashes.
- [x] **Automated Tests**: Vitest suite (Bayesian, Forecast, Compare, Sanitize, JWT, CSRF, Guest Auth).
- [x] **CI Pipeline**: GitHub Actions runs typecheck + Vitest + Vite build on every push.
