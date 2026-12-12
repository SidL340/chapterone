# 01. Chapter One — Product Requirements & Comprehensive Feature Specification

**Project Name:** Chapter One Unified Digital Campus & CMS Platform  
**Repository:** `https://github.com/SidL340/chapterone`  
**Document Version:** 2.0 (Enterprise Production Blueprint)  
**Target Stack:** Next.js 14+ (App Router), TypeScript, Tailwind CSS, Prisma ORM, **MySQL / MariaDB (Hostinger Cloud Hosting)** with local SQLite dev mirror, Local/Cloudflare R2 Media Storage, Bunny/Cloudflare Stream, Zoom Web SDK, WhatsApp Cloud API / Deep-Link Routing, AI Layout Engine  
**Primary Region & Currency:** Nepal (`NPR / Rs.`, `+977`, eSewa / Khalti / Fonepay / ConnectIPS)  

---

## 1. Executive Summary & Vision

**Chapter One** is a multi-pillar educational and student-living enterprise operating across four interconnected business verticals:
1. **24/7 Self-Study Sanctuary (Reading Rooms):** Subscription-based study space with shift management, exact seat allotment, lockers, and biometric turnstile entry.
2. **Hybrid Tuition & Coaching Academy:** Live interactive Zoom classes inside the website, recorded masterclasses protected against piracy/external downloading/screenshots, offline in-app playback caching, and test series.
3. **Managed Boys Hostel Residences:** Room and bed enrollment, AC/non-AC tiers, mess/meal tracking, gate passes, parent curfew alerts, and rent automation.
4. **YouTube Media, Notes Vault & Exam Intelligence Hub:** Synced educational YouTube channel content paired with downloadable/protected handwritten PDF notes and real-time competitive exam timelines.

To run this entire organization without developer intervention on day-to-day updates, the platform requires **two unified portals** on top of a **bespoke, non-generic institutional web presence**:
- **Public Website & Student/User Portal:** High-trust editorial aesthetic featuring Home, Services, Blogs, Offers, Contact, Inquiry, Social Media Showcase, Google Map Branch Locator, Study Space, Coaching, Hostel, Resources, and a dedicated logged-in Student/Parent Dashboard (`/portal`).
- **Full-Control Admin CMS & Operations Hub (`/admin`):** Enables non-technical staff to **create, edit, delete, reorder, and upload multiple photos** for Services, Blogs, Offers/Splash Notices, Social Links, Google Maps coordinates/embeds, Team/Faculty, Testimonials, FAQs, and Campus Galleries—complete with an **AI Design Auto-Adjuster** that keeps layouts visually balanced automatically.

---

## 2. Current Workspace Audit (Baseline vs. Target Scope)

An audit of the current repository (`c:\Users\ACER\Desktop\CHAPTERONE`) shows an initial UI prototype commit (`030f55a`) containing:
- **Existing Dependencies (`package.json`):** `next ^14.2.15`, `react ^18.3.1`, `lucide-react`, `clsx`, `tailwind-merge`, `canvas-confetti`, `tailwindcss`.
- **Existing Routes (`src/app/`):**
  - `/` (`src/app/page.tsx`) — Static hero, 3 pillar cards, `SeatMatrix`, `YouTubeFeed`, `ExamTimeline`.
  - `/study-space` (`src/app/study-space/page.tsx`) — Interactive shift/seat UI backed by static `MOCK_STUDY_SEATS`.
  - `/coaching` (`src/app/coaching/page.tsx`) — Simulated DRM player (`DrmVideoPlayer.tsx`), batch cards, and simulated Zoom modal.
  - `/hostel` (`src/app/hostel/page.tsx`) — `HostelRoomMatrix.tsx` with bed filters, static mess menu, and simulated QR gate pass.
  - `/resources` (`src/app/resources/page.tsx`) — Simulated `PdfNotesViewer.tsx`, `YouTubeFeed`, and `ExamTimeline`.
  - `/admin` (`src/app/admin/page.tsx`) — Static overview cards, mock WhatsApp reminder toggle, desk preview, hostel table, and non-wired upload forms.
- **Existing Gaps to Close for Full Production:**
  1. **No Database or Persistence:** All data is currently hardcoded in `src/lib/mock-data.ts`.
  2. **No Real Authentication or RBAC:** `AuthModal.tsx` is a UI mockup; no session cookies, Google OAuth, Phone OTP verification, or role guards (`ADMIN`, `EDITOR`, `TEACHER`, `WARDEN`, `STUDENT`, `PARENT`).
  3. **Missing Core Public/CMS Pages:** No `/services`, `/blogs`, `/offers`, `/contact`, `/inquiry`, `/about`, `/careers`, `/portal`, or legal pages.
  4. **No Multi-Photo Upload & Media Manager:** Cannot upload, crop, compress, or attach multiple photos to Services, Blogs, Rooms, or Galleries.
  5. **No Splash Notice / Offers System:** No admin-controlled promotional modal, seasonal offer cards, or sticky notice ticker.
  6. **No Social Media Showcase Manager:** Social links in `Footer.tsx` are hardcoded instead of dynamic admin-managed social links + rich showcase embeds/cards.
  7. **No Admin-Editable Google Map:** No branch/location manager with live Google Maps embed & directions.
  8. **No Real WhatsApp Inquiry Integration:** Inquiry forms do not save leads or route formatted inquiry payloads to WhatsApp.
  9. **No AI Design Auto-Adjuster:** No automated layout/density/gallery/theme engine for dynamic CMS content.
  10. **Missing Organizational Systems:** No Lead CRM, Testimonials/Rankers, FAQs, Grievance/Support Tickets, Fee Invoices & Payment Gateway, Faculty/Careers, Audit Logs, or Analytics Export.

---

## 3. Complete Feature Specification (12 Integrated Modules)

### Module 1: Public Institutional Website (Editorial Grade)
Designed to avoid generic "AI/vibe-coded" templates (no cheap neon gradients or empty decorative blobs). Uses structured academic grids, real photography containers, crisp `1px` borders, tabular metrics, and authoritative typography.
- **Home (`/`):**
  - Dynamic **Splash Notice / Offer Modal** (shown once per session/campaign if enabled by Admin, with countdown & CTA).
  - **Sticky Announcement / Exam Notice Ticker** at top of viewport.
  - Hero Showcase with live campus occupancy KPIs (e.g., open desks today, available hostel beds, active batches).
  - Dynamic **Services Overview Grid** (pulled from CMS).
  - **Featured Coaching & Study Room Plans** + Scholarship/Trial CTA.
  - **Rankers Hall of Fame & Verified Student Testimonials**.
  - **Latest Blogs & Exam Strategy Articles** + **YouTube & Notes Highlights**.
  - **Social Media Showcase Strip** (Instagram reels/posts, YouTube highlights, Telegram/WhatsApp community cards).
  - **Interactive Campus Location (Google Map)** + **Quick WhatsApp Inquiry Widget**.
- **Services (`/services` & `/services/[slug]`):**
  - Full catalog of Chapter One offerings (Study Room Shifts, Coaching Batches, Boys Hostel Suites, Mock Test Series, Personal Mentorship, Locker Rentals).
  - **Multi-Photo Gallery per Service** (hero cover + interactive lightbox gallery with unlimited admin-uploaded photos).
  - Detailed pricing tiers, inclusions checklist, availability badge, FAQ accordion, and **"Inquire on WhatsApp / Book Now"** action.
- **Blogs & Insights (`/blogs` & `/blogs/[slug]`):**
  - Editorial magazine layout for study strategies, topper interviews, campus announcements, and exam analyses.
  - Categories, tags, search, estimated reading time, author bio, related posts, and **multi-photo inline & gallery support** (several photos per article arranged automatically by the AI Layout Engine).
  - SEO OpenGraph tags, canonical URLs, and Article JSON-LD structured data.
- **Offers & Notices (`/offers`):**
  - Dedicated hub for active scholarships, early-bird study room combos, hostel+coaching bundle discounts, referral rewards, and official campus notices.
  - Expiration countdown timers, promo codes, and direct claim/inquiry flows.
- **Contact & Campus Locator (`/contact`):**
  - Dynamic **Google Map Embed** controlled by Admin (supports single flagship or multi-branch switcher).
  - Campus visiting hours, direct call/email links, emergency warden contact, and **Instant WhatsApp Connect**.
- **Dedicated Inquiry Center (`/inquiry` + Floating Quick Inquiry Drawer):**
  - Structured inquiry form capturing: Student Name, Phone, Email, Interested Vertical (Study Room / Coaching / Boys Hostel / Combo), Preferred Shift or Room Type, Target Exam, and Message.
  - Saves inquiry into the **Admin Lead CRM Database** AND immediately offers/triggers a **pre-formatted WhatsApp message** to Chapter One's official admissions WhatsApp number (plus automated WhatsApp Business Cloud API confirmation if configured).

---

### Module 2: Full-Control Admin CMS & "Update Everything" Portal (`/admin`)
Every visible section of the website is editable from `/admin` with zero code deployment required:
1. **Site Identity & Global Config Manager:**
   - Update company tagline, hero headlines, logo/favicon, contact phone numbers, admissions email, office hours, footer text, and legal pages (Privacy Policy, Terms, Hostel Rules, Refund Policy).
2. **Services Manager (Full CRUD + Multi-Photo):**
   - Create, edit, duplicate, archive, or delete services.
   - Upload **multiple photos** per service, set primary cover photo, reorder gallery via drag-and-drop, add captions/alt-text.
   - Manage pricing tiers, feature bullets, availability badges, and linked WhatsApp inquiry template.
3. **Blogs Manager (Full CRUD + Multi-Photo):**
   - Rich article editor (headings, formatted lists, callouts, embedded video/YouTube links, downloadable attachment links).
   - Upload **several photos** per blog post (cover image + mid-article gallery / photo essays).
   - Draft / Scheduled / Published states, category management, SEO meta title & description.
4. **Splash Notice & Offers Manager:**
   - Create popup **Splash Notices** (image banner, headline, offer badge, countdown expiry, target pages, frequency rule: once per session / daily / always, CTA button linking to Service or WhatsApp).
   - Manage **Top Notice Bar** alerts and **Active Offer Cards**.
5. **Social Media Links & Showcase Manager:**
   - Add, edit, reorder, and toggle social platforms (YouTube, Instagram, Facebook, Telegram, X/Twitter, LinkedIn, WhatsApp Channel).
   - Manage the **Social Media Showcase Section** (embed URLs, custom preview cards, follower counts, featured Reels/Shorts/Posts).
6. **Google Map & Branch Manager:**
   - Admin can paste a Google Maps Embed URL / Place ID / Latitude & Longitude per branch, plus landmark directions, parking info, and metro/bus distance.
7. **Media Asset Library:**
   - Centralized gallery of all uploaded images and PDFs with automatic WebP/AVIF optimization, folder tagging, search, and usage tracking (prevents accidental deletion of active assets).

---

### Module 3: AI Design & Layout Auto-Adjustment Engine ("AI Layout Director")
Addresses the requirement: *"automatic adjust their design with AI"* while strictly preserving non-"vibe-coded" institutional quality.
1. **Automatic Multi-Photo Gallery Structuring:**
   - When an admin uploads 1, 2, 3, 5, or 10 photos to a Blog or Service, the AI Layout Engine automatically determines the optimal layout pattern:
     - 1 photo → Editorial Split Hero or Full-Bleed Header
     - 2–3 photos → Asymmetric Balanced Grid (2/3 + 1/3)
     - 4–6 photos → Structured Bento Grid with Lightbox
     - 7+ photos → Editorial Featured Frame + Horizontal Filmstrip Carousel
2. **Smart Section Cadence & Visual Balance:**
   - Evaluates text density, card count, and viewport rhythm; automatically adjusts column counts (`2-col`, `3-col`, `editorial list`) and alternating surface tones (`Oxford Dark` vs `Warm Ivory`) so sections never look cramped or monotonous.
3. **AI Brand-Safe Palette & Contrast Guardrails:**
   - Admin can pick seasonal/campaign moods (e.g., *Oxford Institutional*, *Academic Parchment Light*, *Exam Marathon High-Contrast*, *Festive Scholarship Accent*) or provide a natural-language prompt (e.g., *"Make the offers page warmer for Admissions Season with compact service cards"*).
   - Every AI-proposed token change passes an automated **WCAG AA Contrast Validator** and **Token Whitelist**—banning generic purple gradients or low-contrast typography.
4. **AI Content & SEO Co-Pilot:**
   - Inside Service and Blog editors: 1-click **"Polish Copy"**, **"Generate SEO Title & Meta"**, **"Auto-Tag & Summarize"**, and **"Generate Image Alt Text"**.
5. **Safe Preview & Version History:**
   - Admin previews AI layout adjustments side-by-side before publishing, with 1-click rollback to previous layout snapshots.

---

### Module 4: Self-Study Sanctuary (Subscription & Seat Engine)
- **Plans & Shifts:** Morning, Afternoon/Evening, Night, Full-Day 24x7, Weekly/Monthly/Quarterly/Annual subscriptions.
- **Interactive Multi-Floor Seat Matrix:** Real-time availability per shift; seat attributes (Window View, Attached Keypad Locker, Ergonomic Chair, Dual-Monitor Pod, Silent Zone vs Discussion Zone).
- **Atomic Seat Reservation & Lock:** Prevents two students from booking the same seat/shift simultaneously using transactional DB constraints + temporary checkout hold.
- **Waitlist & Auto-Expiry:** Automatic renewal reminders 3 days before expiry; waitlist notification if a coveted seat opens up.
- **QR Turnstile / Biometric Attendance Sync & Deep-Work Timer:** Student portal displays rotating QR entry pass valid strictly during their subscribed shift hours, plus daily/monthly study hour logs and leaderboards.

---

### Module 5: Hybrid Tuition, Live Zoom & Anti-Piracy Video Vault
- **Live Classes (Zoom Web SDK):** Students launch classes *inside* Chapter One's authenticated portal (`/coaching` or `/portal`). Meeting IDs and passcodes stay strictly on the server via Zoom Server-to-Server OAuth signatures.
- **Offline Facility Integration:** Physical classroom attendance tracking + seat-linked hybrid access.
- **Video Delivery & Anti-Download Protection:**
  - Encrypted HLS streaming (Bunny.net Stream DRM / Cloudflare Stream) with short-lived (120s) session-bound signed URLs—never raw MP4 links.
  - **Save to Watch Later (In-App Only):** Encrypted byte-chunk caching via browser `IndexedDB`/`CacheStorage` (with expiry) on Web/PWA, and encrypted local sandbox storage on Mobile App—files cannot be exported or played outside Chapter One.
- **Anti-Screenshot & Forensic Deterrence:**
  - Floating dynamic watermark displaying **Student Name, Phone, Email/ID, and Timestamp** continuously drifting across video & PDF canvases.
  - Browser guardrails: right-click disabled, text selection disabled, `PrintScreen`/`Ctrl+S`/`Ctrl+P`/`F12` interception, `@media print` hide rules, and automatic video blanking on `window.blur` / tab switch.
  - Native mobile wrapper blueprint (`FLAG_SECURE` on Android, `UIScreen.capturedDidChangeNotification` blur on iOS) for hardware-level screenshot blocking.

---

### Module 6: Boys Hostel Management System
- **Hostel & Building Master:** Support for multiple boys hostel buildings/wings, floors, room types (Single Deluxe, Double, Triple, Quad), AC/Non-AC, attached bath.
- **Bed Allocation & Tenant KYC:** Capture student ID proof (Aadhaar/Citizenship/Passport), guardian phone, medical notes, and refundable security deposit.
- **Mess & Meal Management:** Weekly menu publisher, daily meal QR verification, and advance meal-skip rebate requests.
- **Digital Gate Pass & Curfew Monitoring:** Students request outing/home passes; wardens approve via dashboard; optional automated WhatsApp/SMS check-in/out alert to parents.
- **Hostel Maintenance Helpdesk:** Tenants raise plumbing, electrical, Wi-Fi, or cleaning tickets with SLA tracking.

---

### Module 7: YouTube Channel, Notes Vault & Exam Alerts
- **YouTube Channel Automation:** Syncs latest videos and subject playlists automatically via YouTube Data API v3 / RSS. Each video links directly to downloadable lecture notes and practice quizzes.
- **Notes & PDF Storage (Cloudflare R2 + Dynamic Stamping):**
  - Free lead-capture notes (requires Google/Phone login) vs Paid Batch-only notes.
  - Server-side `pdf-lib` injects student name/phone watermark into pages; in-browser `PDF.js` canvas viewer blocks direct Save/Print.
- **Exam Alert Radar:** Timeline tracker (`Form Open → Admit Card → Exam Date → Result`), syllabus PDFs, and 1-click WhatsApp exam alerts (Lok Sewa Aayog, CEE Medical, IOE Engineering, NEB +2, CA/ACCA, IELTS/PTE).

---

### Module 8: Student & Parent Portal (`/portal`)
- **Authentication:** Google OAuth + Phone Number OTP (Firebase/Supabase/NextAuth + SMS/WhatsApp OTP).
- **Student Dashboard:**
  - Digital ID Card & QR Turnstile Pass (for Study Room & Hostel Gate).
  - Active Study Seat & Shift details + 1-click renewal.
  - Enrolled Coaching Batches, today's Zoom class join button, saved offline lectures, test scores, and doubt forum.
  - Hostel Room/Bed status, mess QR token, gate pass history, maintenance requests.
  - Fee Invoices, Payment History, and VAT/PAN compliant PDF receipts.
- **Billing, Subscriptions & Nepal Payments:** Supports **NPR (`Rs.`)** billing, eSewa, Khalti, Fonepay/QR, ConnectIPS, and manual cash/bank verification.
- **Parent View (Optional Guardian Link):** Read-only access to attendance, hostel curfew logs, exam scores, and fee status.

---

### Module 9: Inquiry & Lead CRM + WhatsApp Automation
- Every inquiry (from `/inquiry`, `/contact`, `/services`, `/offers`, floating widget) is stored in `Inquiries` with status (`NEW`, `CONTACTED`, `VISIT_SCHEDULED`, `CONVERTED`, `ARCHIVED`).
- **Dual WhatsApp Flow:**
  1. **Immediate Client Handoff:** Opens `https://wa.me/<adminNumber>?text=<structuredDetails>` with pre-filled name, phone, interested service/seat/hostel, and timestamp so the student gets instant chat access.
  2. **Backend Notification (Optional Cloud API):** Dispatches instant alert to the Admissions Counselor + auto-reply to student's WhatsApp.

---

### Module 10–12: Standard Enterprise Organizational Features
What serious educational & hospitality organizations include out of the box:
1. **Toppers / Rankers Hall of Fame & Verified Testimonials:** Admin-managed student success stories with rank badges, exam tags, photos, and video testimonials.
2. **Faculty & Leadership Directory + Careers Portal (`/about`, `/careers`):** Showcase teachers/mentors, campus story, mission, and open job applications (Teachers, Wardens, Front-Desk).
3. **Interactive FAQ & Help Center (`/faq`):** Categorized FAQs (Study Room rules, Hostel curfew/mess, Coaching refunds, Technical DRM help) editable by Admin.
4. **Scholarship & Admission Test Portal (`/admissions`):** Online registration for Chapter One Scholarship Entrance Tests to win discounts on Coaching + Study Desk combos.
5. **Grievance & Support Ticketing:** Formal ticket queue for students/parents with status tracking (`OPEN`, `IN_PROGRESS`, `RESOLVED`) and SLA timers.
6. **Newsletter & Broadcast Engine:** Email/WhatsApp broadcast lists segmented by target exam (UPSC, JEE, NEET, SSC) or service.
7. **Multi-Branch & Franchise Readiness:** All seats, hostels, maps, and schedules carry a `branchId` so expanding to Branch #2 or #3 requires zero schema redesign.
8. **Role-Based Access Control (RBAC) & Audit Logs:** Distinct permissions for `SUPER_ADMIN`, `CONTENT_EDITOR`, `FACULTY`, `HOSTEL_WARDEN`, `FINANCE`, `STUDENT`, `PARENT`. Every critical admin change (fee edit, seat override, blog delete) logs `actorId`, `timestamp`, and `diff`.
9. **Financial Reporting & Data Export:** Monthly revenue breakdown by vertical (Study vs Coaching vs Hostel), overdue aging reports, and CSV/JSON export.
10. **SEO, Performance & Legal Compliance:** Dynamic `sitemap.xml`, `robots.txt`, OpenGraph metadata, JSON-LD organization/course/article schemas, Cookie consent, Privacy Policy, Terms of Service, and Hostel Code of Conduct.
