<div align="center">

# UptimeX

### Simple uptime monitoring for websites and APIs

[![Next.js](https://img.shields.io/badge/Next.js-14.2-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-blue?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-336791?style=for-the-badge&logo=postgresql)](https://www.postgresql.org/)
[![Prisma](https://img.shields.io/badge/Prisma-6.19-2D3748?style=for-the-badge&logo=prisma)](https://www.prisma.io/)
[![BullMQ](https://img.shields.io/badge/BullMQ-5.41-red?style=for-the-badge&logo=redis)](https://bullmq.io/)
[![TailwindCSS](https://img.shields.io/badge/Tailwind-3.4-38B2AC?style=for-the-badge&logo=tailwind-css)](https://tailwindcss.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-emerald.svg?style=for-the-badge)](LICENSE)

*Checks your sites on a schedule, tracks response times and SSL expiry, and sends you a Telegram message when something breaks.*

[Screenshots](#screenshots) • [What it does](#what-it-does) • [Architecture](#how-it-fits-together) • [Quick start](#quick-start) • [Telegram](#telegram-bot-integration) • [API](#rest-api-reference) • [Docker](#docker-compose)

</div>

---


## Screenshots

### Landing page
<p align="center">
  <img src="uptimex-landing.webp" alt="UptimeX landing page" width="100%">
</p>

### Dashboard overview
<p align="center">
  <img src="uptimex-dashboard.webp" alt="UptimeX monitoring dashboard" width="100%">
</p>

---


## What it does

UptimeX is a small, self-hostable uptime monitor for freelancers, agencies and developers who look after a handful of sites. It answers a few practical questions:

- Is the site up right now?
- When did it go down, and for how long?
- How fast is it answering (P50, P95, P99)?
- What failed, and what should I check first?
- Did it come back on its own?

The monitoring part is deliberately boring: ordinary HTTP requests, a simple weighted health score you can check by hand, and a background worker that runs outside the Next.js app. AI is only used to write a short plain-English note about an error when you ask for one. The uptime decisions never depend on it. If the AI provider is unavailable, a built-in lookup answers instead.

---

## How it fits together

The web app and the monitoring loop are two separate processes. The app handles sign-in, the dashboard, settings and API routes. The worker runs continuously on Node.js, takes jobs from a BullMQ queue backed by Redis, performs the checks and writes results to PostgreSQL.

```mermaid
flowchart TD
    subgraph Client Layer
        WebUser["Web Browser (Next.js Dashboard)"]
        PublicStatus["Public Status Pages (/status/:slug)"]
        TelegramUser["Telegram App (Push Alerts)"]
    end

    subgraph Web & API Tier ["Next.js App Router (Port 3000)"]
        AuthModule["Auth & Session Guard (JWT / Bcrypt)"]
        RestAPI["REST API Route Handlers (/api/*)"]
        SSRFEngine["SSRF & DNS Guard"]
        AIEngine["Error note helper (Gemini + fallback)"]
    end

    subgraph Background Queue Tier
        BullQueue["BullMQ Queue ('uptimex-monitoring-checks')"]
        RedisStore[("Redis 7 (Jobs & Rate Limits)")]
        Scheduler["Cron / Interval Scheduler"]
        WorkerService["Background Worker (worker/index.ts)"]
    end

    subgraph Database & External Targets
        PostgresDB[("PostgreSQL Database (Prisma ORM)")]
        MonitoredTargets["External Web Endpoints (HTTP/HTTPS)"]
        TelegramAPI["Telegram Bot API"]
    end

    WebUser --> AuthModule
    WebUser --> RestAPI
    PublicStatus --> RestAPI
    RestAPI --> PostgresDB
    RestAPI --> BullQueue

    Scheduler --> BullQueue
    BullQueue --> RedisStore
    WorkerService --> BullQueue
    WorkerService --> SSRFEngine
    SSRFEngine --> MonitoredTargets
    WorkerService --> PostgresDB
    WorkerService --> TelegramAPI
    TelegramAPI --> TelegramUser

    AIEngine --> PostgresDB
```

---

## Core features

### Health checks on a separate worker

- **Out of the web request:** checks run in a long-lived Node.js process using Redis and BullMQ, so a slow target can't tie up a serverless function.
- **Intervals you can pick:** 1, 5, 10, 30 or 60 minutes.
- **What gets recorded:** HTTP status, response time in milliseconds and the network error if there was one.
- **SSRF & DNS guard:** every target is resolved first and checked against loopback (`127.0.0.1`), private RFC-1918 ranges (`10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`) and cloud metadata addresses (`169.254.169.254`).

### Incidents that don't spam you

- **Consecutive failure threshold:** a site has to fail a couple of times in a row before an incident is opened (2 by default), so a single network blip doesn't wake anyone up.
- **Lifecycle:** `INVESTIGATING` &rarr; `IDENTIFIED` &rarr; `MONITORING` &rarr; `RESOLVED`.
- **Durations and summaries:** one incident per outage, with downtime tracked accurately and a place for a resolution note.

### Response times and health score

- **Percentiles:** P50 (median), P95 and P99 alongside min, max and average.
- **Uptime:** calculated over 24h, 7d, 30d or a custom range.
- **Health score (0–100):** four plain weights:

```
Score = Uptime (40%) + Latency (30%) + Reliability rate (15%) + Incident stability (15%)
```

### Telegram alerts

- **Messages for:** downtime, recovery and SSL expiry.
- **Two ways to connect:** paste a BotFather token and chat ID, or generate a one-time pairing code (`UPX-XXXXXX`).
- **Token storage:** encrypted at rest with AES-256-GCM.
- **Cooldowns:** repeat alerts for the same ongoing outage are rate-limited.

### Plain-English error notes (optional AI)

- **What it does:** turns errors like `502 Bad Gateway`, `ETIMEDOUT`, `ECONNREFUSED` or `CERT_HAS_EXPIRED` into a short explanation, likely causes and a checklist of things to try.
- **Built-in fallback:** if `GEMINI_API_KEY` is unset or the API call fails, a local lookup provides the same shape of answer. Checks and uptime numbers never depend on AI.
- **Sanitising input:** auth tokens, cookies and bearer headers are stripped before anything is sent for analysis.

### Public status pages

- **One link to share:** publish a page at `/status/:slug` with current state, a 24-hour check strip and the last 30 days of incidents.
- **Nothing private exposed:** internal URLs, settings and credentials stay out of the public payload.

### SSL tracking and maintenance windows

- **Certificate reminders:** each TLS connection is inspected and warnings go out 30, 14, 7 and 3 days before expiry.
- **Planned work:** schedule a maintenance window and UptimeX holds downtime alerts and marks the site as under maintenance until it ends.

---

## Technology stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS, shadcn/ui, Lucide React, Recharts |
| **Backend API** | Next.js Route Handlers, Server Components, Zod validation, REST |
| **Database** | PostgreSQL 16, Prisma ORM |
| **Queue / background** | Redis 7, BullMQ 5.41, dedicated Node.js worker |
| **Authentication** | JWT session cookies, bcrypt password hashing |
| **Notifications** | Telegram Bot API (AES-256-GCM token encryption at rest) |
| **Error notes** | Google Gemini API (1.5 Flash) with built-in fallback lookup |
| **Testing** | Vitest, @testing-library/react |
| **Deployment** | Docker Compose, multi-stage Dockerfiles |

---

## Quick start

### Prerequisites

- **Node.js** v18+ (v20+ recommended)
- **PostgreSQL** — local instance, Neon, Supabase or Docker
- **Redis** — local instance or Docker

### 1. Clone and install

```bash
git clone https://github.com/your-username/uptimex.git
cd uptimex
npm install
```

### 2. Set up environment variables

```bash
cp .env.example .env
```

| Variable | Required | What it's for |
| :--- | :--- | :--- |
| `DATABASE_URL` | yes | PostgreSQL connection string |
| `REDIS_URL` | yes | Redis connection string (queue + rate limits) |
| `NEXTAUTH_SECRET` | yes | Signs session cookies — `openssl rand -base64 32` |
| `ENCRYPTION_KEY` | yes | 32-byte hex key for encrypting Telegram tokens |
| `TELEGRAM_BOT_TOKEN` | no* | Default bot token (you can also pair from the dashboard) |
| `TELEGRAM_BOT_USERNAME` | no | Your bot's username |
| `GEMINI_API_KEY` | no | Enables AI error notes; falls back to the built-in lookup without it |
| `NEXT_PUBLIC_APP_URL` | no | Base URL, defaults to `http://localhost:3000` |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | no | Optional Google sign-in |

\* Only needed if you want alerts without pairing through the dashboard.

### 3. Prepare the database

```bash
npm run db:generate   # generate the Prisma client
npm run db:push       # push the schema
npx prisma db seed    # optional demo data
```

### 4. Run it

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000), then start the worker in a second terminal:

```bash
npm run worker
```

Both processes need to be running: the app for the dashboard, the worker for the actual checks.

### Other useful scripts

| Script | What it does |
| :--- | :--- |
| `npm run worker:dev` | Worker with auto-restart on file changes |
| `npm run db:migrate` | Create and apply a Prisma migration |
| `npm run db:studio` | Browse the database in Prisma Studio |
| `npm run test` / `npm run test:watch` | Run tests once / in watch mode |
| `npm run lint` | Next.js ESLint |

---

## Docker Compose

PostgreSQL, Redis, the web app and the worker all come up with one command:

```bash
docker-compose up --build
```

- **Web dashboard & status pages:** `http://localhost:3000`
- **PostgreSQL:** port `5432`
- **Redis:** port `6379`
- **Worker:** runs in the `uptimex-worker` container

---

## Telegram bot integration

1. Open Telegram and message [@BotFather](https://t.me/BotFather).
2. Send `/newbot`, pick a name and username, then copy the **HTTP API token**.
3. In your UptimeX dashboard, go to **Telegram**, enter the token and your chat ID, and click **Verify and connect**.
4. Or click **Generate code** to get a one-time code (`UPX-XXXXXX`) and send `/start UPX-XXXXXX` to the bot instead.

You'll get a test message on connect, then real alerts when a site goes down, comes back, or an SSL certificate is about to expire.

---

## REST API reference

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Register a new account |
| `POST` | `/api/auth/login` | Sign in and create a session cookie |
| `POST` | `/api/auth/logout` | End the session |
| `GET` | `/api/auth/me` | Current user profile |
| `GET` | `/api/websites` | List monitored sites |
| `POST` | `/api/websites` | Add a site (SSRF validation included) |
| `GET` | `/api/websites/:id` | Site status and recent checks |
| `PATCH` | `/api/websites/:id` | Update settings, pause or resume |
| `DELETE` | `/api/websites/:id` | Remove a site and its checks |
| `POST` | `/api/websites/:id/check` | Trigger an on-demand check |
| `GET` | `/api/websites/:id/analytics` | P50/P95/P99 latency, uptime %, health score |
| `GET` | `/api/incidents` | List incidents (filter by status and site) |
| `GET` | `/api/incidents/:id` | Incident details and timeline |
| `PATCH` | `/api/incidents/:id` | Move an incident through its lifecycle |
| `POST` | `/api/ai/explain-error` | Get a plain-English note for an error |
| `POST` | `/api/telegram` | Connect a bot or generate a pairing code |
| `POST` | `/api/telegram/webhook` | Handle incoming Telegram commands |
| `GET` | `/api/status-pages` | List your status pages |
| `POST` | `/api/status-pages` | Create a public status page |
| `GET` | `/api/status/:slug` | Public status page payload |
| `GET` | `/api/ssl` | List monitored certificates |
| `POST` | `/api/ssl/:websiteId/refresh` | Re-check a certificate now |
| `GET` | `/api/maintenance` | List maintenance windows |
| `POST` | `/api/maintenance` | Schedule a maintenance window |

---

## Project structure

```
uptimex/
├── src/
│   ├── app/                  # Next.js App Router — pages and API routes
│   │   ├── dashboard/        #   authenticated dashboard screens
│   │   ├── status/[slug]/    #   public status pages
│   │   └── api/              #   REST route handlers
│   ├── components/           # UI components (marketing + dashboard)
│   ├── lib/                  # auth, db, security, telegram, ai helpers
│   └── services/             # business logic (checks, analytics, incidents)
├── worker/
│   └── index.ts              # background worker: schedules and runs checks
├── prisma/
│   └── schema.prisma         # database schema
├── tests/                    # vitest unit + integration tests
└── docker-compose.yml        # app, worker, postgres, redis
```

---

## Testing

Tests use Vitest:

```bash
npm run test          # once
npm run test:watch    # watch mode
```

What's covered:

- `tests/unit/ssrf.test.ts` — blocks loopback, private and metadata IP addresses
- `tests/unit/analytics.test.ts` — P50/P95/P99, uptime percentage and health score maths
- `tests/unit/crypto.test.ts` — AES-256-GCM encryption/decryption round-trip
- `tests/unit/auth.test.ts` — password hashing and JWT signing/validation
- `tests/unit/ai-fallback.test.ts` — built-in fallback notes for HTTP 502, timeouts and SSL errors
- `tests/unit/telegram-formatting.test.ts` — alert templates and HTML escaping
- `tests/integration/health-check.test.ts` — outbound checks and timeouts

---

## License

Released under the [MIT License](LICENSE).
