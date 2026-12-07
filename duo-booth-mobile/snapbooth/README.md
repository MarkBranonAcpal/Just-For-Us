# Duo Booth

Next.js 14 + Prisma (Postgres). Deploys to Vercel.

1. Create a Postgres database (Vercel Postgres, Neon or Supabase) and copy its URL.
2. Copy `.env.example` to `.env` and fill it in.
3. Local: `npm install && npx prisma db push && npm run seed && npm run dev`
4. Vercel: push to GitHub, import the repo, add the same four env vars, deploy. The build runs `prisma db push` automatically.
5. Run `npm run seed` once (locally, with the production DATABASE_URL in `.env`) to create the admin account.
