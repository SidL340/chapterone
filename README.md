# Chapter One — Unified Academic Sanctuary & Platform

> **Editorial Design • 24/7 Self-Study Desks • DRM Zoom Live Coaching • Boys Hostel Residences • YouTube Broadcasts & Protected Notes Hub**

---

## 🏛️ Ecosystem Overview

**Chapter One** is an enterprise-grade platform uniting three core pillars of student life into a single digital-physical ecosystem:

1. **24/7 Silent Study Sanctuary (Desks & Shifts):** Interactive 2D desk matrix (48 individual desks, power sockets, keypad lockers, ergonomic chairs) with 4 shift options (Morning, Evening, Night, 24/7 Dedicated).
2. **Hybrid Tuition & Zoom Coaching:** In-browser Zoom Web SDK live classes (isolated server-side credentials), custom video player with **forensic dynamic watermarking** (student's name & phone floating across screen) and screenshot/print protection.
3. **Executive Boys Hostel Living:** Single, double, and triple-sharing AC/non-AC room inventory, 3-meal dietary planner with meal-leave rebates, and biometric digital gate pass logging.
4. **YouTube & Notes Knowledge Base:** Automated sync with Chapter One’s official YouTube channel, accompanied by in-browser stamped PDF notes and real-time competitive exam tracking (UPSC, JEE, NEET, SSC).
5. **Super Admin Control Room:** Real-time seat occupancy analytics, hostel bed status, automated WhatsApp invoice and rent reminders, and content management.

---

## 🔒 Security & Anti-Piracy Architecture

* **Dynamic Forensic Watermark:** Floats randomly across video lectures and stamps student identity (`Name + Mobile Number + IP`) onto every PDF page margin.
* **Anti-Screen Recording Interception:** Intercepts `PrintScreen`, `Ctrl+P`, `Ctrl+S`, `F12`, and blanks out video on tab switch/blur.
* **Encrypted HLS Stream Simulation:** Ready for integration with Cloudflare Stream or Bunny.net DRM (AES-128 tokenized playlists).
* **Cloudflare R2 + PDF Stamping:** Notes are stored with zero-egress fees and stamped in memory before delivery.

---

## 📚 Project Documentation & Master Planning (`docs/`)

Full engineering documentation, database design, AI layout specs, and phased implementation roadmap:

- [01. Product Requirements & Feature Specification](docs/01-PRODUCT-REQUIREMENTS-AND-FEATURES.md) — Current baseline audit, all 12 core & organizational modules (Services, Blogs, Multi-Photo Galleries, Splash Offers, Social Showcase, Google Maps, WhatsApp CRM, Study Space, Coaching/Zoom/DRM, Boys Hostel, Student/Parent Portal, RBAC & Compliance).
- [02. System Architecture & Database Blueprint](docs/02-SYSTEM-ARCHITECTURE-AND-DATABASE.md) — System context diagrams, Bunny/Cloudflare HLS DRM & offline cache pipeline, Cloudflare R2 PDF/photo pipeline, full relational database schema, and API route specifications.
- [03. Institutional Design System & AI Layout Engine](docs/03-DESIGN-SYSTEM-AND-AI-LAYOUT-ENGINE.md) — Anti-"vibe-coded" visual architecture and two-layer AI Design Auto-Adjuster specification.
- [04. Phased Implementation Plan & Risk Register](docs/04-IMPLEMENTATION-PLAN-AND-ROADMAP.md) — Sprint-by-sprint roadmap (Phases 1–7), environment matrix, verification gates, and risk mitigations.
- [05. Hostinger Cloud Deployment Guide](docs/05-HOSTINGER-CLOUD-DEPLOYMENT.md) — Production deployment on Hostinger Cloud Web Hosting with MySQL / MariaDB (`prisma/schema.mysql.prisma`).
- [06. Temporary Vercel Deployment Plan](docs/06-VERCEL-TEMP-DEPLOYMENT.md) — Vercel PostgreSQL (`prisma/schema.postgres.prisma`) + Vercel Blob preview setup and smooth migration back to Hostinger.

---

## 🛠️ Tech Stack

* **Framework:** Next.js 14+ (App Router, Server & Client Components)
* **Language:** TypeScript 5.6
* **Styling:** Tailwind CSS with custom editorial institutional palette (Deep Oxford Blue `#0B192C`, Academic Slate, Muted Brass Gold `#B8863B`, Warm Parchment)
* **Icons:** Lucide React
* **Confetti & Interactive Feedback:** `canvas-confetti`
* **Fonts:** Newsreader (Serif), Plus Jakarta Sans (Sans-serif), Geist Mono (Monospace)

---

## 🚀 Getting Started

### 1. Install Dependencies & Initialize Database (Local SQLite Dev)
```bash
cp .env.example .env
npm install
npm run db:push
npm run db:seed
```

### 2. Run Local Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### 3. Build for Production (Hostinger Cloud MySQL / Node.js)
See [05-HOSTINGER-CLOUD-DEPLOYMENT.md](docs/05-HOSTINGER-CLOUD-DEPLOYMENT.md) for MySQL (`prisma/schema.mysql.prisma`) setup.
```bash
npm run build
npm start
```

---

## 🗺️ Application Routes

| Path | Feature Description |
| :--- | :--- |
| `/` | One-frame responsive Homepage with live desk snapshot, tabbed Services/Shifts/Blogs/YouTube/Social hub, Google Map, and WhatsApp Inquiry. |
| `/services` & `/services/[slug]` | Dynamic service catalog with AI-adapted multi-photo galleries, Lightbox, and direct WhatsApp inquiry. |
| `/blogs` & `/blogs/[slug]` | Multi-photo editorial blogs, category filtering, Markdown rendering, and SEO metadata. |
| `/study-space` | Shift plans, pricing, sanctuary amenities & study room services showcase + WhatsApp inquiry (no self-booking). |
| `/coaching` | Protected DRM watermarked video player, IndexedDB offline watch-later cache, and batch advertisement cards. |
| `/resources` | Server-stamped PDF notes downloads (`%PDF-1.4` watermarked), YouTube channel feed, and Nepal exam timeline (Lok Sewa, CEE, IOE). |
| `/offers` | Active scholarships, bundles, and notices with WhatsApp claim buttons. |
| `/contact` & `/inquiry` | Admin-configured Google Maps campus locator and WhatsApp-connected admissions inquiry CRM. |
| `/about`, `/faq`, `/careers`, `/legal/[slug]` | Faculty directory, ranker testimonials, FAQs, job openings, and institutional policy documents. |
| `/portal` | Authenticated Student Portal (QR Turnstile Pass, Active Desk, Enrolled Coaching, Support Tickets). |
| `/admin` | RBAC-protected Super Admin CMS (Services + Multi-Photos, Blogs + Photos, Splash Offers, Social Showcase, Google Maps, AI Design Studio, Inquiries CRM). |
| `/login` | Multi-mode authentication gateway (Nepal `+977` Phone OTP, Google SSO, Staff Password). |

---

© 2026 Chapter One Educational Systems. All rights reserved.
