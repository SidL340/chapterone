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

## 🛠️ Tech Stack

* **Framework:** Next.js 14+ (App Router, Server & Client Components)
* **Language:** TypeScript 5.6
* **Styling:** Tailwind CSS with custom editorial institutional palette (Deep Oxford Blue `#0B192C`, Academic Slate, Muted Brass Gold `#B8863B`, Warm Parchment)
* **Icons:** Lucide React
* **Confetti & Interactive Feedback:** `canvas-confetti`
* **Fonts:** Newsreader (Serif), Plus Jakarta Sans (Sans-serif), Geist Mono (Monospace)

---

## 🚀 Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Run Local Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### 3. Build for Production
```bash
npm run build
npm start
```

---

## 🗺️ Key Application Routes

| Path | Feature Description |
| :--- | :--- |
| `/` | Flagship Homepage with 3-pillar overview, live seat counter, YouTube feed, and exam radar. |
| `/study-space` | Interactive floor map with shift-based desk selection, locker add-on, and instant booking drawer. |
| `/coaching` | Zoom Web SDK live container, custom DRM player with bouncing student watermark, and lecture archive. |
| `/hostel` | Boys hostel bed matrix across 3 floors, AC/Non-AC filters, weekly mess menu, and digital gate pass generator. |
| `/resources` | Stamped handwritten PDF notes viewer (canvas-rendered, anti-print), YouTube channel feed, and exam tracker. |
| `/admin` | Super Admin dashboard with occupancy analytics, desk override controls, hostel roster, and automated WhatsApp billing. |

---

© 2026 Chapter One Educational Systems. All rights reserved.
