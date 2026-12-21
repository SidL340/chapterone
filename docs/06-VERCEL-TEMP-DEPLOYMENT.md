# 06. Vercel Deployment Plan (Temporary Preview Before Hostinger Cloud)

This guide explains how to host **Chapter One** on **Vercel** first for instant live previews while keeping the codebase 100% ready to switch to **Hostinger Cloud (MySQL + local storage)** later.

---

## 1. How Dual-Target Hosting Works Automatically

| Layer | Local Dev | Vercel (Current Phase) | Hostinger Cloud (Final Move) |
| :--- | :--- | :--- | :--- |
| **Database** | SQLite (`prisma/schema.prisma`) | PostgreSQL via Neon / Supabase (`prisma/schema.postgres.prisma`) | MySQL / MariaDB (`prisma/schema.mysql.prisma`) |
| **Build Detection** | `npm run build` | `vercel.json` -> `npm run vercel-build` (`scripts/vercel-build.mjs`) inspects `DATABASE_URL` and auto-runs `prisma generate`, `prisma db push`, idempotent `seed.ts`, and `next build` | `npm run db:mysql:generate && npm run db:mysql:push && npm run build` |
| **Admin Photo Uploads** | Local disk `storage/uploads/` (`/api/media/...`) | **Vercel Blob** (`BLOB_READ_WRITE_TOKEN`) | Local disk `storage/uploads/` (`/api/media/...`) |

---

## 2. Step-by-Step Setup in Vercel Dashboard

### Step A: Import GitHub Repository
1. Go to [vercel.com/new](https://vercel.com/new) and import **`SidL340/chapterone`** (`main` branch).
2. `vercel.json` already configures `"buildCommand": "npm run vercel-build"` (`scripts/vercel-build.mjs`).

### Step B: Attach Database (PostgreSQL) & Media Storage (Vercel Blob)
1. In your Vercel project → **Storage** tab:
   - Create/Connect a **Neon Postgres** or **Supabase Postgres** database (automatically sets `DATABASE_URL` / `POSTGRES_PRISMA_URL`).
   - Create a **Vercel Blob** store (automatically sets `BLOB_READ_WRITE_TOKEN`) so Admin multi-photo uploads persist across deployments.

### Step C: Set Required Environment Variables
In Vercel **Settings → Environment Variables** (`Production` + `Preview`):
```env
JWT_SECRET="generate-a-64-char-random-secret"
NEXT_PUBLIC_SITE_URL="https://your-project-name.vercel.app"
WHATSAPP_ADMISSIONS_NUMBER="9779800000001"
SMS_PROVIDER="console"
```
*(Plus `DATABASE_URL` & `BLOB_READ_WRITE_TOKEN` auto-created by Step B. Do **not** manually set `NODE_ENV=production` in Vercel Env Vars — Vercel sets it automatically at runtime, and setting it during build skips `devDependencies`.)*

### Step D: Deploy & Verify
1. Trigger a **Redeploy** (with build cache cleared if added after first deploy).
2. Check `/api/health` -> expects `{ "ok": true, "runtime": "vercel", "mediaDriver": "vercel-blob", "databaseConnected": true }`.
3. Log into `/admin` using seeded credentials (`admin@chapterone.edu.np` / `Admin@ChapterOne2026`) and **immediately change the Super Admin password**.

---

## 3. Switching Later to Hostinger Cloud

When you are ready to move from Vercel to **Hostinger Cloud**:
1. Follow [05. Hostinger Cloud Deployment Guide](05-HOSTINGER-CLOUD-DEPLOYMENT.md):
   - Point your domain DNS from Vercel to Hostinger Cloud.
   - Set Hostinger MySQL `DATABASE_URL="mysql://..."` and omit `BLOB_READ_WRITE_TOKEN`.
   - Run `npm run db:mysql:generate`, `npm run db:mysql:push`, `npm run db:seed`, `npm run build`, and `npm start`.
2. Notice **no code rewrites are required** — [src/lib/media-storage.ts](../src/lib/media-storage.ts) automatically saves new Admin uploads to `storage/uploads/` on Hostinger's persistent disk, and [prisma/schema.mysql.prisma](../prisma/schema.mysql.prisma) matches PostgreSQL 1:1.
3. Optional data export: If you created new blogs/services on Vercel Postgres before moving, re-enter them via Admin CMS or export rows from Neon Postgres into Hostinger MySQL (`Service`, `ServicePhoto`, `BlogPost`, `BlogPhoto`, `Branch`, `SiteSettings`, `SplashOffer`, `SocialLink`). *(Keep any Vercel Blob URLs valid or re-upload photos to Hostinger before deleting Vercel Blob.)*
