# CRM Feedback Form

Production-oriented CRM feedback form built with Next.js App Router, TypeScript, TailwindCSS, Prisma, PostgreSQL, Zod, React Hook Form, and TanStack Query.

## Architecture

The app is split by responsibility:

- `src/app` - Next.js App Router pages, API routes, global styles, and client providers.
- `src/components` - reusable UI components. `LeadForm` owns only form rendering and client submit state.
- `src/lib` - shared application code: Prisma client singleton, service catalog, and Zod validation.
- `prisma` - Prisma schema, migration SQL, and seed script.
- `database` - raw SQL fallback for environments where Prisma migrations cannot be executed automatically.

The main architectural choice is to normalize service types into a `Service` table and store leads in `Lead` with `serviceId` as a foreign key. This is more production-friendly than storing arbitrary text in every lead: it enforces valid service types, satisfies relational integrity, and keeps future admin/service management straightforward.

## Data Flow

1. User fills the form on `/`.
2. React Hook Form validates fields with the shared Zod schema.
3. TanStack Query sends a `POST /api/leads` mutation and manages `idle`, `loading`, `success`, and `error` states.
4. API route parses JSON and validates it again with the same Zod schema.
5. Prisma writes the lead to PostgreSQL.
6. The admin route `/admin` reads the latest 100 leads directly on the server and renders a table.

## Dependencies

- `next` - React framework with App Router and API routes.
- `react`, `react-dom` - UI runtime.
- `typescript` - static typing.
- `tailwindcss`, `postcss`, `autoprefixer` - responsive utility-first styling.
- `prisma` - schema, migrations, and generated database client tooling.
- `@prisma/client` - typed runtime database client.
- `zod` - shared client/server validation.
- `react-hook-form` - efficient form state and field-level errors.
- `@hookform/resolvers` - Zod integration for React Hook Form.
- `@tanstack/react-query` - mutation lifecycle for submit states and retries policy.
- `lucide-react` - accessible UI icons.
- `clsx` - conditional class composition.
- `tsx` - TypeScript seed script runner.
- `eslint`, `eslint-config-next` - linting.

## Environment

Create `.env` from `.env.example`:

```bash
cp .env.example .env
```

Required variables:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/crm_feedback?schema=public"
ADMIN_USERNAME="admin"
ADMIN_PASSWORD="change-me"
```

`/admin` shows an in-page login form and creates an HTTP-only admin session cookie after successful validation against `ADMIN_USERNAME` and `ADMIN_PASSWORD`.

## Local PostgreSQL

Example with Docker:

```bash
docker run --name crm-feedback-postgres \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=crm_feedback \
  -p 5432:5432 \
  -d postgres:16
```

## Install And Run

```bash
npm install
npm run prisma:generate
npm run prisma:migrate
npm run db:seed
npm run dev
```

Open:

- App: `http://localhost:3000`
- Admin: `http://localhost:3000/admin`

## Prisma

Development migration:

```bash
npm run prisma:migrate
```

Production migration:

```bash
npm run prisma:deploy
```

Seed services:

```bash
npm run db:seed
```

Open Prisma Studio:

```bash
npm run prisma:studio
```

## Raw SQL Fallback

If Prisma cannot run migrations in your environment, execute the SQL manually.

1. Create the database:

```sql
CREATE DATABASE crm_feedback;
```

2. Connect to it:

```bash
psql "postgresql://postgres:postgres@localhost:5432/crm_feedback"
```

3. Run schema SQL:

```bash
psql "postgresql://postgres:postgres@localhost:5432/crm_feedback" -f database/schema.sql
```

4. Run seed SQL:

```bash
psql "postgresql://postgres:postgres@localhost:5432/crm_feedback" -f database/seed.sql
```

`database/schema.sql` includes `CREATE TABLE`, `CREATE INDEX`, `FOREIGN KEY`, and `CONSTRAINT` statements. `database/seed.sql` inserts the service directory values required by the form.

## API

`POST /api/leads`

Request body:

```json
{
  "name": "Алексей Иванов",
  "phone": "+380 67 123 45 67",
  "email": "client@example.com",
  "serviceId": "consulting",
  "comment": "Нужна консультация по CRM"
}
```

Responses:

- `201` - lead created.
- `400` - invalid JSON.
- `422` - validation error.
- `409` - invalid service foreign key.
- `500` - unexpected server/database error.

## Validation Rules

- `name` - 2 to 120 characters.
- `phone` - `+`, digits, spaces, dots, parentheses, or hyphens; 10 to 20 characters.
- `email` - valid email, max 254 characters.
- `serviceId` - one of the seeded service IDs.
- `comment` - optional, up to 2000 characters.

Errors are displayed directly below each field. The form reserves error text height to avoid layout shift.

## Checks

```bash
npm run typecheck
npm run lint
npm run build
```

## Deploy

1. Provision PostgreSQL.
2. Set `DATABASE_URL`, `ADMIN_USERNAME`, and `ADMIN_PASSWORD` in the hosting provider.
3. Install dependencies with `npm ci`.
4. Run `npm run prisma:deploy` during release.
5. Build with `npm run build`.
6. Start with `npm run start` or deploy through a Next.js-compatible platform.

## Proposed Atomic Commits

1. `init next app router project`
2. `setup tailwind and base layout`
3. `setup prisma postgres schema`
4. `create lead and service models`
5. `implement lead validation schema`
6. `implement lead api route`
7. `create feedback form ui`
8. `add responsive states and loader`
9. `add password-protected admin page`
10. `add sql fallback and seed files`
11. `document setup and deployment`

## Improvement Ideas

- Add rate limiting and bot protection to `POST /api/leads`.
- Add admin pagination, filtering, and CSV export.
- Move service management into the admin panel.
- Add integration tests against a disposable PostgreSQL container.
- Add observability with structured logs and error tracking.
