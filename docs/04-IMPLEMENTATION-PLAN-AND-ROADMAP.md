# 04. Phased Implementation Plan, Operations & Risk Register

**Project:** Chapter One Unified Digital Campus & CMS Platform  
**Repository:** `https://github.com/SidL340/chapterone`  
**Execution Principle:** Build incrementally in verifiable vertical slices. Every phase ends with schema validation, production build verification (`npm run build`), type-checking, and end-to-end UI/API testing before moving forward.

---

## 1. Master Phased Execution Roadmap

### Phase 1: Database Foundation, Authentication & Multi-Role RBAC (Sprint 1)
**Goal:** Replace static `mock-data.ts` with a real relational database, session authentication, and role-based access control.
- **Deliverables:**
  1. Set up **Prisma ORM** with **Hostinger Cloud MySQL / MariaDB** target (`prisma/schema.mysql.prisma`) plus zero-config local SQLite mirror (`prisma/schema.prisma`) for instant local testing.
  2. Create deterministic seed script (`prisma/seed.ts`) migrating initial Nepal-localized Study Seats, Shifts (`NPR / Rs.`), Hostel Rooms/Beds, Batches, Notes, Exam Alerts (Lok Sewa, CEE, IOE, NEB +2, CA), Services, Blogs, Offers, Social Links, Kathmandu Branch, Testimonials, and FAQs.
  3. Implement Authentication (`/api/auth/*`):
     - **Google OAuth** sign-in.
     - **Phone Number + OTP (`+977`)** verification flow (pluggable Nepal SMS / WhatsApp provider + dev sandbox OTP log).
     - Secure HTTP-only session cookies + Role Middleware guarding `/admin/*` and `/portal/*` (`SUPER_ADMIN`, `CONTENT_EDITOR`, `FACULTY`, `WARDEN`, `STUDENT`, `PARENT`).
- **Verification Gate:** User can log in as Student or Admin; unauthenticated `/api/admin/*` requests return `401/403`; `prisma migrate` + `seed` + `npm run build` pass cleanly.

---

### Phase 2: Dynamic CMS, Multi-Photo Media Engine & AI Layout Director (Sprint 2)
**Goal:** Give the Admin Portal complete CRUD control over the entire website with multi-photo uploads and AI auto-layout adjustment.
- **Deliverables:**
  1. **Media Upload & Storage Pipeline (`/api/admin/media/*`):**
     - Local dev `/public/uploads` fallback + **Cloudflare R2 Presigned PUT** integration for production.
     - Automatic image optimization metadata & multi-photo ordering (`ServicePhoto`, `BlogPhoto`, `HostelRoomPhoto`).
  2. **Admin CMS Modules inside `/admin`:**
     - **Services Manager:** Add, edit, delete services + upload/reorder multiple photos + custom WhatsApp inquiry template.
     - **Blogs Manager:** Add, edit, delete blogs + rich content + attach multiple photos + SEO fields + Draft/Published toggle.
     - **Splash Notice & Offers Manager:** Configure popup splash banner (image, timer, CTA, frequency, active pages), top ticker, and offer cards.
     - **Social Media Manager:** CRUD for social links & showcase feed cards.
     - **Branch & Google Map Manager:** Admin pastes Google Maps Embed URL / Place link / coordinates & campus info.
     - **Site Settings & Organizational Pages Editor:** Hero copy, Testimonials, Faculty, FAQs, Careers, Legal pages.
  3. **AI Layout Director (`/api/admin/ai-layout/*` & `GalleryRenderer`):**
     - Deterministic Smart Multi-Photo Gallery (`1`, `2`, `3`, `4-5`, `6+` photo layouts + Lightbox).
     - Orphan-free dynamic service/blog grid adjustment.
     - AI Theme/Layout Assistant with WCAG contrast guardrails, split-screen preview, and version rollback.
- **Verification Gate:** Admin adds a new Service with 5 photos and a Blog with 4 photos → photos upload, layout engine adapts cleanly, and changes appear live on `/services` and `/blogs` immediately.

---

### Phase 3: Public Institutional Pages, WhatsApp Inquiry CRM & Org Features (Sprint 3)
**Goal:** Build the complete, authentic public web presence and organization workflows.
- **Deliverables:**
  1. **Refactored Home (`/`):** Driven 100% by DB `SiteSettings`, dynamic `SplashOfferModal`, sticky notice bar, live campus metrics, dynamic Services, Rankers/Testimonials, Latest Blogs, Social Showcase, Google Map section, and Quick Inquiry bar.
  2. **Dedicated Public Routes:**
     - `/services` & `/services/[slug]` (with multi-photo lightbox + WhatsApp inquire).
     - `/blogs` & `/blogs/[slug]` (editorial typography + multi-photo gallery + SEO JSON-LD).
     - `/offers` (active discounts, countdowns, scholarship notices).
     - `/contact` (interactive admin-configured Google Map, branch switcher, visiting hours).
     - `/inquiry` (full inquiry intake + Lead CRM persistence + instant formatted WhatsApp chat launch).
     - `/about` (mission, campus facilities, faculty directory) & `/careers` (job openings & applications).
     - `/faq` & legal routes (`/legal/privacy-policy`, `/legal/terms`, `/legal/refund-policy`, `/legal/hostel-rules`).
  3. **Admin Lead CRM (`/admin/inquiries`):** Track leads from `NEW → CONTACTED → VISIT_BOOKED → CONVERTED`, assign staff, add notes, 1-click WhatsApp follow-up.
- **Verification Gate:** Submitting an inquiry saves to DB, appears in Admin CRM, and generates accurate pre-filled WhatsApp message link; Google Map updates dynamically when changed in Admin.

---

### Phase 4: Production Study Sanctuary & Boys Hostel Engines (Sprint 4)
**Goal:** Turn Study Room and Boys Hostel prototypes into atomic, revenue-ready operational modules.
- **Deliverables:**
  1. **Transactional Seat & Shift Booking (`/study-space` + `/api/study/*`):**
     - Real-time shift availability queried from PostgreSQL.
     - Atomic booking locks (prevent concurrent double booking of same seat + shift).
     - Rotating QR turnstile pass generation + Locker add-on inventory.
     - Admin 2D Seat Map Configurator (add/edit seats, rows, floors, maintenance status, shift pricing).
  2. **Boys Hostel Operations (`/hostel` + `/api/hostel/*`):**
     - Live Room/Bed inventory + Multi-photo room gallery.
     - Tenant onboarding with KYC upload + security deposit ledger.
     - Daily Mess Menu & Meal Leave Rebate tracker.
     - Digital Gate Pass workflow (Student request → Warden approve → Parent SMS/WhatsApp log).
     - Hostel Maintenance Ticketing.
- **Verification Gate:** Booking seat `A1` in Morning Shift marks `A1` reserved for Morning only while leaving `A1` available for Evening; concurrent booking tests reject duplicate reservations safely.

---

### Phase 5: Coaching LMS, Zoom Web SDK, DRM Video & Notes Vault (Sprint 5)
**Goal:** Productionize live Zoom integration, anti-piracy video streaming, offline caching, and stamped PDF notes.
- **Deliverables:**
  1. **Zoom Server-to-Server OAuth + Embedded Zoom Web SDK (`/coaching`):**
     - Backend signs short-lived Zoom SDK JWTs only for enrolled, fee-active students; meeting passwords never sent to browser.
  2. **Bunny.net Stream / Cloudflare Stream Integration:**
     - Admin uploads lecture → HLS transcoding + AES-128 encryption.
     - Tokenized playback endpoint (`/api/coaching/stream-token/[id]`) + drifting forensic watermark (`Name + Phone + SessionID`).
     - In-App Offline Save via Service Worker + encrypted `IndexedDB` chunk cache (with 7-day auto-expiry, zero external export).
  3. **Notes & Exam Center (`/resources`):**
     - Cloudflare R2 PDF storage + server-side `pdf-lib` student watermarking.
     - `PDF.js` canvas-only viewer blocking native print/save.
     - YouTube Data API v3 sync worker + Admin Exam Alert publisher with WhatsApp notification dispatch.
- **Verification Gate:** Non-enrolled users cannot obtain Zoom signatures or HLS tokens (`403`); stamped PDF contains active user's identity on every page; offline cache plays without network inside origin only.

---

### Phase 6: Student/Parent Portal, Billing Automation & Enterprise Analytics (Sprint 6)
**Goal:** Complete member self-service, recurring billing, and organizational governance.
- **Deliverables:**
  1. **Student & Parent Portal (`/portal`):**
     - Unified dashboard: Digital QR Pass, Desk Subscription, Enrolled Batches, Hostel Room/Mess/Gate Pass, Invoices & Receipts, Study Streak Timer, Support Tickets.
     - Parent read-only guardian link view.
  2. **Automated Billing & Payment Gateway:**
     - Integration with Razorpay / Stripe / eSewa / Khalti / UPI QR verification.
     - Scheduled cron job generating monthly rent/subscription invoices + WhatsApp payment links 3 days before due date.
  3. **Governance & SEO:**
     - Audit log viewer in `/admin/audit`, CSV/JSON financial exports, dynamic `sitemap.xml`, `robots.txt`, and automated backup documentation.
- **Verification Gate:** End-to-end payment updates invoice status, extends seat/hostel validity, logs audit trail, and generates downloadable receipt.

---

### Phase 7: Native Mobile App Wrapper for Hardware Anti-Screenshot (Sprint 7 — Future Mobile Expansion)
**Goal:** Achieve OS-level screenshot & screen-recording blocking on Android & iOS.
- **Deliverables:**
  - Flutter mobile client consuming the same REST/Next.js APIs.
  - Android `FLAG_SECURE` enabled on lecture & notes screens (OS blacks out screenshots/recordings).
  - iOS `UIScreen.capturedDidChangeNotification` blur overlay + sandboxed encrypted offline downloads.

---

## 2. Environment & Infrastructure Matrix

| Service | Local Development | Production Deployment |
| :--- | :--- | :--- |
| **Web & API** | Next.js 14 Dev Server (`localhost:3000`) | Hostinger Cloud Web Hosting (Node.js Web App) |
| **Database** | SQLite (`prisma/schema.prisma`) zero-config local dev | **Hostinger Cloud MySQL / MariaDB** (`prisma/schema.mysql.prisma`) |
| **Cache / Locks** | In-memory dev lock fallback | MySQL Row Locks / Upstash Redis |
| **Photos & PDFs** | Local `public/uploads/` | Hostinger Storage / Cloudflare R2 (`$0` egress) |
| **Video & DRM** | Signed local/HLS test stream | Bunny.net Stream or Cloudflare Stream |
| **Live Classes** | Zoom Sandbox Credentials | Zoom Server-to-Server OAuth + Meeting Web SDK |
| **Auth** | Google OAuth Dev + Dev OTP Preview | Google OAuth + Sparrow SMS / Aakash SMS / WhatsApp OTP |
| **WhatsApp** | `wa.me` structured handoff + webhook mock | `wa.me` handoff + Meta WhatsApp Cloud API |
| **Payments** | Sandbox payment verifier | eSewa / Khalti / Fonepay QR / ConnectIPS |
| **AI Engine** | Deterministic Layout Engine + LLM API key | Gemini / OpenAI structured JSON layout & SEO API |

---

## 3. Technical Risk Register & Mitigations

| Risk | Severity | Mitigation Strategy |
| :--- | :--- | :--- |
| **Desktop browser screen capture tools (OBS/OS snip)** | High | Browsers cannot block OS-level screen recorders 100%; mitigate via **drifting forensic watermarking** (exposes leaker's phone number), tab-blur blanking, short-lived HLS tokens, and **Flutter `FLAG_SECURE` app** for maximum security. |
| **Concurrent double-booking of study seats or hostel beds** | High | Enforce PostgreSQL transactional isolation + unique partial indexes / date-overlap exclusion checks + Redis short-lived checkout lock. |
| **Admin uploading huge uncompressed photos slowing down pages** | Medium | Direct presigned R2 uploads + automatic WebP/AVIF resizing + Next.js `<Image>` responsive `srcset` + lazy loading. |
| **AI Design Auto-Adjuster generating "vibe-coded" or unreadable layouts** | Medium | Constrain AI output to strict JSON schema presets, enforce WCAG AA contrast validator (≥ 4.5:1), ban unapproved gradients/blobs, and require Admin preview before publish. |
| **WhatsApp Business API template approval delays** | Medium | Implement immediate `wa.me` pre-filled deep-linking on day one (zero approval needed), layered with Cloud API automated webhooks once Meta templates are approved. |
| **Zoom meeting links leaked outside paying batch** | High | Never surface `join_url` or passcode to frontend; embed Zoom Web SDK with backend-signed 1-time JWTs verified against active enrollment. |

---

## 4. Immediate Next Step (Ready for Phase 1 Execution)

Once you review and approve this documentation & roadmap:
1. We initialize **Prisma + Database Schema + Seed Data** (Phase 1).
2. We build the **Media Upload & Full Admin CMS** for Services, Blogs, Multi-Photos, Offers/Splash Notices, Social Showcase, Google Maps, and AI Layout Director (Phase 2).
3. We connect the **Public Website, WhatsApp Inquiry CRM, Student Portal, and Operational Modules** (Phases 3–6).
