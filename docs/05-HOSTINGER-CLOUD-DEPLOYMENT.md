# 05. Hostinger Cloud Website Hosting Deployment Guide (MySQL / MariaDB)

This guide explains how to deploy **Chapter One** to **Hostinger Cloud Website Hosting** using Hostinger's built-in **MySQL / MariaDB** database and **Node.js Web App** hosting.

---

## 1. Database Choice for Hostinger Cloud

- **Hostinger Cloud Web Hosting (hPanel)** natively provides **MySQL / MariaDB** databases (it does not include managed PostgreSQL on shared/cloud web hosting plans).
- Therefore:
  - **Local Development:** Uses `prisma/schema.prisma` (**SQLite** `file:./dev.db`) so you can run and test immediately with zero local MySQL setup.
  - **Hostinger Cloud Production:** Uses `prisma/schema.mysql.prisma` (**MySQL / MariaDB**) with `@db.LongText` support for long blog articles, multi-photo captions, Google Map embeds, and AI layout JSON.

---

## 2. Step-by-Step Setup in Hostinger hPanel

### Step A: Create MySQL Database
1. Log in to **Hostinger hPanel** → **Databases** → **Management**.
2. Create a new database (e.g., `u123456789_chapterone`) and MySQL user (`u123456789_ch1admin`) with a strong password.
3. Note your `DATABASE_URL`:
   ```env
   DATABASE_URL="mysql://u123456789_ch1admin:YOUR_STRONG_PASSWORD@127.0.0.1:3306/u123456789_chapterone"
   ```

### Step B: Configure Environment Variables
In your Hostinger Node.js app environment settings (or `.env` on the server):
```env
NODE_ENV="production"
DATABASE_URL="mysql://u123456789_ch1admin:YOUR_STRONG_PASSWORD@127.0.0.1:3306/u123456789_chapterone"
JWT_SECRET="replace-with-random-64-char-hex-secret"
WHATSAPP_ADMISSIONS_NUMBER="9779800000001"
SMS_PROVIDER="sparrow" # or aakash / console
SPARROW_SMS_TOKEN="your-sparrow-sms-token"
GOOGLE_CLIENT_ID="your-google-oauth-client-id"
GOOGLE_CLIENT_SECRET="your-google-oauth-client-secret"
```

### Step C: Generate Prisma Client & Push Schema to Hostinger MySQL
Run on your Hostinger SSH terminal (or CI build step):
```bash
npm install
npm run db:mysql:generate
npm run db:mysql:push
npm run db:seed
npm run build
npm start
```

> **Note:** Remember to change the default seeded Super Admin password (`Admin@ChapterOne2026`) immediately after your first login on production!
