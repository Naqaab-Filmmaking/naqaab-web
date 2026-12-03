# Naqaab Filmmaking — Website

[![CI](https://github.com/TharunAdithyan120506/naqaab-web/actions/workflows/ci.yml/badge.svg)](https://github.com/TharunAdithyan120506/naqaab-web/actions/workflows/ci.yml)

The website of **Naqaab Filmmaking**, the film club of MIT Manipal: our films (streamed from YouTube), events with online registration, recruitment, the club story, and — from R1.1 — **NQ Picks**, the members' film community.

| | |
| --- | --- |
| **Public launch (R1)** | Tue **15 Dec 2026** |
| **NQ Picks (R1.1)** | Feb 2027 |
| **Stack** | Next.js 16.4 (App Router, Cache Components) · React 19.3 · TypeScript · Tailwind CSS 4 · Sanity (Naqaab Studio) · Supabase (forms, later auth) · Vercel |
| **Current version** | v1.10 + Studio — see [`BUILDSHEET.md`](BUILDSHEET.md) for status and the full change log |

> **New to the project? Read in this order:** this README → [`CONTRIBUTING.md`](CONTRIBUTING.md) → [`BUILDSHEET.md`](BUILDSHEET.md) §1 (status) and §8 (launch checklist) → the [Notion Project Hub](https://app.notion.com/p/4230b0b9891f81619187c036fed021e0).

---

## Contents

1. [Links](#1-links)
2. [Status and what's next](#2-status-and-whats-next)
3. [Getting started](#3-getting-started)
4. [Scripts](#4-scripts)
5. [Environment variables](#5-environment-variables)
6. [Project structure](#6-project-structure)
7. [Architecture and rules you must know](#7-architecture-and-rules-you-must-know)
8. [Content and Naqaab Studio](#8-content-and-naqaab-studio)
9. [Design system](#9-design-system)
10. [Workflow: branches, commits, PRs, CI](#10-workflow-branches-commits-prs-ci)
11. [Deployment](#11-deployment)
12. [Quality checks before a release](#12-quality-checks-before-a-release)
13. [Troubleshooting](#13-troubleshooting)
14. [Repository owner setup (one time)](#14-repository-owner-setup-one-time)
15. [Ownership and contacts](#15-ownership-and-contacts)

---

## 1. Links

Ask the project lead for access to the Notion workspace, Figma file and Drive folder if a link doesn't open.

**Code**

| What | Link |
| --- | --- |
| Repository (private) | https://github.com/TharunAdithyan120506/naqaab-web |
| Issues | https://github.com/TharunAdithyan120506/naqaab-web/issues |
| Pull requests | https://github.com/TharunAdithyan120506/naqaab-web/pulls |
| CI runs | https://github.com/TharunAdithyan120506/naqaab-web/actions |

**Product and planning (Notion)**

| What | Link |
| --- | --- |
| Project Hub — start here | https://app.notion.com/p/4230b0b9891f81619187c036fed021e0 |
| Build Status — what's built and what's next | https://app.notion.com/p/4290b0b9891f81d79470ed54546d58e1 |
| PRD — Naqaab Website v1 | https://app.notion.com/p/4230b0b9891f8124a8fdec3cb9b143ff |
| PRD Changes v1.1 — Functionality | https://app.notion.com/p/4230b0b9891f8172b750e67cc6a73725 |
| PRD Changes v1.1 — Design | https://app.notion.com/p/4230b0b9891f81d0b7dee1999da6671b |
| NQ Picks — Community Spec | https://app.notion.com/p/4230b0b9891f816d9921e28e7e66a1b8 |
| Naqaab Studio — Implementation Plan | https://app.notion.com/p/4290b0b9891f81afaaacea8485866403 |
| Admin Plan — Updating the Site | https://app.notion.com/p/4230b0b9891f8150bf21c8a3dbe67afd |
| Sitemap & User Flows | https://app.notion.com/p/4230b0b9891f81e39197d56cdee19316 |
| Tech Architecture & Content Model | https://app.notion.com/p/4230b0b9891f81ba8bc0dd8d2a196837 |
| Brand, Assets & Design System | https://app.notion.com/p/4230b0b9891f819da91ced0e8b3abf89 |
| Handover Runbook | https://app.notion.com/p/4230b0b9891f819c8ab8f3feaa367eb1 |

**Tracking (Notion databases)**

| Database | Use it for | Link |
| --- | --- | --- |
| Decision Log | Every product/design/tech decision. Never delete; mark Superseded | https://app.notion.com/p/4230b0b9891f81818a7afb7a5b7807c6 |
| Changelog | One row per shipped change (mirrors `BUILDSHEET.md` §10) | https://app.notion.com/p/4230b0b9891f81c4ab2dd1fcbc35b2d7 |
| Backlog | Work items with release + PRD reference | https://app.notion.com/p/4230b0b9891f81f4b5d4e946f1a6eaae |
| Open Questions | Unknowns with a recommendation and a needed-by date | https://app.notion.com/p/4230b0b9891f8188a82dfd508a412ca5 |
| Meeting Notes | Meetings and interviews | https://app.notion.com/p/4230b0b9891f818784b7cebbb0863599 |
| Film Inventory | Every film, its links and assets | https://app.notion.com/p/4230b0b9891f813bbb3cd52ed80f30f3 |

**Design and brand**

| What | Link |
| --- | --- |
| Figma — Naqaab Website (tokens, components, screens) | https://www.figma.com/design/0s0G8WJt21PxNo51fl75bB |
| Brand folder (Google Drive) | https://drive.google.com/drive/folders/1tWFSaU3zeNOxlOkMAWrImyrKNWMYXNd- |
| Blueprint v1 (vision and roadmap; parts superseded, see Decision Log) | https://claude.ai/artifact/Fn5WuyqdexJ1SAuVH1nCPG |

**Technical references**

| Topic | Link |
| --- | --- |
| Next.js 16 docs (**the version-matched copy ships in `node_modules/next/dist/docs/`; prefer it**) | https://nextjs.org/docs |
| Cache Components / `'use cache'` / `cacheTag` / `revalidateTag` | `node_modules/next/dist/docs/01-app/03-api-reference/04-functions/` |
| Sanity docs · Studio · GROQ | https://www.sanity.io/docs · https://www.sanity.io/docs/groq |
| next-sanity (embedding the Studio, webhooks) | https://github.com/sanity-io/next-sanity |
| Supabase docs | https://supabase.com/docs |
| Vercel docs | https://vercel.com/docs |
| Motion (animation) | https://motion.dev/docs |
| Lenis (smooth scroll) | https://github.com/darkroomengineering/lenis |
| Tailwind CSS v4 | https://tailwindcss.com/docs |
| WCAG 2.2 contrast | https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum |

---

## 2. Status and what's next

The authoritative, always-current status is [`BUILDSHEET.md` §1](BUILDSHEET.md#1-status--1-dec-2026-v110) and the Notion **Build Status** page. In short:

**Built:** guest and member home, hero carousel, liquid side rail, haptic Naqaab ⇄ NQ Picks toggle with guest gate, Explore Movies (search-first), film pages with a YouTube player, Events box office with step-by-step registration and ticket codes, Join waitlist, demo member login, page transitions, AA contrast across all routes, **Naqaab Studio** wired in (needs a Sanity project to switch on).

**To build, in order** (owners and dates in the Build Status page):

1. **Supabase** — `waitlist` + `registrations` tables and keys. *Blocks launch.*
2. **`validateWaitlist` rules** — `src/lib/waitlist.ts` (marked `TODO(human)`).
3. **Real content** — YouTube IDs, Mannpasand poster, socials, full board, recruitment dates.
4. **Go live** — Vercel project, domain, env vars, privacy page.
5. **Switch on the Studio** — [§8.3](#83-switching-on-naqaab-studio-one-time-15-minutes).
6. **Confirmation emails** (Resend or Supabase SMTP).
7. **Admin console + Supabase Auth** for members (replaces the demo login).
8. **NQ Picks** (R1.1).

---

## 3. Getting started

**Prerequisites:** Node **24** (see `.nvmrc`; ≥ 20.9 works), npm 10+, Git. Windows, macOS and Linux all work.

```bash
git clone https://github.com/TharunAdithyan120506/naqaab-web.git
cd naqaab-web
nvm use                 # optional, picks Node 24 from .nvmrc
npm ci                  # exact versions from package-lock.json
cp .env.example .env.local
npm run dev             # http://localhost:3000
```

No keys are needed to start: without Sanity the site reads `src/content/*`, and without Supabase the forms save to `.data/*.json` (git-ignored).

**Demo member login (development only):** `member@naqaab.demo` / `naqaab-demo` or `president@naqaab.demo` / `naqaab-demo`. Production refuses these unless `ALLOW_DEMO_LOGIN=true` (never set that on the live site).

**Pages to try:** `/` (guest home), `/login` then `/` (member home), `/movies`, `/movies/mannpasand`, `/events`, `/events/recruitments` (register end to end), `/join`, `/picks`, `/studio`.

---

## 4. Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server with Turbopack at http://localhost:3000 |
| `npm run build` | Production build (what Vercel runs) |
| `npm start` | Serve the production build locally |
| `npm run lint` | ESLint (Next.js core-web-vitals + TypeScript rules) |
| `npm run typecheck` | Generate route types (`next typegen`) and run `tsc --noEmit` |
| `npm run check` | Lint + typecheck. **Run before every push**; CI runs the same plus `build` |
| `npm run sanity:seed` | Copy `src/content/*` into Sanity (needs `npx sanity login` first). See §8.3 |

---

## 5. Environment variables

Copy `.env.example` → `.env.local`. Never commit `.env.local` (it's git-ignored). On Vercel set them under *Project → Settings → Environment Variables* for **Production** and **Preview**.

| Variable | Required | Purpose |
| --- | --- | --- |
| `SITE_URL` | Production | Absolute URL for metadata and share images (e.g. `https://naqaab.in`) |
| `AUTH_SECRET` | Production | Signs member session cookies; 32+ random chars |
| `ALLOW_DEMO_LOGIN` | Never in production | Enables demo accounts on a staging deploy |
| `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | To go live | Waitlist + registrations storage. **Server only** — never prefix with `NEXT_PUBLIC_` |
| `NEXT_PUBLIC_SANITY_PROJECT_ID` | For the Studio | Turns on Sanity content + `/studio` |
| `NEXT_PUBLIC_SANITY_DATASET` | For the Studio | `production` |
| `NEXT_PUBLIC_SANITY_API_VERSION` | Optional | Pinned to `2026-11-01`; bump deliberately |
| `SANITY_REVALIDATE_SECRET` | For the Studio | Shared secret for the publish webhook (`/api/revalidate`) |

---

## 6. Project structure

```
naqaab-web/
├─ src/
│  ├─ app/
│  │  ├─ layout.tsx              Root: <html>, font, metadata only
│  │  ├─ (site)/                 The public site (route group: shares chrome, not in the URL)
│  │  │  ├─ layout.tsx           Smooth scroll, splash, top bar/rail/tab bar, footer
│  │  │  ├─ template.tsx         Page-to-page entrance (PageFlow)
│  │  │  ├─ page.tsx             Home (guest prerendered; member streams)
│  │  │  ├─ movies/              Explore + film pages
│  │  │  ├─ events/              Box office + event pages (registration)
│  │  │  └─ join/ login/ picks/
│  │  ├─ studio/[[...tool]]/     Naqaab Studio (Sanity), full-screen, no site chrome
│  │  ├─ api/
│  │  │  ├─ register/            POST event registration → ticket code
│  │  │  ├─ waitlist/            POST waitlist entry
│  │  │  └─ revalidate/          Sanity publish webhook → revalidateTag
│  │  ├─ actions.ts              Server actions: login / logout
│  │  ├─ not-found.tsx
│  │  └─ globals.css             Design tokens (@theme), section rhythm, tickets, micro-interactions
│  ├─ components/
│  │  ├─ shell/                  TopBar, ExperienceToggle, JoinGateDialog, SideRail, MobileTabBar, AnnouncementBar, Footer, Chrome
│  │  ├─ home/                   HomeView (loads data, orders sections), HeroCarousel, Productions, Collective, Events, …, Section
│  │  ├─ events/                 EventCard, FeaturedTicket (+TicketRow), EventsBrowser, RegisterPanel
│  │  ├─ films/                  PosterCard, FilmRow, ExploreClient, YouTubePlayer
│  │  ├─ forms/                  WaitlistForm, LoginForm
│  │  ├─ motion/                 Reveal/Stagger, SmoothScroll, Splash, PageFlow, CountUp
│  │  └─ ui/                     Logo
│  ├─ content/                   Types + helpers + local fallback data (one file per content type)
│  ├─ lib/
│  │  ├─ cms.ts                  ★ The content layer: every page reads content through here
│  │  ├─ auth.ts                 Signed session cookie, demo members, getMember()
│  │  ├─ registrations.ts        Validation + storage for event registrations
│  │  ├─ waitlist.ts             Validation + storage for the waitlist
│  │  ├─ sections.ts             Home section order per audience + rail items
│  │  └─ cn.ts                   className helper
│  └─ sanity/
│     ├─ env.ts                  Project/dataset/API version + isSanityConfigured
│     ├─ schemaTypes/            Studio schemas (mirror src/content types 1:1)
│     └─ StudioSetup.tsx         Shown at /studio until Sanity is configured
├─ scripts/
│  ├─ seed-sanity.ts             src/content → Sanity (npm run sanity:seed)
│  └─ audit-ui.js                Contrast/overflow audit, paste into DevTools
├─ public/media/                 posters/, photos/, brand/, video/
├─ sanity.config.ts              Studio config (desk structure, singletons)
├─ sanity.cli.ts                 Sanity CLI config
├─ .github/                      CI workflow, PR + issue templates, CODEOWNERS, Dependabot
├─ BUILDSHEET.md                 Status, launch checklist, known gaps, change log
└─ CONTRIBUTING.md               How we work
```

---

## 7. Architecture and rules you must know

### 7.1 Cache Components (Next.js 16)

`cacheComponents: true` is on. Each page prerenders a **static shell**; anything that needs the request streams in behind `<Suspense>`.

- **Never** call `cookies()`, `headers()`, `new Date()`, `Date.now()` or read `params`/`searchParams` outside a component that sits inside `<Suspense>`. The build fails loudly if you do ("blocking prerender").
- `getMember()` (in `lib/auth.ts`) reads the session cookie and calls `connection()`; only use it inside Suspense.
- Client components may read the clock **only in event handlers or effects**, never during render.
- Pattern used everywhere: `<Suspense fallback={<StaticVersion/>}><RequestTimeVersion/></Suspense>` — e.g. the guest home is the fallback and the member home streams in.
- Route segment configs such as `export const dynamic` are **not allowed** with Cache Components.

### 7.2 The content layer (`src/lib/cms.ts`)

- Pages and server components get content from `getFilms()`, `getEvents()`, `getSlides()`, `getAnnouncements()`, `getTeam()`, `getGallery()`, `getMemberNotices()`, `getSiteSettings()`.
- Each getter is `'use cache'` + `cacheLife("max")` + `cacheTag("<sanity type>")`.
- **Sanity configured →** GROQ queries whose projections return exactly the TypeScript types in `src/content/*`. **Not configured or Sanity down →** the local files. The site never renders blank.
- Helpers in `src/content/*` (`bestOfNaqaab`, `slidesFor`, `getEvent`, `isExpired`, `dateStrip`…) are **pure**: pass them the list from the getter.
- **Rule:** never import a data array (`films`, `events`, `slides`…) from `@/content/*` in a page or component. Import types and helpers only.
- Client components receive content as **props** from a server parent (see `HomeView`).

### 7.3 Sessions and members

Signed HMAC cookie `nq_session` (`AUTH_SECRET`). Demo members live in `lib/auth.ts` until Supabase Auth (Phase C). Members see a different home order (`lib/sections.ts`), the member strip, and can open NQ Picks; guests pushing the Picks toggle meet heavy resistance and the Join dialog.

### 7.4 Forms and storage

`/api/register` and `/api/waitlist` validate on the server (`lib/registrations.ts`, `lib/waitlist.ts`) and upsert into Supabase (`registrations` unique on `event,email`; `waitlist` unique on `email`). Without Supabase: `.data/*.json` in development, and a 503 in production (by design — no silent data loss). Both routes have a honeypot field (`website`).

Suggested Supabase tables:

```sql
create table waitlist (
  email text primary key, name text not null, phone text, college text, year text,
  crafts text[] default '{}', heard_from text, consent boolean not null, created_at timestamptz default now()
);
create table registrations (
  event text not null, email text not null, name text not null, phone text not null, college text not null,
  year text, team_name text, team_size int, answers jsonb default '{}', code text not null,
  created_at timestamptz default now(), primary key (event, email)
);
alter table waitlist enable row level security;
alter table registrations enable row level security;  -- server uses the service role; no public policies
```

> The current code sends camelCase keys (`teamName`, `teamSize`). Either map them to snake_case in `saveRegistration` or name the columns in camelCase — decide once and note it in the Decision Log.

### 7.5 Motion

`motion` for reveals, springs and gestures; `lenis` for smooth scroll (exposed as `window.__lenis`). Every animation must respect `prefers-reduced-motion` (`useReducedMotion()` in components; CSS utilities already do). Key pieces: `Splash` (gold/ink circle into Explore), `PageFlow` (route entrance; clears `transform`/`filter` at the end so `position: fixed` children keep working), `SideRail` (SVG goo filter), `ExperienceToggle` (pointer-driven drag with exponential resistance).

---

## 8. Content and Naqaab Studio

### 8.1 Who edits what

| Content | Today (no Sanity) | With the Studio |
| --- | --- | --- |
| Films, YouTube IDs, "Best of"/"Latest" rows | `src/content/films.ts` | Studio → Films |
| Events, registrations open/closed, expired | `src/content/events.ts` | Studio → Events |
| Hero slides (banners) | `src/content/slides.ts` | Studio → Hero slides |
| Announcement bar | `src/content/announcements.ts` | Studio → Announcements |
| Team, gallery, member notices | `people.ts`, `gallery.ts`, `member.ts` | Studio |
| Email, socials, Collective copy, stats | `site.ts` | Studio → Site settings |
| Club name/college/description (metadata) | `site.ts` → `site` | Stays in code |

### 8.2 Opening the Studio

Go to **`/studio`** (`http://localhost:3000/studio` locally, `https://<domain>/studio` live). Until a Sanity project ID is set, the page shows these setup steps instead of the Studio.

The desk opens on **Live now** (open events, live slides, announcements), then each content type, then **Site settings** (a single document).

### 8.3 Switching on Naqaab Studio (one time, ~15 minutes)

1. **Create the project:** https://www.sanity.io/manage → *Create project* "Naqaab", dataset `production` (public). Use the club's account so ownership survives handovers.
2. **Keys:** set `NEXT_PUBLIC_SANITY_PROJECT_ID`, `NEXT_PUBLIC_SANITY_DATASET=production` and a long random `SANITY_REVALIDATE_SECRET` in `.env.local` **and** on Vercel.
3. **CORS:** Sanity project → *API → CORS origins* → add `http://localhost:3000` and `https://<domain>` with **Allow credentials** on (plus your Vercel preview domain if editors use previews).
4. **Seed content:** `npx sanity login` (club account), then `npm run sanity:seed`. It uploads every film, event, slide, photo and setting from `src/content` with stable IDs. Re-running overwrites seeded documents, so don't re-run after editors start.
5. **Instant publish:** Sanity project → *API → Webhooks* → *Create*: URL `https://<domain>/api/revalidate`, dataset `production`, trigger *Create / Update / Delete*, **projection `{_type}`**, HTTP method POST, secret = `SANITY_REVALIDATE_SECRET`. Publishing then refreshes only the pages that use that type (stale-while-revalidate).
6. **Members and roles:** Sanity project → *Members* → invite editors. **Administrator**: President + tech lead. **Editor**: content/PR team (can publish). **Contributor** (or Viewer on the free plan): event coordinators — they draft, the board publishes.
7. **Check:** open `/studio`, edit an event's summary, Publish, reload `/events` on the live site — the change appears within seconds.

### 8.4 Common editing recipes

- **Open registrations:** Event → *Registration* → Open → set price ("Free" or "₹ 100"), optional closing date, capacity and extra questions → Publish. The first open event becomes the featured ticket on Home and `/events`.
- **End an event:** set *Status* to Past → Publish. Shows as Expired everywhere; the API refuses new registrations.
- **Make a film playable:** Film → *Watch* → YouTube ID (the part after `v=`) → Publish.
- **Hero:** reorder with *Order*, hide with *Live* off, use *Typographic key art* for films without a poster. The slide with ID `welcome` greets members by name.
- **Announcement:** message + audience (guests/members/all) + priority + optional dates. The highest-priority live one shows.

### 8.5 Changing the content model (developers)

A content type exists in **four places**; change them together in one PR:

1. TypeScript type + local data — `src/content/<type>.ts`
2. Studio schema — `src/sanity/schemaTypes/<type>.ts`
3. GROQ projection — `src/lib/cms.ts` (the query must return the TS shape exactly)
4. Seed mapping — `scripts/seed-sanity.ts`

Then add a Decision Log row if editors' fields change.

---

## 9. Design system

The design source of truth is Figma; the code mirror is `src/app/globals.css` and `BUILDSHEET.md` §6.

- **Fonts:** Mona Sans (variable, `wdth` axis). `.type-wide` = width 118 for display type.
- **Colours** (`@theme`): `ink-950…300` (dark scale), `paper` (cream), `gold`, `gold-deep`, `gold-soft`, `stage`, `ok`, `alert`; text-safe: `gold-ink`, `alert-ink` (on cream), `alert-soft` (on dark).
- **Contrast rules (WCAG AA, enforced per release):** no `gold`/`gold-deep`/`alert` **text** on `paper`; no `ink-500` text on dark surfaces; disabled states stay ≥ 3:1.
- **Layout lines:** logo mask and side rail centre at **x = 48px**; content starts at **x = 128px** (`.gutter`); rail bubble ends ≈ 88px. On phones the gutter is 20px and the rail becomes the bottom tab bar.
- **Section rhythm:** every Home section uses `<Section>` + `<SectionHeading>`; vertical padding `--section-y` (≈102px at 1440); first section after the hero gets half.
- **Shapes:** `.ticket-top/.ticket-bottom`, `.ticket-main/.ticket-stub`, `.ticket-strip` (notches via CSS masks).
- **Micro-interactions:** add `.press` to every primary button/chip, `.nudge` to forward arrows, `.sheen` to gold CTAs. Cards lift on hover; nothing moves under reduced motion.
- **Tap targets:** ≥ 24px (44px for primary actions on phones).
- **Copy:** factual only. Don't invent loglines, numbers or promises (e.g. don't say "we'll email you" until emails exist).

---

## 10. Workflow: branches, commits, PRs, CI

Full details in [`CONTRIBUTING.md`](CONTRIBUTING.md). The short version:

1. **Pick work** from the Notion Backlog (or a GitHub issue). One branch per task.
2. **Branch from `main`:** `feat/<short-name>`, `fix/<short-name>`, `chore/…`, `docs/…`, `content/…`.
3. **Commit** with [Conventional Commits](https://www.conventionalcommits.org): `feat(events): add capacity counter`, `fix(rail): keep bubble on Events over Picks`.
4. **Before pushing:** `npm run check` and `npm run build`.
5. **Open a PR** (template auto-fills): what/why, how to check, phone + desktop screenshots, checklist.
6. **CI** (`.github/workflows/ci.yml`) runs lint → typecheck → build. **Vercel** posts a preview URL on the PR.
7. **Review:** one approval from a code owner (`.github/CODEOWNERS`). Reviewers open the preview on a phone.
8. **Merge:** squash-merge into `main` → Vercel deploys production automatically.
9. **Log it:** a line in `BUILDSHEET.md` §10 (in the PR) and, for user-visible changes, a row in the Notion Changelog.

**`main` is not protected by GitHub yet.** Branch protection on a private repo needs GitHub Pro or Team. Until then these are team rules that GitHub does not enforce: no direct pushes, CI must be green, one approval, branch up to date. See §14.

---

## 11. Deployment

**Vercel** (recommended; zero config for Next.js):

1. Import the GitHub repo at https://vercel.com/new (framework auto-detected; root directory = repo root).
2. Add env vars (§5) for **Production** and **Preview**. Use a *different* `AUTH_SECRET` per environment.
3. Add the domain under *Settings → Domains*, then set `SITE_URL` to it.
4. Every PR gets a preview deployment; every merge to `main` deploys production. Roll back from *Deployments → … → Promote to Production* on an earlier build.

**Before the first production deploy:** Supabase tables + keys (forms return 503 without them), `AUTH_SECRET`, `SITE_URL`, and `ALLOW_DEMO_LOGIN` unset.

---

## 12. Quality checks before a release

1. `npm run check` and `npm run build` are clean.
2. **UI audit:** open each route, paste `scripts/audit-ui.js` into the DevTools console at 375 / 768 / 1024 / 1440px. Expect `lowContrast: []` and `overflowX: false`.
3. **Lighthouse (mobile)** on `/`, `/movies`, `/events`: target 90+ for Performance, Accessibility, Best Practices, SEO.
4. **Real-phone pass:** hero swipe, toggle drag (guest and member), splash into Explore, event registration end to end, reduced-motion setting on.
5. **Keyboard pass:** Tab through the top bar, toggle (Enter/Space/arrows), register sheet (Esc closes), focus ring visible everywhere.

---

## 13. Troubleshooting

| Symptom | Fix |
| --- | --- |
| Build error "used `new Date()` / `cookies()` … outside of `<Suspense>`" | Move the read into a component wrapped in `<Suspense>`, or into an event handler (client). See §7.1 |
| `tsc` errors about `.next/dev/types/...` after moving routes | Stale generated types: `rm -rf .next/dev/types .next/types && npm run typecheck` |
| Windows: `EXDEV: cross-device link not permitted` on `next dev` | Telemetry rename across drives. Run with `NEXT_TELEMETRY_DISABLED=1` |
| Windows: "Permission denied" moving a folder under `src/app` | The dev server is watching it; stop `next dev`, move, restart |
| New Tailwind class not applied | Restart the dev server (Turbopack occasionally misses new classes) |
| `/studio` shows "Almost ready" | `NEXT_PUBLIC_SANITY_PROJECT_ID` isn't set (or isn't a valid ID). See §8.3 |
| Studio loads but shows a CORS error | Add the origin with **credentials** in Sanity → API → CORS origins |
| Published in Studio but the site didn't change | Check the webhook (§8.3 step 5): URL, projection `{_type}`, matching secret. Sanity → Webhooks shows delivery attempts |
| Forms return "couldn't save" in production | Supabase env vars missing or tables missing (§7.4) |
| `npm audit` reports issues in `@vercel/frameworks`, `@oclif/core`, `js-yaml`, `smol-toml` | Build-time dependencies of the Sanity CLI, not shipped to browsers. Don't `audit fix --force` (breaks the Studio); Dependabot will bump them |

---

## 14. Repository owner setup (one time)

- [x] Create the GitHub repo (private), push `main`.
- [ ] Add the dev team. On a **personal** account there is one owner and collaborators get write access only. For real co-owners, create a free GitHub **organisation** for the club, transfer this repo to it (Settings → General → Transfer ownership), and make the leads organisation owners. Then add everyone's handles to `.github/CODEOWNERS`.
- [ ] Branch protection on `main` (**needs GitHub Pro/Team while the repo is private**): require PR, 1 approval, review from Code Owners, status check **Lint, typecheck, build**, up-to-date branches, no force-push.
- [x] Enable Dependabot alerts and security updates.
- [ ] Connect Vercel to the repo; add env vars; add collaborators to the Vercel team.
- [ ] Share the Notion hub, Figma file and Drive brand folder with the team.
- [ ] Transfer Sanity and Supabase project ownership to a club account (not a personal one).

---

## 15. Ownership and contacts

| Role | Who |
| --- | --- |
| Project lead / product owner | Tharun Adithyan (President, Naqaab Filmmaking) |
| Faculty Advisor | Mr. Devicharan R |
| Web lead | To be named — update here and in the Notion hub |
| Club email | naqaabfilms.mit@manipal.edu |

Product questions → Notion **Open Questions**. Bugs and features → GitHub issues (templates provided). Content changes → Naqaab Studio.
