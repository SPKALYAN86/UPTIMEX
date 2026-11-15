<div align="center">

# ⚡ UptimeX
### Enterprise-Grade Website Monitoring & Reliability Intelligence SaaS Platform

[![Next.js](https://img.shields.io/badge/Next.js-14.2-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-blue?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-336791?style=for-the-badge&logo=postgresql)](https://www.postgresql.org/)
[![Prisma](https://img.shields.io/badge/Prisma-6.19-2D3748?style=for-the-badge&logo=prisma)](https://www.prisma.io/)
[![BullMQ](https://img.shields.io/badge/BullMQ-5.41-red?style=for-the-badge&logo=redis)](https://bullmq.io/)
[![TailwindCSS](https://img.shields.io/badge/Tailwind-3.4-38B2AC?style=for-the-badge&logo=tailwind-css)](https://tailwindcss.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-emerald.svg?style=for-the-badge)](LICENSE)

*Real-time HTTP health checks, sub-second latency analytics, anti-SSRF DNS protection, Telegram Bot alerts, and lightweight AI error explanations.*

[Features](#-core-features) • [Architecture](#-system-architecture) • [Quick Start](#-quick-start) • [Telegram Integration](#-telegram-bot-integration) • [API Docs](#-rest-api-reference) • [Docker Deployment](#-docker-compose-deployment)

</div>

---

## 📌 Problem Statement & Vision

Modern web apps, APIs, and client portals frequently experience silent downtime caused by gateway timeouts, bad deployments, expired TLS certificates, or unhandled exceptions. Freelancers, startups, and development agencies need a reliable, deterministic platform that answers:

- **Is my website online right now?**
- **When did it go offline and for how long?**
- **How fast is it responding (P50, P95, P99 latency percentiles)?**
- **What caused the failure (HTTP 502, connection refused, expired certificate)?**
- **When did the website recover?**

UptimeX delivers **85–90% traditional, high-assurance deterministic software engineering** combined with **lightweight AI intelligence** to diagnose technical errors without ever making monitoring uptime decisions dependent on AI API availability.

---

## 🏗 System Architecture

UptimeX decouples the web application from long-running background monitoring processes using **BullMQ and Redis**, ensuring zero serverless timeout issues.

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
        SSRFEngine["Anti-SSRF & DNS Guard"]
        AIEngine["UptimeX Intelligence (Gemini AI + Fallback)"]
    end

    subgraph Background Queue Tier
        BullQueue["BullMQ Queue ('uptimex-monitoring-checks')"]
        RedisStore[("Redis 7 (Jobs & Rate Limits)")]
        Scheduler["Cron / Interval Scheduler"]
        WorkerService["Dedicated TypeScript Worker (worker/index.ts)"]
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

## 🚀 Core Features

### 1. Automated Health Check Engine
- **Decoupled Worker Architecture:** Runs outside Next.js serverless functions using Redis and BullMQ.
- **Configurable Frequencies:** 1-minute, 5-minute, 10-minute, 30-minute, and 60-minute check intervals.
- **Microsecond Precision:** High-resolution timing measuring HTTP status, response time (ms), and network errors.
- **Anti-SSRF & DNS Guard:** Validates all target hostnames against loopback (`127.0.0.1`), private RFC-1918 subnets (`10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`), and cloud metadata (`169.254.169.254`).

### 2. Smart Incident Lifecycle Management
- **Consecutive Failure Thresholds:** Avoids false positives from temporary network blips (default: 2 consecutive failures before creating an incident).
- **Incident Lifecycle:** `INVESTIGATING` &rarr; `IDENTIFIED` &rarr; `MONITORING` &rarr; `RESOLVED`.
- **Downtime Calculation:** Tracks exact downtime duration and resolution summaries without creating duplicate alerts for ongoing outages.

### 3. Latency & Reliability Analytics
- **Percentiles Telemetry:** Computes P50 (median), P95, and P99 latency percentiles alongside Min, Max, and Avg.
- **Uptime Calculation:** Accurate historical percentage over 24h, 7d, 30d, or custom date ranges.
- **Deterministic Website Health Score (0–100):** Transparent mathematical scoring:
  $$\text{Score} = \text{Uptime (40\%)} + \text{Latency (30\%)} + \text{Reliability Rate (15\%)} + \text{Incident Stability (15\%)}$$

### 4. Telegram Bot Integration
- **Zero-Delay Alerts:** Formatted alerts for Downtime, Recovery, and SSL Expiry.
- **Pairing Code System:** Connect via BotFather API token or generate instant one-click pairing code (`UPX-XXXXXX`).
- **Encrypted Storage:** Bot tokens stored encrypted at rest using AES-256-GCM.
- **Alert Cooldown & Deduplication:** Prevents spamming users with duplicate alerts during ongoing outages.

### 5. UptimeX Intelligence (Lightweight AI)
- **Translates Technical Errors:** Converts cryptic errors (`502 Bad Gateway`, `ETIMEDOUT`, `ECONNREFUSED`, `CERT_HAS_EXPIRED`) into plain-English diagnostics, potential causes, and actionable troubleshooting checklists.
- **Offline Fallback Guarantee:** Monitoring uptime decisions are **100% deterministic**. If the Gemini API key is unset or external AI is unreachable, the deterministic diagnostic engine serves pre-compiled expert runbooks.
- **Privacy Sanitization:** Automatically redacts sensitive auth tokens, cookies, and bearer headers before analysis.

### 6. Public Status Pages
- **Public Reliability Portal:** Publish branded status pages at `/status/:slug` with uptime percentages, system operational banner, and past 30-day incident logs.
- **Zero Information Leakage:** Public status pages never expose internal URLs, credentials, or monitor configurations.

### 7. SSL Certificate Tracking & Maintenance Windows
- **SSL Certificate Expiration:** Automated TLS handshake inspection with proactive renewal warnings at 30, 14, 7, and 3 days.
- **Maintenance Windows:** Schedule planned maintenance to silence downtime alerts and automatically mark services as under maintenance.

---

## 🛠 Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS, shadcn/ui, Lucide React, Recharts |
| **Backend API** | Next.js Route Handlers, Server Components, Zod Validation, REST Architecture |
| **Database** | PostgreSQL 16, Prisma ORM |
| **Queue / Background** | Redis 7, BullMQ 5.41, Dedicated Node.js TypeScript Worker |
| **Authentication** | Cryptographic JWT Session Cookies, Bcrypt Password Hashing |
| **Notifications** | Telegram Bot API (AES-256-GCM token encryption at rest) |
| **AI Intelligence** | Google Gemini API (1.5 Flash) with Deterministic Runbook Fallback |
| **Testing** | Vitest 3.2, @testing-library/react |
| **Deployment** | Docker Compose, Multi-stage Dockerfiles, Vercel ready |

---

## ⚡ Quick Start

### Prerequisites
- **Node.js**: v18.0.0 or higher (v20+ recommended)
- **PostgreSQL**: Local instance, Neon, Supabase, or Docker
- **Redis**: Local instance or Docker

### 1. Clone & Install Dependencies
```bash
git clone https://github.com/your-username/uptimex.git
cd uptimex
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
Fill in your database and Redis URLs:
```env
DATABASE_URL="postgresql://postgres:postgrespassword@localhost:5432/uptimex?schema=public"
REDIS_URL="redis://localhost:6379"
NEXTAUTH_SECRET="your-super-secret-key-replace-in-production"
ENCRYPTION_KEY="0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef"
TELEGRAM_BOT_TOKEN=""
GEMINI_API_KEY=""
```

### 3. Generate Prisma Client & Migrate Database
```bash
# Generate Prisma Client
npm run db:generate

# Push schema to database
npm run db:push

# Optional: Seed initial demo data
npx prisma db seed
```

### 4. Run Development Servers
Start the Next.js web application:
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

In a separate terminal, launch the background monitoring worker:
```bash
npm run worker
```

---

## 🐳 Docker Compose Deployment

Start the entire stack (PostgreSQL, Redis, Next.js Web App, and Monitoring Worker) in one command:

```bash
docker-compose up --build
```

- **Web Dashboard & Public Status Pages:** `http://localhost:3000`
- **PostgreSQL:** Port `5432`
- **Redis:** Port `6379`
- **Monitoring Worker:** Running concurrently in `uptimex-worker` container

---

## 🤖 Telegram Bot Integration

### Setup via BotFather
1. Open Telegram and search for **[@BotFather](https://t.me/BotFather)**.
2. Send `/newbot`, name your bot (e.g., `MyUptimeXAlertBot`), and choose a username.
3. Copy the **HTTP API Token** provided by BotFather.
4. Log in to your UptimeX Dashboard, navigate to **Telegram Bot**, enter your token and Telegram Chat ID, and click **Verify & Connect**.
5. Alternatively, click **Generate Pairing Code** to receive a one-time code (`UPX-XXXXXX`) and send `/start UPX-XXXXXX` to the bot.

---

## 📚 REST API Reference

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Register new user account |
| `POST` | `/api/auth/login` | Authenticate and create JWT session cookie |
| `POST` | `/api/auth/logout` | Terminate session cookie |
| `GET` | `/api/auth/me` | Retrieve authenticated user profile |
| `GET` | `/api/websites` | List all monitored websites |
| `POST` | `/api/websites` | Add website (validates SSRF & sets up config) |
| `GET` | `/api/websites/:id` | Get website telemetry and status |
| `PATCH` | `/api/websites/:id` | Update configuration, pause or resume |
| `DELETE` | `/api/websites/:id` | Remove website and cascade checks |
| `POST` | `/api/websites/:id/check` | Trigger on-demand manual health check |
| `GET` | `/api/websites/:id/analytics` | P50/P95/P99 latency, uptime %, health score |
| `GET` | `/api/incidents` | List incidents with status and website filters |
| `GET` | `/api/incidents/:id` | Get incident details and lifecycle timeline |
| `PATCH` | `/api/incidents/:id` | Transition status (Investigating &rarr; Resolved) |
| `POST` | `/api/ai/explain-error` | Request AI error diagnosis & troubleshooting |
| `POST` | `/api/telegram` | Connect bot token or generate pairing code |
| `POST` | `/api/telegram/webhook` | Process incoming Telegram commands |
| `GET` | `/api/status-pages` | List user status pages |
| `POST` | `/api/status-pages` | Create new public status page |
| `GET` | `/api/status/:slug` | Public status page payload |
| `GET` | `/api/ssl` | List monitored SSL certificates |
| `POST` | `/api/ssl/:websiteId/refresh` | Force refresh TLS certificate check |
| `GET` | `/api/maintenance` | List maintenance windows |
| `POST` | `/api/maintenance` | Schedule planned maintenance window |

---

## 🧪 Testing

UptimeX includes comprehensive unit and integration tests written with **Vitest**:

```bash
# Run all tests
npm run test

# Run tests in watch mode
npm run test:watch
```

**Test Coverage Highlights:**
- `tests/unit/ssrf.test.ts`: Anti-SSRF private/loopback/metadata IP blocking.
- `tests/unit/analytics.test.ts`: Percentiles calculation (P50, P95, P99), uptime %, and health score formula.
- `tests/unit/crypto.test.ts`: AES-256-GCM encryption/decryption round-trip.
- `tests/unit/auth.test.ts`: Bcrypt password hashing and JWT signing/validation.
- `tests/unit/ai-fallback.test.ts`: Deterministic fallback runbooks for HTTP 502, timeouts, and SSL errors.
- `tests/unit/telegram-formatting.test.ts`: Downtime/recovery alert templates and HTML escaping.
- `tests/integration/health-check.test.ts`: Outbound HTTP health check execution with timeout controls.

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).
