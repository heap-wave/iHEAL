# iHEAL

iHEAL is a women's health, safety, rights and empowerment platform for Sierra Leone. It provides trusted, reviewable health information, a searchable support-service directory, private cycle and symptom tracking, referrals, provider messaging, and a secure admin portal for maintaining content and providers.

Repository description: **iHEAL — a responsive Sierra Leone women's health, safety, rights and empowerment platform with public mobile/web experiences and an admin portal.**

## Features

- Mobile-first public app with Care & Wellness, Rights & Legal, Feel Better, Choices & Planning, Safe Support and Find Support modules.
- Reviewed care topics including Menstrual Health, Reproductive Health, Family Planning, Uterine Health and Maternal Health.
- Cycle Tracker with period logs, fertility insights, pregnancy and perimenopause modes, and private symptom/mood tracking stored on device.
- Find Support directory with district/community search, live geolocation fallback, distance sorting, online presence, chat and referral requests.
- Optional account signup and security-question login for public and admin portals.
- Admin portal with dashboard, content management, provider management, referrals management, analytics and settings.
- Responsive web experience at `/web` and admin portal at `/admin`.

## Tech stack

- Next.js 15 App Router
- React 19
- TypeScript
- Tailwind CSS
- lucide-react
- Playwright for browser regression checks

## Getting started

```bash
npm install
npm run dev
```

Open `http://localhost:3200`.

Production build:

```bash
npm run build
npm start
```

Type checking:

```bash
npm run typecheck
```

## Responsive layout

The public app is device-responsive and fills the screen it is opened on — no fixed phone mockup, bezel, notch or fake status bar on larger displays:

| Display | Breakpoint | Layout |
| --- | --- | --- |
| Phone | `< 640px` | Full-screen mobile app with bottom navigation |
| Tablet | `640px – 1023px` | Full-width tablet layout (up to 960px) with wider touch targets and multi-column grids |
| Laptop / desktop | `≥ 1024px` | Wide layout (up to 1280px) with navigation along the top and a shortcut to `/web` |

The frame rules live in `src/app/globals.css` (`.stage`, `.phone-shell`, `.bottom-nav`) and are shared by every page through `src/components/PhoneShell.tsx`. When adding screens, prefer fluid containers and Tailwind responsive utilities (`sm:`, `md:`, `lg:`, `xl:`) over fixed pixel widths, and verify at phone (390px), tablet (820px) and laptop (1440px) widths. The admin portal (`/admin`) and the desktop site (`/web`) have their own responsive layouts.

## Cloudflare deployment

This branch adds an OpenNext Cloudflare deployment without changing the `main` version.

```bash
npm install
npm run build:cloudflare
npm run preview:cloudflare
npm run deploy:cloudflare
```

`wrangler.jsonc` contains the Workers configuration. The adapter output is generated in `.open-next/` and is ignored by Git. The original Next.js scripts (`dev`, `build`, `start`, `typecheck`) are unchanged.

## Main routes

| Route | Purpose |
| --- | --- |
| `/` | Entry screen |
| `/home` | Mobile app home |
| `/web` | Desktop web experience |
| `/login` | Public login and optional signup |
| `/care` | Care & Wellness topics |
| `/care/[topic]` | Care topic detail |
| `/article/[slug]` | Reviewed article |
| `/cycle` | Cycle and symptom tracker |
| `/find-support` | Service directory and map |
| `/referral/new` | Referral request form |
| `/admin/login` | Admin login |
| `/admin` | Admin dashboard |
| `/admin/content` | Content management |
| `/admin/providers` | Provider management |
| `/admin/referrals` | Referral management |
| `/admin/analytics` | Content, symptom/mood and usage analysis |
| `/admin/settings` | App settings |

## Demo accounts

| Portal | Username | Password | Security answer |
| --- | --- | --- | --- |
| Public | `fatmata` | `Fatmata@2026` | `mercy` |
| Admin | `admin` | `Admin@2026` | `kabala` |

The public and admin portals both require a security answer at every login. Accounts are optional; people can browse without signing in.

## Data and privacy notes

- Articles, providers and referrals are seeded from `src/lib/data.ts` so the app runs without external services.
- On a Node host, content and providers also persist to a local SQLite database at `data/iheal.db` (override with `IHEAL_DB_PATH`). The schema and seed rows are created automatically on the first server request.
- Admin saves write to browser `localStorage` and POST to `/api/admin/content` or `/api/admin/providers`. Shared writes require the admin session cookie set by `/api/auth/login`.
- Public server pages read merged SQLite/sample data through `src/lib/server-data.ts`, so published edits reach `/care`, `/article/[slug]`, `/web` and `/find-support`.
- Sensitive cycle, symptom and temperature data is stored only on the device that entered it and is not sent to administrators.
- When SQLite is unavailable (for example on Cloudflare Workers), public pages fall back to seeded samples and admin save endpoints return `503`; the admin UI keeps the change on that device and shows a local-only notice.
- Authentication in this build is a local demo implementation, not a production identity provider.

## Local SQLite persistence

- Delete `data/iheal.db` to force a clean reseed. The seed marker is stored in `settings.sample_seed_version`; without it, the first run replaces the `content` and `providers` tables with the sample rows.
- `src/lib/db.ts` loads `node:sqlite` dynamically through `process.getBuiltinModule`, so the Cloudflare bundle stays buildable. It uses WAL mode and a 5s busy timeout.
- Do not import `src/lib/db.ts` or `src/lib/server-data.ts` from client components. Client code reads `src/lib/data.ts` samples and browser storage only.

## Security setup

- Supabase migrations in `supabase/migrations/` create the tables, enable RLS on every public table, add owner/admin/provider policies, and deny public Storage access.
- Apply them with `supabase db push` or the Supabase SQL editor. `20261127000200_assert_security.sql` fails if any public table has RLS disabled or if a public bucket or anon/authenticated storage policy exists.
- Supabase Storage is disabled in `supabase/config.toml`. Disable it in the hosted project too, and do not create public buckets. Static assets under `public/` are read-only and are not user uploads.
- `.env`, `.env.*`, `.dev.vars` and `.dev.vars.*` are ignored. Copy `.env.example` or `.dev.vars.example` locally and never commit real keys.
- Admin routes are not linked from the public app, are excluded from search indexing, and require the admin role at `/admin/login`.
- The current UI uses browser storage plus the local SQLite bridge; the Supabase policy layer is ready for a future hosted backend migration.

## Admin content and providers

Administrators can add, view and edit content and providers from the admin portal:

- Content: `/admin/content`, `/admin/content/new`, `/admin/content/view?id=...`, `/admin/content/edit?id=...`
- Providers: `/admin/providers`, `/admin/providers/new`, `/admin/providers/view?id=...`, `/admin/providers/edit?id=...`

These screens persist changes in browser storage and dual-write to the shared SQLite store when it is available. Sickle Cell articles and provider listings include clinical-review fields; pending items remain visibly marked until a named reviewer and review date are recorded.

## Verification

The app has been verified with:

- `npm run typecheck`
- `npm run build`
- `npm run build:cloudflare`
- Playwright browser checks covering login, signup, admin portal, responsive layouts, content actions, provider actions, support directory, chat, referrals and the web experience.
