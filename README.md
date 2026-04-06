# Finance Data Processing and Access Control System

Production-style REST API for managing financial transactions with **role-based access control** (RBAC), built with **Node.js**, **TypeScript**, **Express**, **Prisma**, **SQLite**, **Zod**, **JWT**, and **bcrypt**.

## Assumptions

- **SQLite** is used so reviewers can run the stack with no external database.
- **New registrations** always receive the **VIEWER** role to avoid privilege escalation via the public API; **ADMIN** / **ANALYST** accounts are created via **seed** (or direct DB changes).
- **JWT** carries `sub` (user id) and `role`; each protected request re-checks the user exists and `isActive`.
- **Category filtering** on transaction lists is **exact match** (SQLite has no case-insensitive mode in this schema).
- **Dashboard `categoryTotals`** sums **all** transaction amounts **per category** (both income and expense share the same category string in the model).

## Prerequisites

- Node.js **20+**
- npm

## Local setup

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Environment**

   Copy `.env.example` to `.env` and adjust if needed:

   ```bash
   copy .env.example .env
   ```

   On Unix-like systems use `cp .env.example .env`.

   `JWT_SECRET` must be **at least 16 characters** for token signing to work.

3. **Prisma client & database**

   ```bash
   npx prisma generate
   npx prisma db push
   ```

4. **Seed data** (1 Admin, 1 Analyst, 1 Viewer, 20 transactions)

   ```bash
   npx prisma db seed
   ```

   Seeded logins (same password for all): **`Password123!`**

   | Role    | Email               |
   |---------|---------------------|
   | ADMIN   | `admin@example.com` |
   | ANALYST | `analyst@example.com` |
   | VIEWER  | `viewer@example.com`  |

5. **Run the API**

   ```bash
   npm run dev
   ```

   Server default: `http://localhost:4500`

   **Interactive API docs (Swagger UI):** `http://localhost:<PORT>/api-docs` (e.g. `http://localhost:4500/api-docs` when using the default port).

## Scripts

| Command              | Description                    |
|----------------------|--------------------------------|
| `npm run dev`        | Start API with hot reload (tsx) |
| `npm run build`      | Compile TypeScript to `dist/`   |
| `npm start`          | Run compiled `dist/index.js`    |
| `npm run prisma:generate` | `prisma generate`          |
| `npm run prisma:push`     | `prisma db push`           |
| `npm run prisma:seed`     | `prisma db seed`           |
| `npm test`                | Vitest integration tests (`prisma/test.db`) |
| `npm run test:watch`      | Vitest watch mode          |

## Integration testing

Tests use **Vitest** and **Supertest** against the exported Express `app` (no TCP listen: Vitest sets `VITEST`, so `src/index.ts` skips `app.listen`).

- **Database:** `vitest.config.ts` sets `DATABASE_URL=file:./test.db`, which resolves to **`prisma/test.db`** — separate from your development `dev.db`, so `npm test` never wipes seeded dev data.
- **Schema:** `src/__tests__/setup/global-setup.ts` runs `prisma db push` once with that URL (so the Prisma CLI does not pick up `.env` and point at `dev.db`).
- **Data:** Before each test file, `resetAndSeedTestDatabase()` clears rows and creates an **ADMIN** and **VIEWER** with password **`TestPassword123!`** (see `src/__tests__/setup/init-test-db.ts`).

Suites cover auth, RBAC on transactions, dashboard summary shape, health, and `/users/me`.

## API overview

Base URL: `/api`

All successful JSON responses use `{ success: true, data: ... }` unless noted. Errors use:

```json
{ "success": false, "message": "...", "errors": {} }
```

`errors` is optional (e.g. validation).

### Auth (`/api/auth`)

| Method | Path        | Auth | Description        |
|--------|-------------|------|--------------------|
| POST   | `/register` | No   | Register (VIEWER)  |
| POST   | `/login`    | No   | Login → JWT        |

### Users (`/api/users`)

| Method | Path  | Auth   | Roles | Description   |
|--------|-------|--------|-------|---------------|
| GET    | `/me` | Bearer | Any active | Current profile |

### Transactions (`/api/transactions`)

| Method | Path    | Auth   | Roles        | Description                          |
|--------|---------|--------|--------------|--------------------------------------|
| POST   | `/`     | Bearer | ADMIN        | Create transaction                   |
| GET    | `/`     | Bearer | ADMIN, ANALYST | List with `page`, `limit`, `type`, `category` |
| PUT    | `/:id`  | Bearer | ADMIN        | Update transaction                   |
| DELETE | `/:id`  | Bearer | ADMIN        | Delete transaction (204)             |

### Dashboard (`/api/dashboard`)

| Method | Path       | Auth   | Roles              | Description                    |
|--------|------------|--------|--------------------|--------------------------------|
| GET    | `/summary` | Bearer | ADMIN, ANALYST, VIEWER | Aggregates + last 5 txs   |

### Health

| Method | Path      | Auth | Description |
|--------|-----------|------|-------------|
| GET    | `/health` | No   | Liveness    |

## Example requests

**Login**

```http
POST /api/auth/login
Content-Type: application/json

{ "email": "admin@example.com", "password": "Password123!" }
```

**Authorized call**

```http
GET /api/dashboard/summary
Authorization: Bearer <token>
```

## Architecture

- **Routes** — HTTP wiring, middleware order, validation hooks.
- **Controllers** — Parse HTTP, call services, shape responses.
- **Services** — Business logic and Prisma access.
- **Middlewares** — `authenticate`, `requireRole`, `validate` (Zod), `errorHandler`.
- **Schemas** — Zod definitions shared by validation and types.

## License

Private / assignment use.
