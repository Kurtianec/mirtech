# MirTech Store

Next.js storefront with a Prisma/PostgreSQL database.

## Local development

1. Install Node.js 20.9+.
2. Copy `.env.example` to `.env` and fill in Neon pooled `DATABASE_URL`, direct `DIRECT_URL`, and a unique `ADMIN_PASSWORD` (16+ characters).
3. Install dependencies: `npm install`.
4. Generate Prisma Client: `npm run db:generate`.
5. Apply migrations: `npm run db:deploy`.
6. Start locally: `npm run dev`.

## Vercel deployment

- Import this GitHub repository into Vercel.
- Framework preset: Next.js; build command: `npm run build`.
- Add `DATABASE_URL`, `DIRECT_URL`, and `ADMIN_PASSWORD` to Production, Preview, and Development environments as appropriate.
- `DATABASE_URL` must use Neon pooled endpoint (hostname includes `-pooler`). `DIRECT_URL` must use the direct Neon endpoint (without `-pooler`).
- Deploy. The included `vercel.json` runs `prisma migrate deploy` before each build, applying only migrations that have not yet been applied. Ensure the database variables are configured for each environment that you deploy.

## Notes

- Existing SQLite data is not automatically copied to Neon. Export/import products separately if the original database contains data that must be retained.
- Product image URL handling and existing image UI are intentionally unchanged.
- The admin login uses `ADMIN_PASSWORD`; there is no built-in fallback password. Admin sessions are stored as SHA-256 token hashes and expire after 24 hours.
