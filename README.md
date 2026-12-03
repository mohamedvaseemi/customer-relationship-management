<div align="center">

<img src="public/nexa-logo.png" alt="Nexa CRM" width="96" />

# Nexa Signature CRM

**An AI-native CRM workspace for teams that run multiple businesses.**

[![Next.js](https://img.shields.io/badge/Next.js-16.2.6-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org)
[![React](https://img.shields.io/badge/React-19.2-149ECA?style=for-the-badge&logo=react&logoColor=white)](https://react.dev)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15+-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org)
[![Prisma](https://img.shields.io/badge/Prisma-7-2D3748?style=for-the-badge&logo=prisma&logoColor=white)](https://www.prisma.io)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![License](https://img.shields.io/badge/License-Apache_2.0-blue?style=for-the-badge)](LICENSE)
[![Status](https://img.shields.io/badge/status-pre--release-F59E0B?style=for-the-badge)](#project-status)

[Features](#features) · [Screenshots](#screenshots) · [Architecture](#architecture) · [Quick start](#quick-start) · [API](#api) · [Deployment](#deployment)

</div>

![Nexa CRM workspace banner](docs/brand/banner.png)

---

Nexa brings leads, contacts, accounts, deals, activities, tickets, team chat, and an AI copilot into one workspace. It is built for agencies, holding companies, and operators who organize customer data around more than one brand.

> **Project status: pre-release.** Core CRM flows are implemented. Billing, transactional email, public API keys, and a few navigation modules are still in progress. See [Project status](#project-status) before deploying.

## Features

**CRM core**

- Leads and contacts with lifecycle stages, tags, custom fields, search, pagination, and soft delete.
- Accounts with contact/deal counts.
- Kanban-style deal pipeline with stages, amounts, and win probability.
- Activities, notes, tickets, and an audit trail.
- Dashboard KPIs, stage breakdown, recent leads, and recent activity.
- CSV export for pipeline reports.

**Nexa AI**

- Bring your own provider key: Groq, OpenAI, Gemini, Anthropic, Perplexity, or local Ollama.
- Model discovery for supported providers.
- CRM-aware answers using the current pipeline snapshot.
- Per-user chat history.

**Workspace**

- Organization and business model with Owner, Admin, Manager, and Sales Rep roles.
- Email/password authentication with Argon2id, plus Google OAuth.
- Six theme presets with light, dark, and system modes.
- Integrations hub for AI connectors and business credentials.

## Screenshots

| Dashboard | Leads & contacts |
|:--:|:--:|
| ![Dashboard](docs/screenshots/dashboard.png) | ![Leads](docs/screenshots/leads.png) |
| **Deals pipeline** | **Nexa AI copilot** |
| ![Deals](docs/screenshots/deals.png) | ![AI](docs/screenshots/ai.png) |
| **Integrations** | **Theme presets** |
| ![Integrations](docs/screenshots/integrations.png) | ![Themes](docs/screenshots/themes.png) |

> Screenshots are captured at 1440×900 from the seeded demo workspace.

## Tech stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 16 App Router, React 19 |
| UI | Tailwind CSS 4, lucide-react, sonner, next-themes |
| Data | PostgreSQL 15+, Prisma 7, `@prisma/adapter-pg` |
| Client state | TanStack Query 5, TanStack Table 9 |
| Auth | JWT via `jose`, Argon2id, Google OAuth 2.0 |
| AI | Groq, OpenAI, Gemini, Anthropic, Perplexity, Ollama |
| Tooling | pnpm, ESLint 9 |

## Architecture

```mermaid
flowchart LR
  B[Browser] -->|HTTPS| P[proxy.js<br/>session guard]
  P --> N[Next.js App Router]
  N --> RSC[Server components]
  N --> CC[Client components]
  CC -->|/api/v1| API[Route handlers]
  API --> AUTH[withAuth]
  AUTH --> SVC[Services]
  SVC --> PR[Prisma 7 + pg adapter]
  PR --> PG[(PostgreSQL)]
  API --> AI[AI providers]
  API --> G[Google OAuth]
```

**Request flow**

1. `src/proxy.js` checks the `crm_session` cookie for page routes.
2. Route handlers wrap business logic in `withAuth`, which adds `userId`, `orgId`, `role`, and the active `businessId`.
3. Services validate tenant references and write through Prisma.
4. Mutations that matter are recorded in `audit_logs`.

## Data model

```mermaid
erDiagram
  Organization ||--o{ OrgMember : has
  Organization ||--o{ Business : owns
  Organization ||--o{ Contact : scopes
  Organization ||--o{ Deal : scopes
  Business ||--o{ Contact : groups
  Business ||--o{ Deal : groups
  Contact ||--o{ Deal : has
  Pipeline ||--o{ PipelineStage : contains
  PipelineStage ||--o{ Deal : stages
  Contact ||--o{ Activity : logs
  Organization ||--o{ Ticket : supports
  Organization ||--o{ ChatChannel : hosts
```

Core models: `Organization`, `Business`, `User`, `OrgMember`, `Invitation`, `Company`, `Contact`, `Pipeline`, `PipelineStage`, `Deal`, `Activity`, `Note`, `Ticket`, `TicketComment`, `ChatChannel`, `ChatMessage`, `AuditLog`, `ApiKey`, `Plan`.

## Project structure

```text
.
├── prisma/
│   ├── schema/              # Multi-file Prisma schema
│   ├── migrations/          # SQL migrations
│   └── seed.js
├── public/
│   └── nexa-logo.png
├── src/
│   ├── app/
│   │   ├── (auth)/          # Login, register
│   │   ├── (dashboard)/     # CRM workspace
│   │   ├── (marketing)/     # Public pages
│   │   └── api/             # Route handlers
│   ├── components/          # Shared UI
│   ├── modules/             # Feature modules (leads, AI, dashboard…)
│   ├── providers/           # Auth, query, theme, business
│   ├── server/              # Auth, HTTP, services, AI
│   ├── lib/                 # API client, env, utils
│   └── generated/prisma/    # Generated client (ignored by git)
├── next.config.mjs
├── prisma.config.mjs
└── package.json
```

## Quick start

### Prerequisites

- Node.js **22+**
- pnpm **10+**
- PostgreSQL **15+**
- Google OAuth credentials (optional)
- An AI provider key (optional)

### 1. Install

```bash
git clone <your-repo-url> nexa-crm
cd nexa-crm
pnpm install
cp .env.example .env
```

### 2. Configure

Generate a session secret:

```bash
openssl rand -base64 48
```

Set it as `JWT_SECRET` in `.env`.

### 3. Database

```bash
pnpm db:generate
pnpm db:migrate
pnpm db:seed        # optional: plans / demo data
```

### 4. Run

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

### 5. Google OAuth (optional)

Create an OAuth 2.0 client in Google Cloud Console and add:

```text
http://localhost:3000/api/auth/callback/google
```

Set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` in `.env`.

## Environment variables

| Variable | Required | Description |
| --- | :---: | --- |
| `DATABASE_URL` | ✅ | PostgreSQL connection string. Use `sslmode=verify-full` in production. |
| `JWT_SECRET` | ✅ | HS256 signing key. Use 32+ random bytes. |
| `NODE_ENV` | — | Set by Next.js; use `production` at runtime. |
| `GOOGLE_CLIENT_ID` | — | Google OAuth client ID. |
| `GOOGLE_CLIENT_SECRET` | — | Google OAuth client secret. |
| `NEXT_PUBLIC_APP_URL` | — | Canonical app URL for OAuth/links. |

> AI provider keys are configured per workspace in **Integrations**, not as global environment variables. Payment and media variables are reserved and not wired yet.

Example `.env.example`:

```dotenv
DATABASE_URL="postgresql://nexa:change-me@localhost:5432/nexa_crm?schema=public"
JWT_SECRET="replace-with-32-plus-random-bytes"
NODE_ENV="development"
GOOGLE_CLIENT_ID=""
GOOGLE_CLIENT_SECRET=""
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

## Scripts

| Command | Description |
| --- | --- |
| `pnpm dev` | Start the development server. |
| `pnpm build` | Create a production build. |
| `pnpm start` | Run the production server. |
| `pnpm lint` | Run ESLint. |
| `pnpm db:generate` | Generate the Prisma client. |
| `pnpm db:migrate` | Create/apply a development migration. |
| `pnpm db:deploy` | Apply committed migrations in production. |
| `pnpm db:push` | Push the schema without a migration (prototyping only). |
| `pnpm db:studio` | Open Prisma Studio. |
| `pnpm db:seed` | Run the seed script. |

## API

All API routes return a consistent envelope:

```json
{
  "success": true,
  "data": {},
  "meta": {}
}
```

Errors:

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid request data",
    "details": {}
  }
}
```

<details>
<summary><strong>Endpoint reference</strong></summary>

| Method | Path | Purpose |
| --- | --- | --- |
| `POST` | `/api/auth/register` | Create a user + organization. |
| `POST` | `/api/auth/login` | Email/password login. |
| `POST` | `/api/auth/logout` | Clear the session cookie. |
| `GET` | `/api/auth/me` | Current user, organization, role. |
| `GET` | `/api/auth/google` | Start Google OAuth. |
| `GET` | `/api/auth/callback/google` | Google OAuth callback. |
| `GET/POST` | `/api/v1/leads` | List/create leads. |
| `GET/PATCH/DELETE` | `/api/v1/leads/:id` | Read/update/soft-delete a lead. |
| `GET/POST` | `/api/v1/accounts` | List/create companies. |
| `GET/POST` | `/api/v1/deals` | List/create deals. |
| `PATCH` | `/api/v1/deals/:id` | Move stage, change amount/status. |
| `GET/POST` | `/api/v1/activities` | List/create activities. |
| `PATCH/DELETE` | `/api/v1/activities/:id` | Complete or delete an activity. |
| `GET/POST` | `/api/v1/tickets` | List/create tickets. |
| `PATCH` | `/api/v1/tickets/:id` | Update status/priority. |
| `GET/POST` | `/api/v1/chat/channels` | List/create channels. |
| `GET/POST` | `/api/v1/chat/channels/:id/messages` | Read/send messages. |
| `GET/POST` | `/api/v1/ai/chats` | List chats / send a message. |
| `DELETE` | `/api/v1/ai/chats/:id` | Delete a chat. |
| `GET` | `/api/v1/dashboard/summary` | KPIs and pipeline breakdown. |
| `GET` | `/api/v1/plans` | Active plans + current plan. |
| `GET/PATCH` | `/api/v1/workspace/settings` | Organization settings/members. |
| `GET/POST` | `/api/v1/workspace/active-business` | Read/switch the active business. |
| `PATCH/POST` | `/api/v1/workspace/onboarding` | Save onboarding / verify OTP. |
| `POST` | `/api/v1/auth/otp/send` | Send an email OTP. |
| `POST` | `/api/v1/auth/otp/verify` | Verify an email OTP. |
| `GET/POST/DELETE` | `/api/v1/integrations/connectors` | AI connector config. |
| `POST` | `/api/v1/integrations/models` | Discover provider models. |
| `GET/POST` | `/api/v1/integrations/apps` | Connected businesses. |
| `DELETE` | `/api/v1/integrations/apps/:id` | Remove a business. |

</details>

## AI providers

| Provider | Connector ID | Notes |
| --- | --- | --- |
| Groq | `groq` | OpenAI-compatible endpoint; model discovery supported. |
| OpenAI | `openai` | OpenAI-compatible endpoint; model discovery supported. |
| Google Gemini | `google_ai` | OpenAI-compatible endpoint; model discovery supported. |
| Anthropic | `anthropic` | Native Messages API; curated model list. |
| Perplexity | `perplexity` | OpenAI-compatible endpoint; curated model list. |
| Ollama | `ollama` | Local/self-hosted; manual model name and endpoint. |

Configure providers in **Settings → Integrations**. Keys are stored per organization.

## Theming

Nexa ships with six presets: **Linear Indigo**, **Vercel Mono**, **Emerald Fintech**, **Ocean Blue**, **Rose Pulse**, and **Amber Gold**. Light, dark, and system modes are handled by `next-themes`. Presets are persisted in `localStorage`.

## Deployment

### Vercel

1. Import the repository.
2. Add the variables from [Environment variables](#environment-variables).
3. Set the install command to `pnpm install` and the build command to `pnpm build`.
4. Run `pnpm db:deploy` in CI **before** promoting the deployment.
5. Add `https://your-domain.com/api/auth/callback/google` to Google OAuth.

### Docker / VPS

```dockerfile
FROM node:22-bookworm-slim AS base
RUN apt-get update && apt-get install -y openssl python3 make g++ && rm -rf /var/lib/apt/lists/*
RUN corepack enable
WORKDIR /app

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile

COPY . .
RUN pnpm db:generate && pnpm build

ENV NODE_ENV=production
EXPOSE 3000
CMD ["pnpm", "start"]
```

Run migrations as a release step:

```bash
pnpm db:deploy
```

Use a reverse proxy (Caddy/Nginx) for TLS and forwarded headers. Add a `/api/health` endpoint before wiring uptime checks.

## Project status

| Area | Status |
| --- | --- |
| Auth (password + Google) | ✅ Implemented |
| Leads, accounts, deals, activities, tickets | ✅ Implemented |
| Dashboard, reports, audit log | ✅ Implemented |
| AI copilot + provider connectors | ✅ Implemented |
| Team chat | ✅ Implemented |
| Billing and payments | 🚧 In progress |
| Transactional email / OTP delivery | 🚧 In progress |
| Public API keys | 🚧 In progress |
| Calls, campaigns, documents, automation, developer | 🚧 Planned |

## Production checklist

- [ ] `pnpm lint` and `pnpm build` pass on a clean clone.
- [ ] `pnpm audit --prod` has no critical/high findings.
- [ ] 32+ byte `JWT_SECRET` from a secret manager.
- [ ] PostgreSQL TLS verified (`sslmode=verify-full`), backups, and PITR enabled.
- [ ] Transactional email configured and OTP delivery tested.
- [ ] Payment provider and legal pages live.
- [ ] Provider/business secrets encrypted at rest and masked on read.
- [ ] Rate limits on auth, OTP, and AI endpoints.
- [ ] CSP, HSTS, and CSRF protection enabled.
- [ ] Health check, structured logs, metrics, and alerts configured.
- [ ] Plans seeded and plan limits verified.

## Roadmap

- [ ] Billing with a single payment provider and plan upgrades.
- [ ] Transactional email for OTPs, invitations, and notifications.
- [ ] Public API keys and signed webhooks.
- [ ] Real-time chat and notifications.
- [ ] Test suite (unit, integration, Playwright) and CI.
- [ ] More locales and per-organization timezone/currency handling.

## Contributing

1. Fork the repository and create a feature branch.
2. Run `pnpm lint` and `pnpm build` before opening a PR.
3. Keep migrations in `prisma/migrations`; never edit an applied migration.
4. Describe the user-facing change and include screenshots for UI work.

## Security

Please do not open public issues for security problems. Report them privately to the maintainers with reproduction steps and affected versions.

Never commit `.env` files, provider keys, session secrets, or database dumps.

## License

Licensed under the [Apache License 2.0](LICENSE).

---

<div align="center">
  <sub>Built with Next.js, Prisma, PostgreSQL, and Tailwind CSS.</sub>
</div>