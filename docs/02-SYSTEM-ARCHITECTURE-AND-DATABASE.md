# 02. System Architecture, Storage Engineering & Database Blueprint

**Project:** Chapter One Unified Platform  
**Purpose:** Technical architecture for scalable full-stack CMS, Study Room booking, Zoom + DRM Coaching, Boys Hostel management, Notes/Video storage, WhatsApp CRM, and AI Layout Director.

---

## 1. High-Level System Architecture

```mermaid
flowchart TB
    subgraph Clients["Client Layer"]
        Web["Next.js 14+ Web & PWA<br/>(Public Site, Student Portal, Admin CMS)"]
        Mobile["Flutter Mobile App (Phase 7)<br/>(FLAG_SECURE Anti-Screenshot + Encrypted Offline)"]
    end

    subgraph Edge["Edge & Security Layer"]
        Middleware["Next.js Middleware / API Gateway<br/>(JWT Session, RBAC Guard, Rate Limiting)"]
    end

    subgraph CoreServices["Application Services (Next.js App Router API / Node.js)"]
        CMS["Dynamic CMS & Multi-Photo API<br/>(Services, Blogs, Offers, Social, Maps)"]
        AILayout["AI Design & Content Engine<br/>(Layout Auto-Adjuster + Contrast Guard)"]
        Booking["Allotment & Transaction Engine<br/>(Desks, Shifts, Hostel Beds, Locks)"]
        Learning["Coaching & Zoom Token Service<br/>(Zoom S2S OAuth + DRM Token Signer)"]
        CRM["Inquiry, WhatsApp & Notification Service<br/>(Lead Pipeline, Exam Alerts, Billing)"]
    end

    subgraph DataLayer["Persistence & Storage"]
        Postgres[("MySQL / MariaDB + Prisma ORM<br/>(Hostinger Cloud DB • SQLite Dev Mirror)")]
        Redis[("Redis Cache / Lock<br/>(Seat Hold Locks & Rate Limit)")]
        R2[("Cloudflare R2 Object Storage<br/>(Photos, Handwritten PDFs — $0 Egress)")]
        Stream["Bunny.net / Cloudflare Stream<br/>(AES-128 HLS Video DRM & Transcoding)"]
    end

    subgraph External["External Integrations"]
        Auth["Google OAuth + Phone OTP (Sparrow SMS / Aakash SMS / WhatsApp)"]
        Zoom["Zoom Meeting Web SDK & Server-to-Server API"]
        YouTube["YouTube Data API v3"]
        WhatsApp["WhatsApp Deep-Link + Business Cloud API"]
        Payments["Nepal Payment Gateways (eSewa / Khalti / Fonepay / ConnectIPS)"]
        GMaps["Google Maps Embed / Places API"]
    end

    Web --> Middleware
    Mobile --> Middleware
    Middleware --> CMS & AILayout & Booking & Learning & CRM

    CMS --> Postgres & R2
    AILayout --> Postgres
    Booking --> Postgres & Redis & Payments
    Learning --> Postgres & Stream & Zoom & YouTube & R2
    CRM --> Postgres & WhatsApp & GMaps
    Middleware --> Auth
```

---

## 2. Media, Video & Notes Storage Architecture

### 2.1 Video Storage & DRM Streaming (No Outside Downloads / Anti-Piracy)
**Why raw files (S3 MP4 / Google Drive) fail:** Direct MP4 links can be intercepted via browser DevTools or download managers (IDM), lack adaptive bitrates (causing mobile buffering), and incur massive egress charges.

**Production Video Pipeline:**
1. **Ingestion & Transcoding (Bunny.net Stream or Cloudflare Stream):**
   - Faculty uploads lecture or Zoom Cloud Recording webhook pushes video automatically.
   - Stream engine transcodes into adaptive HLS bitrates (`1080p`, `720p`, `480p`, `360p`) split into 2-second `.ts`/`.m4s` segments encrypted with **AES-128** keys.
2. **Short-Lived Tokenized Playback:**
   - Backend validates active batch enrollment + fee clearance, then signs a **120-second expiring HMAC token** bound to the user's session/IP.
   - Sharing the `.m3u8` URL fails immediately with `403 Forbidden`.
3. **In-App "Save to Watch Later" (Offline Playback Without Export):**
   - **Web / PWA:** Custom Service Worker + `IndexedDB` stores encrypted HLS chunks plus a session-wrapped decryption key with a configurable TTL (e.g., 7 days offline validity). Files are unusable outside the browser origin.
   - **Native App (Flutter):** Downloads AES-encrypted chunks to sandboxed app-private storage; decrypted frames play in memory inside a `FLAG_SECURE` surface.
4. **Anti-Screenshot & Forensic Deterrence:**
   - **Floating Forensic Watermark:** Displays Student Name + Phone + Timestamp drifting unpredictably across the video player canvas.
   - **Browser Defenses:** Blocks right-click, `PrintScreen`, `Ctrl+S`, `Ctrl+P`, `F12`, disables PiP export, and pauses/blanks video on `window.blur` / `document.visibilityState === 'hidden'`.
   - **Native Defenses:** Android `WindowManager.LayoutParams.FLAG_SECURE` renders black frames in screenshots/recordings; iOS monitors `UIScreen.isCaptured` to mask video immediately.

---

### 2.2 Notes & PDF Storage Pipeline (Cloudflare R2 + Dynamic Stamping)
1. **Object Storage:** All original master PDFs live in a **private Cloudflare R2 bucket** (S3-compatible, **$0 egress bandwidth fees**, saving up to 85% vs AWS S3).
2. **Dynamic Per-Student Stamping (`pdf-lib`):**
   - When a logged-in student opens or downloads permitted notes, the backend fetches the private R2 file, injects a subtle semi-transparent header/footer & diagonal stamp (`"Licensed to: [Name] | [Phone] | [StudentID]"`), and streams the stamped bytes.
3. **Protected In-Browser Reader (`PDF.js`):**
   - Renders pages to HTML5 `<canvas>` elements inside Chapter One's reader UI instead of native browser PDF viewers—disabling the native "Save As" & print toolbar.

---

### 2.3 Multi-Photo CMS Storage (Services, Blogs, Hostels, Galleries)
Admins frequently upload multiple high-resolution photos per Blog post, Service card, Offer banner, or Hostel room.
1. **Direct Signed Upload (`Presigned PUT`):**
   - Admin UI requests a signed upload URL from `/api/admin/media/presign`, uploads directly to Cloudflare R2 (preventing Next.js server memory bottlenecks), and registers metadata in `MediaAsset`.
2. **Automatic Image Optimization:**
   - Server/Edge worker (or `sharp` / Cloudflare Images) generates responsive WebP/AVIF variants (`thumb: 400px`, `medium: 900px`, `full: 1600px`) plus width/height/blurhash for zero layout shift (CLS = 0).
3. **Multi-Photo Order & Roles:**
   - Join tables (`ServicePhoto`, `BlogPhoto`, `HostelRoomPhoto`) store `sortOrder`, `isCover`, `caption`, and `altText` (auto-suggested by AI if left blank).

---

## 3. Complete Relational Database Schema (MySQL / MariaDB for Hostinger Cloud + Prisma)

> **Hostinger Cloud Compatibility Note:** Hostinger Cloud Web Hosting (hPanel) natively provides **MySQL / MariaDB** databases and supports Node.js apps. To provide zero-friction local development alongside direct Hostinger Cloud deployment, the repository maintains a **100% type-compatible Prisma architecture**:
> - `prisma/schema.prisma` (SQLite `file:./dev.db` for instant local development when MySQL isn't installed locally)
> - `prisma/schema.mysql.prisma` (MySQL / MariaDB target for Hostinger Cloud Web Hosting with `DATABASE_URL="mysql://..."`)

### 3.1 Entity-Relationship Overview

```mermaid
erDiagram
    BRANCHES ||--o{ STUDY_SEATS : has
    BRANCHES ||--o{ HOSTEL_ROOMS : has
    BRANCHES ||--o{ INQUIRIES : receives

    USERS ||--o{ SEAT_BOOKINGS : reserves
    USERS ||--o{ BED_BOOKINGS : occupies
    USERS ||--o{ ENROLLMENTS : enrolls
    USERS ||--o{ INVOICES : billed
    USERS ||--o{ BLOGS : authors
    USERS ||--o{ SUPPORT_TICKETS : submits
    USERS ||--o{ AUDIT_LOGS : performs

    SERVICES ||--o{ SERVICE_PHOTOS : contains
    BLOGS ||--o{ BLOG_PHOTOS : contains
    HOSTEL_ROOMS ||--o{ HOSTEL_BEDS : contains
    HOSTEL_ROOMS ||--o{ ROOM_PHOTOS : contains

    STUDY_SEATS ||--o{ SEAT_BOOKINGS : booked_in
    SHIFTS ||--o{ SEAT_BOOKINGS : shift_type
    HOSTEL_BEDS ||--o{ BED_BOOKINGS : allocated_in

    COACHING_BATCHES ||--o{ ENROLLMENTS : has
    COACHING_BATCHES ||--o{ LIVE_SESSIONS : schedules
    COACHING_BATCHES ||--o{ RECORDINGS : includes
```

### 3.2 Core Tables & Field Specifications

#### A. Identity, RBAC & Multi-Branch
- **`User`**: `id`, `name`, `email` (unique, nullable), `phone` (unique, nullable), `role` (`SUPER_ADMIN | CONTENT_EDITOR | FACULTY | WARDEN | FINANCE | STUDENT | PARENT`), `avatarUrl`, `googleId`, `guardianUserId` (for parent link), `kycStatus`, `kycDocUrl`, `isActive`, `createdAt`, `updatedAt`.
- **`Branch`**: `id`, `name`, `slug`, `address`, `city`, `phone`, `whatsappNumber`, `email`, `googleMapsEmbedUrl`, `googleMapsPlaceUrl`, `latitude`, `longitude`, `openingHours`, `isPrimary`, `isActive`.

#### B. Full Dynamic CMS, Splash Notices, Social & AI Theme
- **`SiteSettings`** (Singleton / per-branch config): `id`, `brandName`, `tagline`, `logoUrl`, `heroHeadline`, `heroSubheadline`, `heroImageUrl`, `admissionsWhatsapp`, `supportEmail`, `footerBio`, `activeThemePreset`, `aiDesignConfigJson` (stores AI layout rules, section ordering, surface cadence, contrast-checked accents), `seoTitle`, `seoDescription`, `updatedAt`.
- **`SplashOffer`**: `id`, `title`, `subtitle`, `badgeText`, `bannerImageUrl`, `ctaLabel`, `ctaUrl`, `whatsappPrefillText`, `targetPages` (JSON array), `startsAt`, `expiresAt`, `showOncePerSession` (bool), `priority`, `isActive`, `type` (`SPLASH_MODAL | TOP_TICKER | OFFER_CARD`).
- **`Service`**: `id`, `slug`, `title`, `category` (`STUDY_SPACE | COACHING | HOSTEL | MENTORSHIP | LOCKER | OTHER`), `shortSummary`, `fullDescription`, `priceLabel`, `billingCycle`, `featuresJson`, `isFeatured`, `displayOrder`, `layoutStyle` (`AUTO_AI | SPLIT | BENTO | CAROUSEL`), `whatsappTemplate`, `isPublished`, `createdAt`, `updatedAt`.
- **`ServicePhoto`**: `id`, `serviceId`, `url`, `caption`, `altText`, `width`, `height`, `isCover`, `sortOrder`.
- **`BlogPost`**: `id`, `slug`, `title`, `excerpt`, `contentMarkdown`, `category`, `tags` (string[]), `authorId`, `readingMinutes`, `galleryLayout` (`AUTO_AI | EDITORIAL_SPLIT | MASONRY | FILMSTRIP`), `seoTitle`, `seoDescription`, `status` (`DRAFT | SCHEDULED | PUBLISHED`), `publishedAt`, `createdAt`, `updatedAt`.
- **`BlogPhoto`**: `id`, `blogId`, `url`, `caption`, `altText`, `isCover`, `sortOrder`.
- **`SocialLink`**: `id`, `platform` (`YOUTUBE | INSTAGRAM | FACEBOOK | TELEGRAM | LINKEDIN | X | WHATSAPP_CHANNEL`), `label`, `handle`, `url`, `followerCountText`, `isFeaturedInShowcase`, `sortOrder`, `isActive`.
- **`SocialShowcaseItem`**: `id`, `platform`, `title`, `embedOrPostUrl`, `thumbnailUrl`, `caption`, `publishedLabel`, `sortOrder`, `isActive`.
- **`MediaAsset`**: `id`, `fileName`, `r2Key`, `publicUrl`, `mimeType`, `bytes`, `width`, `height`, `folder`, `uploadedById`, `createdAt`.

#### C. Organizational Modules (Reviews, Team, FAQs, Careers, Inquiries, Legal)
- **`Inquiry`**: `id`, `studentName`, `phone`, `email`, `branchId`, `vertical` (`STUDY_SPACE | COACHING | HOSTEL | COMBO | GENERAL`), `serviceId` (nullable), `targetExam`, `preferredMode`, `message`, `sourcePage`, `whatsappSent` (bool), `status` (`NEW | CONTACTED | VISIT_BOOKED | CONVERTED | CLOSED`), `assignedToId`, `internalNotes`, `createdAt`, `updatedAt`.
- **`Testimonial`**: `id`, `studentName`, `examAndRank`, `quote`, `photoUrl`, `videoUrl`, `vertical`, `rating`, `isFeatured`, `isPublished`, `sortOrder`.
- **`FacultyMember`**: `id`, `name`, `designation`, `bio`, `subjects`, `experienceYears`, `avatarUrl`, `isHiringOpen`, `sortOrder`, `isPublished`.
- **`FaqItem`**: `id`, `question`, `answer`, `category` (`STUDY_ROOM | COACHING | HOSTEL | PAYMENTS | DRM_TECH`), `sortOrder`, `isPublished`.
- **`JobOpening`**: `id`, `title`, `department`, `location`, `employmentType`, `description`, `isActive`, `createdAt`.
- **`LegalPage`**: `id`, `slug` (`privacy-policy | terms | refund-policy | hostel-rules`), `title`, `contentMarkdown`, `updatedAt`.

#### D. Study Sanctuary, Coaching, Hostel & Media Operations
- **`StudyShift`**: `id`, `code` (`MORNING | EVENING | NIGHT | FULL_DAY_24X7`), `name`, `startTime`, `endTime`, `monthlyPrice`, `isActive`.
- **`StudySeat`**: `id`, `branchId`, `seatNumber`, `floor`, `row`, `col`, `tier`, `hasLocker`, `hasPowerSocket`, `status` (`ACTIVE | MAINTENANCE`).
- **`SeatBooking`**: `id`, `userId`, `seatId`, `shiftId`, `startDate`, `endDate`, `status` (`PENDING | ACTIVE | EXPIRED | CANCELLED`), `qrTokenSecret`, `monthlyAmount`. *(Unique constraint / overlap check on `seatId + shiftId + active date range` prevents double booking.)*
- **`HostelRoom` & `HostelBed`**: `HostelRoom` (`id`, `branchId`, `roomNumber`, `floor`, `roomType`, `hasAC`, `hasAttachedBath`, `monthlyRent`, `depositAmount`), `HostelBed` (`id`, `roomId`, `bedLabel`, `isOccupied`).
- **`BedBooking`**, **`MessLog`**, **`GatePass`**, **`MaintenanceTicket`**.
- **`CoachingBatch`**, **`Enrollment`**, **`LiveSession`** (stores encrypted `zoomMeetingId` & `zoomPasscode` server-side only), **`RecordedLecture`** (stores `streamVideoId` + `allowOfflineCache`).
- **`NoteResource`** (`id`, `title`, `exam`, `subject`, `type`, `r2Key`, `pagesCount`, `isFree`, `youtubeVideoId`, `downloadCount`) & **`ExamAlert`**.
- **`Invoice`**, **`PaymentTransaction`**, **`SupportTicket`**, **`AuditLog`**.

---

## 4. API & Security Contract Map

### 4.1 Public & Student Endpoints
- `GET /api/site/bootstrap` — Returns `SiteSettings`, active `SplashOffers`, `SocialLinks`, primary `Branch` Google Map, navigation badges.
- `GET /api/services`, `GET /api/services/[slug]` — Published services with multi-photo galleries & AI layout hints.
- `GET /api/blogs`, `GET /api/blogs/[slug]` — Paginated blogs with multi-photo galleries & SEO metadata.
- `POST /api/inquiries` — Validates payload (Zod), stores Inquiry in PostgreSQL, returns structured WhatsApp `wa.me` URL + fires optional WhatsApp Cloud webhook.
- `GET /api/study/seats?shift=...&branch=...` & `POST /api/study/book` — Transactional booking with Redis lock.
- `POST /api/coaching/zoom-signature` — Verifies enrollment & fee status; generates short-lived Zoom Web SDK signature without exposing meeting password.
- `GET /api/coaching/stream-token/[lectureId]` — Generates 120s signed Bunny/Cloudflare HLS token + watermark payload.
- `GET /api/resources/[id]/pdf` — Streams dynamically watermarked PDF bytes for Canvas `PDF.js`.

### 4.2 Admin CMS & Operations Endpoints (`/api/admin/*` — RBAC Protected)
- `PUT /api/admin/settings` — Update site identity, hero, Google Map embed, theme tokens.
- `POST /api/admin/ai-layout/suggest` — Invokes AI Design Director to propose layout adjustments, gallery grids, contrast-validated palettes, or SEO copy; returns preview diff.
- `CRUD /api/admin/services`, `POST /api/admin/services/[id]/photos` — Full CRUD + multi-photo ordering & deletion.
- `CRUD /api/admin/blogs`, `POST /api/admin/blogs/[id]/photos` — Full CRUD + multi-photo ordering & deletion.
- `CRUD /api/admin/offers` — Splash notices, top tickers, offer banners.
- `CRUD /api/admin/social` — Social links & showcase feed items.
- `CRUD /api/admin/branches` — Google Map URLs, coordinates, multi-branch settings.
- `POST /api/admin/media/presign` — Secure presigned R2 upload URLs.
- `GET/PATCH /api/admin/inquiries` — Lead pipeline management + WhatsApp follow-up trigger.
- `CRUD /api/admin/testimonials`, `/api/admin/faqs`, `/api/admin/faculty`, `/api/admin/jobs`, `/api/admin/legal`.
- `GET /api/admin/audit-logs` & `GET /api/admin/reports/export` — CSV financial & occupancy exports.
