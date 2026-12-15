# KPWiki 🎮

[![Next.js](https://img.shields.io/badge/Next.js-16.2.6-black?style=flat&logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.2.6-blue?style=flat&logo=react)](https://react.dev/)
[![Payload CMS](https://img.shields.io/badge/Payload_CMS-3.86.0-black?style=flat&logo=payloadcms)](https://payloadcms.com/)
[![Database](https://img.shields.io/badge/Database-MongoDB-green?style=flat&logo=mongodb)](https://www.mongodb.com/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.1-38B2AC?style=flat&logo=tailwind-css)](https://tailwindcss.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-blue?style=flat&logo=typescript)](https://www.typescriptlang.org/)

> **KPWiki** is a modern, full-stack gaming encyclopedia, game database, and walkthrough hub built with **Next.js 16 (App Router)**, **Payload CMS 3**, **MongoDB**, and **IGDB API** integration. It pairs a sleek dark gaming UI with live IGDB metadata syncing, rich game detail pages, and an intuitive admin workflow.

---

## 🌟 Key Features

### 🕹️ IGDB-Powered Game Database & Wiki

- **Twitch + IGDB v4 Integration**: Authenticates via Twitch OAuth (`TWITCH_CLIENT_ID` & `TWITCH_CLIENT_SECRET`) with in-memory token caching and Next.js ISR caching (`src/utilities/igdb.ts`).
- **Admin IGDB Lookup & Auto-Sync**:
  - Search IGDB directly inside the Payload Admin game form (`/kp-panel-x7/collections/games`) via `IGDBLookupField` to auto-fill Title, Slug, IGDB ID, 1080p Wide Banner Cover, Card Thumbnail, Summary, Storyline, Franchise, Series/Collection, Release Date, Developer, Publisher, Platforms, Genres, IGDB Rating, Screenshots, and Similar Games.
  - Server-side `beforeChange` hook (`syncIGDBGame`) automatically populates missing IGDB fields when creating a game or checking **Fetch / Refresh from IGDB on Save**.
- **Rich Game Details Page (`/games/[slug]`)**:
  - Full-width unblurred **16:9 Wide Banner Cover** hero header (no vertical poster layout), Genre & Franchise badges, IGDB Rating, Release Date, Developer, and clickable Platform ribbon.
  - **Overview**, **Storyline**, optional **Gameplay & Notes**, interactive **Media & Screenshots** lightbox gallery, **Related / Same Series Games**, and **Similar Games You May Like**.
  - Sticky **Required Details** sidebar with a compact landscape thumbnail and complete metadata.
- **All Games Directory (`/games`)**:
  - **50 games per page** with ellipsis pagination (`1 2 3 4 ...`), Grid/List view toggle, and smooth scroll-to-top.
  - Default **Popular (Curated)** sort powered by `curatedScore` (`0–100`), plus **Top Rated**, **Newest Release**, **Classic First**, **Name A–Z**, and **Recently Added**.
  - Filter by **Categories** (`All Games`, `Popular Games`, `Upcoming Games`, `Top Rated Games`), **Platforms** (PC, PS5, PS4, Xbox Series X|S, Xbox One, Nintendo Switch, Android, iOS), **Genres**, **Release Year**, **Minimum Rating**, **Developer**, **Publisher**, and **Featured**.

### 🤖 AI Curation & Scheduled Cron Jobs

- **AI Game Scoring (`scripts/score-all-games.ts` & `src/lib/scoreAllGames.ts`)**: Combines metadata quality heuristics with Groq AI (`openai/gpt-oss-20b`, `openai/gpt-oss-120b`) to compute `curatedScore` (`0–100`) and `curatedByAi` flags across the catalog.
- **Game of the Week Curation (`scripts/ai-curate-games.ts` & `src/lib/curateGotw.ts`)**: Uses Gemini (`GEMINI_API_KEY`) / Groq to pick the weekly featured game (`featured: true`) with hallucination guards.
- **Vercel Cron Endpoints (`vercel.json`)**:
  - `GET /api/cron/gotw` (`0 4 * * 1`): Weekly Game of the Week selection.
  - `GET /api/cron/score-games` (`0 3 1,15 * *`): Bi-monthly incremental AI scoring.

### 📄 Complete Multi-Page Frontend

- **Home (`/`)**: Hero banner with Game of the Week spotlight, Browse by Platform, Popular Games, Top Rated Masterpieces, Featured Gaming Guides, and Feature highlights.
- **Platforms (`/platforms`)**: Dedicated platform hub with live game counts per ecosystem.
- **About (`/about`)**: Mission pillars (`#mission`), live database stats, Why KPWiki showcase, and Team section (`#team`).
- **FAQs (`/faqs`)**: Searchable accordion FAQ database across General, Games & Data, Account, Policies, and Technical categories.
- **Gaming Guides (`/guides`)**: Step-by-step walkthroughs, boss guides, beginner guides, builds, and pro tips with category filtering and an interactive full-guide reader modal.
- **Help Center (`/help-center`)** & **Contact Us (`/contact-us`)**: Support hub and inquiry form for game/guide requests, corrections, and DMCA/legal inquiries.
- **Legal & Directory**: **Privacy Policy** (`/privacy-policy`), **Terms of Service** (`/terms`), **DMCA Policy** (`/dmca-policy`) with sticky `ON THIS PAGE` navigation, plus a visual **Sitemap** (`/sitemap`) listing all site sections and indexed games A–Z.

### ⚡ Architecture, Media & Search

- **Header Global Search (`⌘K` / `Ctrl+K`)**: Keyboard-accessible search modal routing directly to `/games?q=...` plus mobile navigation drawer.
- **Media Storage**: Supports **Vercel Blob** (`@payloadcms/storage-vercel-blob`), **Cloudinary** (`next-cloudinary`), and **IGDB CDN** (`images.igdb.com`).
- **Email & Analytics**: Resend adapter (`@payloadcms/email-resend`), Vercel Analytics, and Speed Insights.
- **On-Demand Revalidation & SEO**: Automatic `revalidatePath` hooks on Games, Pages, Posts, Header, and Footer changes, plus dynamic `generateMetadata` and XML sitemaps (`/sitemap.xml`, `/pages-sitemap.xml`, `/games-sitemap.xml`).

---

## 🛠️ Tech Stack

| Category                | Technology                                                                                                                                                                                                                   |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Framework**     | [Next.js 16](https://nextjs.org/) (App Router, Turbopack)                                                                                                                                                                     |
| **CMS**           | [Payload CMS 3.86](https://payloadcms.com/)                                                                                                                                                                                   |
| **Database**      | [MongoDB](https://www.mongodb.com/) via `@payloadcms/db-mongodb`                                                                                                                                                            |
| **Game Data API** | [IGDB API v4](https://api-docs.igdb.com/) (via Twitch OAuth)                                                                                                                                                                  |
| **Frontend UI**   | [React 19](https://react.dev/), [Tailwind CSS 4](https://tailwindcss.com/), [Radix UI](https://www.radix-ui.com/)                                                                                                               |
| **Media & Icons** | [next-cloudinary](https://next.cloudinary.dev/), [Vercel Blob](https://vercel.com/storage/blob), [Sharp](https://sharp.pixelplumbing.com/), [React Icons](https://react-icons.github.io/react-icons/), custom *Pricedown* font |
| **Type Safety**   | [TypeScript 5.7](https://www.typescriptlang.org/)                                                                                                                                                                             |
| **Testing**       | [Vitest](https://vitest.dev/) (Integration), [Playwright](https://playwright.dev/) (E2E)                                                                                                                                       |

---

## 📁 Project Structure

```
kpwiki/
├── scripts/
│   ├── ai-curate-games.ts         # Gemini-powered Game of the Week selector
│   ├── score-all-games.ts         # Hybrid metadata + Groq AI catalog scorer
│   ├── import-igdb.ts             # Import top IGDB games into Payload DB
│   ├── import-all-igdb.ts         # Bulk IGDB catalog importer
│   ├── sync-existing-games.ts     # Sync existing DB games with latest IGDB fields
│   ├── sync-nav.ts                # Sync Header & Footer globals in MongoDB
│   ├── cleanup-empty-games.ts     # Remove empty/junk game documents
│   ├── ensure-indexes.ts          # Ensure MongoDB indexes
│   ├── check-games.ts             # Inspect games stored in MongoDB
│   ├── check-storage.ts           # Check MongoDB storage usage
│   └── reset-games.ts             # Reset games collection
├── src/
│   ├── app/
│   │   ├── (frontend)/            # Next.js App Router frontend routes
│   │   │   ├── (sitemaps)/        # XML sitemaps
│   │   │   ├── about/             # About KPWiki, Mission & Team
│   │   │   ├── contact-us/        # Contact & Game/Guide request form
│   │   │   ├── dmca-policy/       # DMCA Copyright Policy
│   │   │   ├── faqs/              # Searchable FAQ accordion
│   │   │   ├── games/             # All Games catalog & /games/[slug] details
│   │   │   ├── guides/            # Walkthroughs & Pro Guides
│   │   │   ├── help-center/       # Support & navigation hub
│   │   │   ├── platforms/         # Browse by gaming platform
│   │   │   ├── posts/             # Editorial posts & pagination
│   │   │   ├── privacy-policy/    # Privacy Policy
│   │   │   ├── search/            # SSR search page
│   │   │   ├── sitemap/           # Visual HTML sitemap + A–Z games index
│   │   │   ├── terms/             # Terms of Service
│   │   │   └── page.tsx           # Homepage
│   │   ├── (payload)/             # Payload CMS admin (/kp-panel-x7) & API (/api)
│   │   └── api/cron/              # Vercel Cron endpoints (/gotw, /score-games)
│   ├── collections/               # Games, Posts, Pages, Media, Categories, Users
│   ├── components/
│   │   ├── Games/                 # GamesPageClient, GameDetailMedia, IGDBLookupField
│   │   ├── HomePage/              # Homepage layout & sections
│   │   ├── Legal/                 # Reusable LegalDocumentLayout
│   │   └── ...                    # Link, Media, RichText, UI primitives
│   ├── Footer/                    # Global footer config, NewsletterForm & component
│   ├── Header/                    # Global header config, Nav & search modal
│   ├── lib/                       # Shared cron/AI helpers (curateGotw, scoreAllGames)
│   ├── utilities/
│   │   ├── igdb.ts                # Twitch OAuth + IGDB v4 query & mapping helpers
│   │   └── ...                    # URLs, metadata, revalidation helpers
│   ├── payload.config.ts          # Core Payload CMS configuration
│   └── payload-types.ts           # Auto-generated TypeScript types
├── vercel.json                    # Vercel Cron schedules
├── next.config.ts                 # Next.js & remote image host config (IGDB, Cloudinary)
├── package.json                   # Dependencies and scripts
└── tsconfig.json                  # TypeScript configuration
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js**: `v18.20.2+` or `v20.9.0+`
- **Package Manager**: `pnpm` (`v9`, `v10`, or `v11` recommended)
- **Database**: [MongoDB](https://www.mongodb.com/) (local or MongoDB Atlas)
- **IGDB / Twitch Credentials**: Client ID & Secret from the [Twitch Developer Console](https://dev.twitch.tv/console)

### 1. Clone & Install

```bash
git clone https://github.com/kp-code-dev/kpwiki.git
cd kpwiki
pnpm install 
```

### 2. Configure Environment Variables

Create a `.env` file in the `kpwiki` root:

```bash
cp .env.example .env
```

Set the required variables:

```env
# MongoDB Connection String
DATABASE_URL=mongodb+srv://your-mongodb-connection-string/kp-wiki

# Payload Secret (JWT encryption)
PAYLOAD_SECRET=your-random-payload-secret-key-here

# Public Server URL (No trailing slash)
NEXT_PUBLIC_SERVER_URL=http://localhost:3000

# Cron & Draft Preview Secrets
CRON_SECRET=your-cron-secret-key
PREVIEW_SECRET=your-preview-secret-key

# Twitch / IGDB API Credentials
TWITCH_CLIENT_ID=your-twitch-client-id
TWITCH_CLIENT_SECRET=your-twitch-client-secret

# Media Storage (Cloudinary & Vercel Blob)
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your-cloud-name
NEXT_PUBLIC_CLOUDINARY_API_KEY=your-cloudinary-key
NEXT_PUBLIC_CLOUDINARY_API_SECRET=your-cloudinary-secret
BLOB_READ_WRITE_TOKEN=your-vercel-blob-token

# Resend Email
RESEND_API_KEY=your-resend-api-key

# AI Curation & Scoring (Groq & Gemini)
GROQ_API_KEY=your-groq-api-key
GROQ_SCORE_MODELS=openai/gpt-oss-20b,openai/gpt-oss-120b
GROQ_GOTW_MODEL=openai/gpt-oss-120b
GEMINI_API_KEY=your-gemini-api-key
GEMINI_MODEL=gemini-2.5-flash
```

### 3. Run Development Server

```bash
pnpm dev
```

Open your browser:

- **Frontend Website**: [http://localhost:3000](http://localhost:3000)
- **Payload Admin Panel**: [http://localhost:3000/kp-panel-x7](http://localhost:3000/kp-panel-x7)

---

## 📜 Available Scripts

| Command                     | Description                                                               |
| --------------------------- | ------------------------------------------------------------------------- |
| `pnpm dev`                | Starts the Next.js development server                                     |
| `pnpm build`              | Builds the application for production and generates sitemaps              |
| `pnpm start`              | Serves the production build locally                                       |
| `pnpm import:igdb`        | Imports top games from IGDB (`pnpm run import:igdb 50`)                 |
| `pnpm sync:igdb`          | Syncs existing DB games with IGDB covers, banners, series & similar games |
| `pnpm check:games`        | Prints summary of games currently stored in MongoDB                       |
| `pnpm db:storage`         | Checks MongoDB database storage usage                                     |
| `npx tsx scripts/score-all-games.ts --ai-batches=20` | Scores catalog with metadata + Groq AI (`curatedScore`, `curatedByAi`) |
| `npx tsx scripts/ai-curate-games.ts --apply`         | Picks and applies the featured Game of the Week using Gemini           |
| `pnpm generate:types`     | Regenerates `src/payload-types.ts` from collection schemas              |
| `pnpm generate:importmap` | Regenerates Payload Admin component import map                            |
| `pnpm lint`               | Runs ESLint across all files                                              |
| `pnpm lint:fix`           | Runs ESLint and fixes formatting issues                                   |
| `pnpm test`               | Runs Vitest integration and Playwright E2E test suites                    |

---

## 🧩 Content Collections & Globals

### Collections

- **`Games`**: Tabbed admin form (`Overview & Story`, `Game Info & Series`, `Banner Cover & Media`, `Related & Similar Games`), live **Search IGDB** lookup widget, `syncFromIGDB` auto-fetch hook, `igdbId` deduplication, indexed `rating`, `curatedScore`, `curatedByAi`, `slug`, and `featured` (Game of the Week) status.
- **`Posts`**: Editorial articles, news, and guides with Lexical rich text, categories, and draft/publish workflows.
- **`Pages`**: Modular CMS pages with layout blocks.
- **`Media`**: Image/video uploads backed by Vercel Blob with automated crops.
- **`Categories`**: Nested taxonomies for organizing editorial posts.
- **`Users`**: Admin & author authentication.

### Globals

- **`Header`**: Top navigation links (`HOME`, `GAMES`, `ABOUT`, `FAQS`, `GUIDES`), active indicators, mobile drawer, and `⌘K` search modal.
- **`Footer`**: 4-column navigation (`EXPLORE`, `ABOUT`, `HELP`, `LEGAL`), brand info, social links, theme selector, and Stay Updated newsletter form.

---

## 🚢 Production Deployment

```bash
pnpm build
pnpm start
```

- **Vercel / Node Hosting**: Configure all `.env` variables (including `DATABASE_URL`, `PAYLOAD_SECRET`, `TWITCH_CLIENT_ID`, `TWITCH_CLIENT_SECRET`, and storage tokens) in your hosting provider's environment settings.

---

## 🤝 Community & Author

- **Author**: Kalpesh Mevada ([@kp_code_dev](https://www.instagram.com/kp_code_dev))
- **YouTube**: [@codeandlifewithkp](https://www.youtube.com/@codeandlifewithkp)
- **GitHub**: [@kp-code-dev](https://github.com/kp-code-dev)
- **LinkedIn**: [Kalpesh Mevada](https://www.linkedin.com/in/kalpeshmevada)

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).
