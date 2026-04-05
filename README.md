# Task Mint

A single-user todo app built with Next.js App Router, Neon Postgres, Drizzle ORM, and Vercel.

## Stack

- Next.js 16 + TypeScript
- Tailwind CSS 4
- Neon Postgres via `@neondatabase/serverless`
- Drizzle ORM + Drizzle Kit
- Server Actions for create, edit, toggle, and delete
- Vitest for lightweight service and utility coverage

## Local Setup

1. Install dependencies.
2. Copy `.env.example` to `.env.local`.
3. Add your Neon connection string to `DATABASE_URL`.
4. Generate and run migrations:

```bash
npm run db:generate
npm run db:migrate
```

5. Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

- `npm run dev` starts the app
- `npm run lint` runs ESLint
- `npm run test` runs Vitest
- `npm run db:generate` generates Drizzle migrations
- `npm run db:migrate` applies Drizzle migrations

## Database Schema

The app uses one table:

- `todos`
  - `id` UUID primary key
  - `title` text
  - `completed` boolean
  - `created_at` timestamp
  - `updated_at` timestamp

## Deploying to Vercel

1. Push the repo to GitHub.
2. Import the repository into Vercel.
3. Add `DATABASE_URL` in the Vercel project environment variables.
4. Run `npm run db:migrate` against the production database before first use, or from a trusted CI step.

## GitHub Workflow

- Keep the GitHub repository private for the MVP.
- Use Vercel’s GitHub integration for preview and production deploys.
- Add a Neon project per environment if you later split preview and production data.

## Acceptance Checklist

- Create, edit, complete, and delete todos
- Filter by all, active, and completed
- Persist data in Neon across page refreshes
- Build and deploy through Vercel with `DATABASE_URL` configured
