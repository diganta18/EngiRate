# 🎬 EngiRate — The B.Tech Engineering Cinema Journal

[![Live Demo](https://img.shields.io/badge/Live%20Demo-engirate.onrender.com-15803D?style=for-the-badge)](https://engirate.onrender.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge)](LICENSE)
[![CI](https://github.com/diganta18/EngiRate/actions/workflows/ci.yml/badge.svg)](https://github.com/diganta18/EngiRate/actions/workflows/ci.yml)

> **Live App:** **[https://engirate.onrender.com](https://engirate.onrender.com)**  
> **Letterboxd meets IMDb for B.Tech engineering subjects.**  
> Deadpan editorial aesthetics. Brutally honest 4-axis ratings. Zero meme clutter.

EngiRate treats engineering coursework with the critical gravity of prestige cinema—complete with censor ratings (`U` to `NC-17`), IMDb-weighted leaderboards, deterministic 2:3 movie posters, parody cast & crew credits, side-by-side trauma comparisons, and shareable semester forecast posters.

---

## ✨ Key Features

### Core Rating & Discovery Engine
- **31+ Seeded B.Tech Subjects:** Covers Common 1st Year, CSE/IT, ECE/EE, and ME/Civil curricula with acronym/nickname fuzzy search (<kbd>⌘K</kbd> / <kbd>Ctrl+K</kbd>).
- **4-Axis Rating System:** Every subject is rated 1–10 across **Overall Cinema**, **One-Night Survival**, **Brain Melt Index**, and **Real Value**, tagged with genre tropes and survival outcomes.
- **IMDb Bayesian Weighted Scoring:** Dampens 1-vote outliers using $WR = \left(\frac{v}{v+m}\right)R + \left(\frac{m}{v+m}\right)C$ ($m = 5$) across four live leaderboards (**Hall of Fame**, **Hall of Pain**, **GPA Farmers**, **Controversial**).
- **1-Click Anonymous Guest Ratings:** Visitors arriving from WhatsApp or Discord links can rate subjects immediately via signed `httpOnly` guest sessions (with 1-vote-per-subject Sybil protection) and optionally claim their transcript later upon registering.
- **The Transcript Profile (`/u/:username`):** Auto-computes each student's **Critic Persona** (*The Optimist*, *The Chaos Agent*, *The Night-Before Critic*, *The Phoenix*, etc.) and lets users pin a Top 4 poster strip.

### Viral Boosters & Social Sharing
- **High-Res PNG Card Exporter (`html-to-image`):** Export Censor Board Certificates, micro-review quote cards, Top 4 profile grids, and Semester Forecast posters with a discrete `engirate.app` watermark.
- **Universal Professor Archetypes:** Zero-drama classroom trope voting (max 2 votes per user per subject) highlighting top tropes while strictly enforcing *"Roast the subject, never real professors or college staff by name."*
- **Parody "Top Cast & Crew" Credits:** Community-submitted and upvoted IMDb-style billing (*Starring*, *Supporting Cast*, *Main Villain*, *Plot Twist*).
- **Trauma Comparison — VS Mode (`/compare`):** Persistent floating comparison tray for 2–4 subjects, rendering an overlaid 4-axis Recharts Radar Chart, metadata matrix, and auto-generated deadpan Verdict Banner.
- **Shared Cinematic Universe & Watchlists (`/lists`):** Canon curriculum cross-references (e.g., *OS* $\rightarrow$ *DBMS: The Concurrency Crossover*) and public shareable watchlists with likes.

### Interactive Survival Tools & Easter Eggs
- **Semester "Survival Forecast" (`/forecast`):** Pick 2–8 upcoming courses to compute a composite **Survival Index**, estimated median sleep hours, highest-risk hazard alert, satirical survival kit, and a downloadable deterministic Semester Movie Poster.
- **Emergency "48-Hour Survival" Drawer:** Collapsible drawer at the bottom of every subject dossier for upvoting and submitting `YouTube`, `CrashCourse`, `Notes`, and `PYQ` links.
- **Crowd-Sourced Subject Proposals & Admin Queue (`/admin`):** Logged-in students can propose missing courses (`status = 'pending'`) for moderator review and one-click publishing.
- **"Unrated Director's Cut" Easter Egg:** Click any subject's Censor Rating badge **3 times** in quick succession to unlock a confidential film slate with raw standard deviation ($\sigma$), branch polarization bars, casualty stats, and 1–10 ballot counts.

---

## 🛠️ Tech Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 19, TypeScript, Vite, Tailwind CSS v4, Recharts, Lucide Icons, `html-to-image` |
| **Backend** | Node.js, Express 5, TypeScript, Prisma ORM (`@prisma/client`), Zod, Argon2, JWT |
| **Database** | Lakebase Postgres on **Neon** (pooled `DATABASE_URL` for queries + direct `DATABASE_URL_UNPOOLED` for Prisma schema pushes) |
| **Security** | `helmet` CSP/headers, Double-Submit CSRF (`csrf_token` + `X-CSRF-Token`), `httpOnly` `SameSite=Lax` cookies, tiered `express-rate-limit`, React `ErrorBoundary` |
| **Testing & CI** | Vitest unit test suite (`server/tests/`), GitHub Actions (`.github/workflows/ci.yml`) |

---

## 📁 Project Structure

```text
EngiRate/
├── client/                  # React 19 + Vite + Tailwind v4 SPA
│   └── src/
│       ├── components/      # SubjectPoster, RatingModal, SurvivalDrawer, DirectorsCutModal, Navbar, ErrorBoundary
│       ├── context/         # AuthContext, CompareContext
│       ├── lib/             # API client, posterTheme generator, PNG exporter
│       └── pages/           # HomePage, SubjectDetailPage, ChartsPage, ComparePage, ForecastPage, WatchlistsPage, ProfilePage, AdminPage
├── server/                  # Express 5 + Prisma API + production static SPA host
│   ├── prisma/              # schema.prisma + seed.ts, seedPhase2.ts, seedPhase3.ts
│   ├── src/
│   │   ├── lib/             # prisma singleton, env validator, auth/CSRF helpers, bayesian math, sanitize
│   │   └── routes/          # auth, subjects, ratings, reviews, charts, users, archetypes, credits, compare, lists, forecast, resources, reports, admin, events
│   └── tests/               # Vitest specs (bayesian, forecast, compare, sanitize, auth, guestAuth)
├── docs/                    # Architecture notes (e.g., GUEST_RATING.md)
├── .github/workflows/       # CI workflow (typecheck, Vitest, Vite build)
├── DEPLOY.md                # PostgreSQL, Docker, and cloud deployment guide
├── neon.ts                  # Neon project/branch service configuration
├── render.yaml              # 1-click Render Blueprint deployment manifest
└── package.json             # Root build & test scripts
```

---

## 🚀 Local Development Setup

### Prerequisites
- **Node.js** v20+
- **Neon Postgres** database (configured via `neon init` + `neon deploy`, or any PostgreSQL connection string)

### 1. Install Dependencies
```bash
npm install
npm --prefix client install
npm --prefix server install
```

### 2. Configure Environment Variables

Copy the template and fill in your values:

```bash
cp server/.env.example server/.env
```

The key variables for local development (see `server/.env.example` for the complete list with descriptions):

```env
DATABASE_URL="postgresql://..."
DATABASE_URL_UNPOOLED="postgresql://..."
JWT_SECRET="replace-with-a-32-char-secret-in-production"
PORT=3001
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

### 3. Sync Database Schema & Seed Data
```bash
cd server
npx prisma db push
npx prisma generate
npm run db:seed
npx tsx prisma/seedPhase2.ts
npx tsx prisma/seedPhase3.ts
```

### 4. Start Backend & Frontend Dev Servers
Run in two terminals:
```bash
# Terminal 1 — Express API (port 3001)
cd server && npm run dev

# Terminal 2 — Vite React SPA (port 5173)
cd client && npm run dev
```
Open **[http://localhost:5173](http://localhost:5173)** in your browser.

### Pre-Seeded Development Accounts

> [!WARNING]
> These credentials are **development-only**. They use intentionally weak passwords so contributors can explore the app without any setup. Do not use them on a customer-facing database. See `server/prisma/seed.ts` for details.

| Role | Email | Password |
|---|---|---|
| **Admin** | `admin@engirate.app` | `admin123` |
| **Student Critic** | `critic1@seed.com` | `seed1234` |

---

## 🧪 Running Tests & Production Build

Run the Vitest unit suite and full production build from the project root:
```bash
# Build both client SPA and server TypeScript output
npm run build

# Run backend Vitest suite (Bayesian, Forecast, Compare, Sanitize, JWT & CSRF tests)
npm test
```

---

## 🌐 Production Deployment

EngiRate is deployed for single-origin hosting (Express serves both `/api/*` and `client/dist`) using **Neon Postgres** + **Render** via [render.yaml](render.yaml). See [DEPLOY.md](DEPLOY.md) for the full deployment guide including Docker and cloud hosting options.
