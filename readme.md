# Eskalate News API

Production-style REST API for authors/readers with soft deletion, read tracking, and daily analytics aggregation.

## Stack

- Node.js + TypeScript + Express
- PostgreSQL + Prisma
- Zod validation
- JWT auth + Argon2 password hashing
- Vitest + Supertest

## Features

- Signup/Login with strong password policy and JWT.
- RBAC (`author`, `reader`) + ownership checks.
- Author endpoints:
  - `POST /articles`
  - `PUT /articles/:id`
  - `DELETE /articles/:id` (soft delete)
  - `GET /articles/me`
- Public endpoints:
  - `GET /articles` (published + not deleted, filtered + paginated)
  - `GET /articles/:id` (records read in DB, fire-and-forget)
- Analytics:
  - Read events written to `ReadLog`; trigger aggregation via `POST /analytics/run`.
  - Author dashboard `GET /author/dashboard`.

## Env Variables

Copy `.env.example` to `.env` and set values:

```bash
NODE_ENV=development
PORT=3000
DATABASE_URL=postgresql://...
JWT_SECRET=replace_me
JWT_EXPIRES_IN=24h
```

## Setup

```bash
pnpm install
pnpm prisma:generate
pnpm prisma:migrate
pnpm prisma:seed
```

## Run

```bash
pnpm dev
```

Build + start:

```bash
pnpm build
pnpm start
```

## Testing

```bash
pnpm test
```

## Useful Scripts

- `pnpm lint`
- `pnpm typecheck`
- `pnpm prisma:generate`
- `pnpm prisma:migrate`
- `pnpm prisma:seed`

## Architecture Notes

- API returns standardized response shape:
  - base: `Success`, `Message`, `Object`, `Errors`
  - paginated: `Success`, `Message`, `Object`, `PageNumber`, `PageSize`, `TotalSize`, `Errors`
- Public-facing article queries enforce `status=Published` and `deletedAt=null`.
- Read logging is fire-and-forget (direct DB write) so the response is not blocked.
- Aggregation uses UTC day boundaries (GMT-compatible behavior).
