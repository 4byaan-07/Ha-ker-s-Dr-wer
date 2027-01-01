# Ha¢ker's Dr@wer

A curated, full-stack cybersecurity research library, interactive reader, bug bounty disclosure archive, and CVE lookup workspace featuring **6,481+ indexed books**, unlimited live open-access book discovery, **440 public vulnerability disclosures**, and a local-first study system.

**▶️ Live app: https://hackers-drawer.vercel.app**

Guest mode is the default — Google login (Supabase) is setup-ready, see
[SUPABASE-SETUP.md](SUPABASE-SETUP.md). License: © 2027 Abyaan Basit, All
Rights Reserved — see [LICENSE](LICENSE). Do not copy or republish.

Created by **[Abyaan Basit](https://zer0-day.ai.studio)** ([GitHub](https://github.com/4byaan-07) · [LinkedIn](https://linkedin.com/in/4byaan) · [CV / Bio Data](https://github.com/4byaan-07/My-bio-Data)).

---

## Screenshots

### 1. Hero & Compressed Smart Category Drawer
![Ha¢ker's Dr@wer Home Desktop](docs/screenshots/home-desktop.png)

### 2. Animated Characters & Domain Books (Rootkit Fox + Bug Bounty Drawer)
![Rootkit Fox & Bug Bounty Drawer](docs/screenshots/category-fox.png)

### 3. Full Catalog Browser & Unlimited Open-Access Discovery
![Browse Catalog](docs/screenshots/browse-catalog.png)

### 4. Book Details, Offline Caching & Matched Hands-On Labs
![Book Details & Labs Modal](docs/screenshots/book-modal-labs.png)

### 5. Dual-Page Book Reader with Themes, Notes & Markdown Export
![Interactive Sepia Reader & Study Drawer](docs/screenshots/reader-study.png)

### 6. CVE & MITRE ATT&CK Quick-Lookup Cross-Linked to Books
![Reports and CVE Lookup](docs/screenshots/cve-lookup.png)

### 7. Mobile-Responsive My Drawer (Streaks, Offline Cache & Skill Badges)
![My Drawer Mobile](docs/screenshots/drawer-mobile.png)

---

## Basic Explanation (What It Does)

**Ha¢ker's Dr@wer** organizes thousands of cybersecurity textbooks, NIST/OWASP standards, bug bounty write-ups, and study tools into a fast, distraction-free workspace that runs directly in your browser without requiring an account.

### Key User Features
- **Compressed Smart Category Drawer**: Switch cleanly between *All Readables*, *Bug Bounty*, and 11 security domains (*Web security*, *Cloud security*, *Cryptography*, *Forensics*, *Network security*, *Systems*, etc.) inside two focused shelves plus a compact **Domain Drawers** directory.
- **6 Interactive Animated Characters**: Switch or click animated SVG mascots in the hero section—**Zero-Day Hacker** (exploit bug), **Packet Cat** (leaping cyber fish), **Incognito Ghost** (cloaking fade), **Byte Bot** (cookie crunch & glowing antenna), **Rootkit Fox** (spinning golden skeleton key), and **Cipher Owl** (orbiting runes & rotating gaze).
- **6,481+ Books + Unlimited Live Discovery**: Browse pre-indexed editions with original publisher/Open Library cover photos, read full open-access NIST/OWASP PDFs in-browser, inspect Google Books previews, open Internet Archive full books, or click **Discover unlimited books** to pull live cybersecurity volumes from Open Library and Internet Archive.
- **Interactive Multi-Theme Reader**: Read in **Book pages** (desktop 2-page spread with keyboard arrow support), **Chapter view**, **Full PDF** (`pdfjs-dist`), **Full Open-Access Reader**, or **Google Books**. Switch instantly between four calibrated eye-comfort themes: **Obsidian**, **Sepia**, **E-Ink**, and **Contrast**.
- **Chapter Study Notes & Markdown Export**: Highlight quotes and record per-chapter exploitation/defense notes directly in the reader's **Notes & Labs** drawer, or download a formatted `.md` study sheet for Obsidian/Notion.
- **Hands-On Practice Labs**: Every book detail modal and reader drawer automatically pairs the book's topic with curated practical labs across **PortSwigger Web Security Academy**, **Hack The Box**, **TryHackMe**, **CryptoHack**, **CyberDefenders**, and **OverTheWire**.
- **Bug Bounty Reports & CVE / MITRE ATT&CK Lookup**: Filter **440 public vulnerability disclosures** by flaw type or platform, and toggle to **CVE & MITRE ATT&CK** to inspect CVSS scores, payload cues, and jump directly to related library books.
- **My Drawer (Streaks, Offline Cache, Badges & Local PDFs)**: Track consecutive reading days, unlock **8 Skill Badges**, cache books locally for offline access, build shareable reading lists (`#shared/...`), and open your own `.pdf`, `.md`, or `.txt` files privately inside the browser.

---

## Technical Explanation (Architecture & Implementation)

### Tech Stack
| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, TypeScript, Vite 8, Tailwind CSS v4, Lucide Icons |
| **Document Rendering** | `pdfjs-dist` (in-browser canvas PDF viewer) + custom dual-page book paginator |
| **Backend Server** | Node.js, Express 4 (`server.ts`), `tsx`, `dotenv` |
| **External APIs** | Open Library Search/Covers API, Internet Archive Advanced Search/Embed, Google Books API |
| **Persistence** | Browser `localStorage` (`hackers_drawer_shelf_v1` + per-book offline cache) & `sessionStorage` |
| **Testing** | Node native test runner (`node:test` via `tsx --test`) + Playwright Chromium E2E |

### Architecture Overview

1. **Hybrid Static + Progressive Catalog Hydration (`src/utils/catalogLoader.ts` & `src/App.tsx`)**
   - Initial render boots immediately from `BOOKS` (`src/data/books.ts`, 46 rich multi-chapter/PDF volumes) so First Contentful Paint is instant.
   - `loadFullCatalogBooks()` and `loadFullBugBountyReports()` asynchronously hydrate `public/data/catalog.json` (6,481+ records) and `public/data/reports.json` (440 bug bounty write-ups).
   - Live-discovered books (`ol-live-*` / `ia-live-*`) and offline-cached books (`loadOfflineCachedBooks()`) are safely merged during hydration and cached in `sessionStorage`/`localStorage` so direct `#read/:bookId` routes never race or fail with missing entries.

2. **Server-Side Cover Proxy & SSRF Protection (`server/openDiscovery.ts`)**
   - `BookCover.tsx` routes cover fetches through `/api/books/cover?ol=...&gc=...&isbn=...&ia=...`.
   - `buildCoverCandidateUrls()` validates every parameter with strict regex guards (`isSafeCoverToken`) before resolving upstream images in priority order: Open Library Cover ID → Google Books Cover ID → Internet Archive Item Thumbnail → Open Library ISBN.
   - `isUsableCoverBuffer()` filters out HTTP errors, HTML responses, and 1×1 placeholder images, falling back smoothly to deterministic geometric SVG covers (`CoverStyle`) when no photograph exists.

3. **Express API Endpoints (`server.ts`)**
   - `GET /api/health` — Returns server status and whether `GOOGLE_BOOKS_API_KEY` is configured.
   - `GET /api/books/cover` — Resolves and caches real publisher/open-library book cover images with `Cache-Control` headers.
   - `GET /api/books/discover` — Queries Open Library & Internet Archive with topic inference (`inferSecurityTopic`) and deduplication for unlimited live book discovery.
   - `GET /api/books/lookup` / `GET /api/books/search` / `GET /api/books/volume/:volumeId` — Server-side Google Books proxy (`server/googleBooks.ts`) using `redactSecrets()` so API keys or upstream secrets never leak to the client.
   - `GET /api/books/pdf/:id` — Streams allow-listed open-access NIST/OWASP PDFs inline with timeout protection (`AbortController`).

4. **Pure Study, Streak & Badge Logic (`src/utils/studyData.ts`, `src/utils/pagination.ts`)**
   - Book chapters are split into balanced 2-page desktop spreads (`paginateBook`, `getBookSpread`) with chapter-to-page index mapping.
   - Study notes (`upsertStudyNote`, `deleteStudyNote`, `exportStudyMarkdown`), consecutive daily streaks (`calculateReadingStreak`), and badge evaluation (`evaluateSkillBadges`) are decoupled as pure functions and unit-tested independently from React UI state.

5. **Compositor-Safe Character Animations (`src/index.css` & `src/components/Hero.tsx`)**
   - Custom inline SVG scenes animate via GPU-composited `transform` and `opacity` keyframes with pause-on-hover and `@media (prefers-reduced-motion: reduce)` fallbacks.

### Project Directory Structure

```text
.
├── docs/screenshots/          # Verified desktop & mobile UI screenshots for documentation
├── public/data/               # Pre-indexed 6,481+ book catalog & 440 bug bounty reports
├── server/
│   ├── googleBooks.ts         # Google Books proxy & key redaction helpers
│   ├── googleBooks.test.ts    # Secret redaction & query builder tests
│   ├── openDiscovery.ts       # Multi-source cover resolver & live Open Library/IA discovery
│   └── openDiscovery.test.ts  # Cover URL priority, SSRF guard & PNG validation tests
├── server.ts                  # Express backend & Vite/production static middleware
├── src/
│   ├── components/            # Modular views (Hero, BookCarousel, BookCover, BookModal, BrowseView, ReaderView, ReportsView, PathsView, ShelfView, PdfBookViewer)
│   ├── data/                  # Core books, extended chapters, learning paths, labs & CVEs, creator profile
│   ├── types/library.ts       # Shared TypeScript interfaces for books, notes, CVEs, labs & shelf state
│   ├── utils/                 # Catalog filtering, async loaders, pagination, storage, studyData & unit tests
│   ├── App.tsx                # Root state, hash routing (#browse, #reports, #paths, #shelf, #read/:id, #shared/...), Category Drawer
│   └── index.css              # Tailwind CSS v4 + SVG character keyframes & reduced-motion rules
├── index.html                 # Entry HTML & OpenGraph metadata
├── package.json               # Scripts & dependencies
└── vite.config.ts             # Vite + React + Tailwind configuration
```

---

## Local Setup & Commands

### Prerequisites
- Node.js 20+ (22 recommended)
- npm

### Installation & Development
```bash
# 1. Install dependencies
npm install

# 2. Optional: configure environment variables (see .env.example)
cp .env.example .env

# 3. Start full-stack dev server (Express + Vite on http://localhost:3000)
npm run dev
```

### Verification & Production Build
```bash
# Typecheck
npm run lint

# Run unit tests (21 tests across catalog, study features, Google Books & open discovery)
npx tsx --test src/utils/catalog.test.ts src/utils/studyData.test.ts server/googleBooks.test.ts server/openDiscovery.test.ts

# Build frontend bundle and start production Express server
npm run build
npm start
```

### Environment Variables (`.env.example`)
- `PORT` — HTTP port (defaults to `3000`).
- `GOOGLE_BOOKS_API_KEY` — Optional server-side Google Books API key for higher metadata lookup quotas (unauthenticated fallback works automatically).
- `APP_URL` — Public deployment URL.

---

## Installable App (PWA) — Web and App Stay Interconnected

Ha¢ker's Dr@wer is one codebase that runs as both the website and an
installable app (Progressive Web App). There is no separate app build to
maintain:

- **Install:** open https://hackers-drawer.vercel.app in Chrome on Android,
  then tap **Install app** in Account & Settings, or use the browser menu
  (⋮ → "Install app" / "Add to Home screen"). On iPhone Safari: Share →
  "Add to Home Screen".
- **Automatic updates:** the installed app loads from the same origin as
  the website. Every website deploy updates the app through the service
  worker — when a new version is ready, the app shows "New version
  available" with a **Tap to update** button. No reinstall, no app store.
- **Shared data:** guest and Google-account data live in the same origin
  storage, so My Drawer books, streaks, badges, notes and profile picture
  are identical on web and in the installed app. When Supabase is
  configured (see `SUPABASE-SETUP.md`), the same account also syncs across
  devices.
- **Offline:** the app shell and book catalog are cached, so the library
  opens offline; books saved for offline reading stay available. API
  features (covers, discovery, PDF streaming) need a connection.
- **Muse assistant:** the floating Muse button opens a built-in helper
  (Book of the Day, streak/badge status, category recommendations, simple
  CVE explanations). It runs locally from catalog data — no API key, works
  offline, and is clearly labeled as a built-in helper, not a live AI chat.

Note: a Play Store APK would need a fresh build and store review for every
release. The PWA route was chosen so web changes reach the app instantly
and everything stays interconnected.
