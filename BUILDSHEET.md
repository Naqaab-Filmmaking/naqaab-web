# Naqaab Website — Buildsheet

The working record of what is built, how it is structured, what changed and what is left.
**Update this file with every change** (newest entry at the top of the Change log). Product
decisions live in the Notion hub (Naqaab Website — Project Hub); this file is the code-side mirror.

- Notion hub: https://app.notion.com/p/4230b0b9891f81619187c036fed021e0
- PRD Changes v1.1 (functionality / design): in the hub
- Figma: https://www.figma.com/design/0s0G8WJt21PxNo51fl75bB
- Launch target: **Tue 15 Dec 2026**

---

## 1. Status — 1 Dec 2026 (v1.10)

Launch target **Tue 15 Dec 2026** (14 days). Legend: ✅ built and verified · 🟡 built, needs real data or a service · ⬜ not built.

### What is present

| Area | State | Notes |
| --- | --- | --- |
| Guest home (hero → films → collective → events → Picks teaser → gallery → team → join) | ✅ | Section rhythm v1.7, page flow v1.8 |
| Member home (hero + member strip → films → collective → events → gallery → team) | 🟡 | Real member login built; needs Supabase on the live site |
| Hero carousel (5 slides incl. Mannpasand key art, sting video, swipe, keys, autoplay) | ✅ | Arrows bottom-right; 24px dot hit areas |
| Side rail (gold disc in a curved bite; it follows the scroll, aligned to the logo axis x=48) | ✅ | Desktop/tablet ≥ 768px |
| Top bar: haptic Naqaab ⇄ NQ Picks toggle with guest gate + join dialog, Explore grid, watchlist, profile menu | ✅ | Watchlist is a placeholder |
| Announcement bar (audience, dates, priority, dismiss) | ✅ | |
| Phone tab bar | ✅ | |
| Explore Movies (search-first, chips, Netflix rows, `?q=`, splash transition in) | ✅ | |
| Film pages with YouTube player (click-to-load, privacy mode) | 🟡 | **No YouTube IDs yet**, so films show "Premiering soon" |
| Events: box office (featured boarding-pass ticket + ticket strips), `/events` filters, ticket cards, expired stamps | ✅ | v1.10 |
| Event page: booking card, step-by-step registration, Admit One ticket code, expired state | 🟡 | Stores to `.data/` in dev; **needs Supabase** to work live |
| Join Naqaab waitlist (form + API) | 🟡 | **Validation rules pending (TODO(human))**; needs Supabase live |
| Member login / logout | 🟡 | Demo accounts only; refused in production |
| NQ Picks | ⬜ R2 | Guest teaser + member "coming soon" page exist |
| Naqaab Studio (Sanity) at `/studio` | 🟡 | **Built (v1.11)**: schemas, desk, content layer, publish webhook, seed script. Switch on with a Sanity project (README Part 5) |
| Admin console (Supabase) | ⬜ | Plan in section 7 |
| Accessibility + responsive audit | ✅ | v1.12: measurable text meets WCAG AA on 10 pages; no sideways scroll at 375 / 768 / 1024 / 1440. Text over photos is not measured |
| Production build, types, lint | ✅ | `npm run build`, `tsc`, `eslint` clean |

### What still needs to be built (in order)

1. **Supabase** (blocks going live): project, tables `waitlist` (unique `email`) and `registrations` (unique `event,email`), env vars on Vercel. Without it the live forms return an error by design.
2. **`validateWaitlist` rules** (TODO(human) in `src/lib/waitlist.ts`).
3. **Real content**: YouTube IDs for every film, Mannpasand poster, Instagram/YouTube URLs, full 2026–27 board, recruitment dates.
4. **Deploy**: Vercel project, domain, `SITE_URL`, `AUTH_SECRET`; privacy notice page.
5. **Switch on Naqaab Studio**: create the Sanity project, keys, CORS, `npm run sanity:seed`, webhook (README Part 5, ~15 min). Steps B7–B8 (roles, editor guide) remain.
6. **Confirmation emails** for registrations/waitlist (Resend or Supabase SMTP). Until then the ticket screen tells people to screenshot their code.
7. **Admin console** (Phase C).
8. **NQ Picks** (R2).

## 2. Run it

```bash
cd naqaab-web
npm install
npm run dev          # http://localhost:3000
npm run build        # production build check
npx tsc --noEmit     # types
npx eslint src       # lint
```

Demo login (development only): `member@naqaab.demo` / `naqaab-demo`, or `president@naqaab.demo` / `naqaab-demo`.
Demo login is refused in production unless `ALLOW_DEMO_LOGIN=true`.

Environment variables (`.env.local`, never committed):

| Variable | Needed for |
| --- | --- |
| `AUTH_SECRET` | Signing session cookies (32+ chars). Required in production. |
| `SITE_URL` | Absolute URLs for share images, e.g. `https://naqaab.in` |
| `SUPABASE_URL`, `SUPABASE_SECRET_KEY` | Waitlist + registrations storage. Without them, dev writes to `.data/*.json` and production refuses. |
| `ALLOW_DEMO_LOGIN` | Only for a staging demo. Never on the live site. |
| `NEXT_PUBLIC_SANITY_PROJECT_ID`, `NEXT_PUBLIC_SANITY_DATASET`, `SANITY_API_READ_TOKEN`, `SANITY_REVALIDATE_SECRET` | Phase B Studio (section 7). Not used yet. |

## 3. Architecture

- **Next.js 16.4 (App Router, Turbopack), React 19.3, TypeScript, Tailwind CSS 4.**
- **Cache Components is on.** Pages prerender a static shell; anything that reads the session cookie or the clock sits inside `<Suspense>` and streams at request time.
  - Layout: `<SplashProvider>` → `<Suspense fallback={<GuestChrome/>}><SessionChrome/></Suspense>` → page → Footer. `app/template.tsx` wraps each page in `PageFlow`.
  - Home: `<Suspense fallback={<HomeView role="guest"/>}><HomeForSession/></Suspense>`
  - Rule: never call `cookies()`, `new Date()` or `Date.now()` outside a Suspense'd component (`getMember()` calls `connection()`); client code reads the clock only in event handlers.
- **Motion:** `motion` for reveals, springs and gestures; `lenis` smooth scroll (lerp 0.075); all motion respects `prefers-reduced-motion`.
- **Icons:** `lucide-react`. **Font:** Mona Sans variable with the `wdth` axis (`.type-wide` = 118).

```
src/
  app/        layout, template (page flow), page, actions.ts, api/{waitlist,register}, events, join, login, movies, picks, not-found
  components/
    shell/    AnnouncementBar, TopBar, ExperienceToggle (haptic switch), JoinGateDialog, SideRail, MobileTabBar, Footer, Chrome
    home/     HeroCarousel, MemberStrip, Productions, Collective, Events (box office), PicksTeaser, Gallery, Team, JoinCTA, Section (+SectionHeading, ScrollZoom), HomeView
    events/   EventCard (ticket + DateBlock + Barcode), FeaturedTicket (+TicketRow), EventsBrowser (filters), RegisterPanel (booking card + stepper + ticket)
    films/    PosterCard (+TypePoster), FilmRow, ExploreClient (search-first Explore), YouTubePlayer
    forms/    WaitlistForm, LoginForm
    motion/   Reveal / Stagger, SmoothScroll, Splash (SplashProvider + SplashLink), PageFlow, CountUp
    ui/       Logo
  content/    films, events, slides, announcements, member, people, gallery, site   <- all content until the Studio
  lib/        auth (sessions), waitlist, registrations, sections (home order + rail), cn
public/media/ posters/, photos/, brand/, video/
```

## 4. Routes

| Route | What | Rendering |
| --- | --- | --- |
| `/` | Guest or member home | Partial prerender; member flow streams |
| `/movies` | Explore Movies (search-first) | Partial prerender |
| `/movies/[slug]` | Film page with player | Static params for every film |
| `/events` | Box office: featured tickets + filterable ticket grid | Partial prerender |
| `/events/[slug]` | Event page, booking card, register stepper | Static params for every event |
| `/join` | Waitlist form | Partial prerender |
| `/login` | Member login | Partial prerender |
| `/picks` | Guests: teaser · Members: coming soon | Partial prerender; member view streams |
| `/api/waitlist` | POST waitlist entry | Dynamic |
| `/api/register` | POST event registration, returns a ticket code | Dynamic |
| `/studio/[[...tool]]` | Naqaab Studio (setup guide until Sanity is configured) | Full-screen, outside the site chrome |
| `/api/revalidate` | Sanity webhook → `revalidateTag(type, "max")` | Dynamic |

## 5. Home flows (PRD Changes v1.1, F1)

Defined once in `src/lib/sections.ts`; the rail reads the same list.

- Guest: hero → productions → collective → events → picks (teaser) → gallery → team → join CTA
- Member: hero (+ member strip) → productions → collective → events → gallery → team

## 6. Design system in code

- **Tokens** (`globals.css` `@theme`): `ink-950…300`, `paper`, `paper-200`, `gold`, `gold-deep`, `gold-soft`, `stage`, `ok`, `alert`; text-safe variants `gold-ink` (gold text on paper), `alert-ink` (red on paper), `alert-soft` (red on dark). Rule: never put `gold` / `gold-deep` / `alert` **text** on paper; never put `ink-500` text on dark.
- **Layout lines:** left axis x = 48px (logo mask + rail centre), content line x = 128px (`.gutter`), rail disc ends at 83px.
- **Section rhythm:** `.section` (`--section-y` ≈ 102px at 1440), `[data-hero] + .section` half top padding, `SectionHeading` (eyebrow + headline + grey sub), `--head-gap`.
- **Utilities:** `.display`, `.headline`, `.type-wide`, `.eyebrow`, `.grain`, `.marquee`, `.no-scrollbar`.
- **Tickets:** `.ticket-top` / `.ticket-bottom` (vertical), `.ticket-main` / `.ticket-stub` (horizontal from md up), `.ticket-strip`. Notches are CSS masks.
- **Micro-interactions:** `.press` (every primary button and chip: squash to 0.965 on press), `.nudge` (arrows slide 4px on hover/focus), `.sheen` (one light sweep on gold CTAs and featured tickets), cards lift and tilt, ticket stubs "tear" on hover, rail disc follows the scroll, toggle springs, page flow (rise from blur), splash into Explore. All off under reduced motion.
- **Accessibility:** 2px gold focus ring; tap targets ≥ 24px; AA contrast audited per release (method in the v1.10 change-log entry).

## 7. Admin — how the site gets updated

Full plan in Notion: **Admin Plan — Updating the Site** and **Naqaab Studio — Implementation Plan**.

### Phase A — content as code (now, until the Studio ships)

Edit the file in `src/content/`, push to GitHub, Vercel redeploys in about a minute.

- New film → `films.ts` (slug, title, year, origin, poster path, credits); poster in `public/media/posters/`. Playable → `youtubeId`. Featured rows → `bestOf` / `latest` order.
- Hero slide → `slides.ts` (eyebrow, title, meta, status, synopsis, `art` / `poster` / `keyArt`, CTA, audience). Keep 3–5 live.
- Announcement → `announcements.ts` (message, link, audience, priority, start/end).
- Member notice → `member.ts`.
- Event → `events.ts`: `poster` (portrait) + `image` (landscape); open with `registration: { status: "open", kind, price, closesAt?, capacity?, extraFields? }`; `notify` before dates; when it's over set `status: "past"` + `registration: { status: "closed" }` and it shows as Expired everywhere. The first open event becomes the featured ticket on Home and /events.
- Team → `people.ts` · Gallery → `gallery.ts` · Stats/socials → `site.ts` (`verified: true` only after a board check).

### Phase B — Naqaab Studio (Sanity, embedded at `/studio`)

**Goal:** the board edits films, events, slides and announcements in a web form and the site updates in seconds, with no code and no redeploy.

| Step | Work | Est. |
| --- | --- | --- |
| B1 | Create the Sanity project (free plan) + `production` dataset; add env vars; add `cdn.sanity.io` to `images.remotePatterns` | 0.5 d |
| B2 | Install `sanity` + `next-sanity`; move site pages into a `(site)` route group so the Studio renders without the site chrome; add `app/studio/[[...tool]]/page.tsx` and `sanity.config.ts` | 0.5 d |
| B3 | **Schemas** that mirror the TypeScript types 1:1, so components don't change: `film` (+ `credit`), `event` (+ `registration` object with `extraFields`), `heroSlide`, `announcement`, `person`, `galleryImage`, `memberNotice`, singleton `siteSettings` (stats, socials, collective copy). Image fields with hotspot; slug fields; validation (e.g. an open event needs a price) | 1 d |
| B4 | **Seed script** `scripts/seed-sanity.ts`: reads `src/content/*`, uploads images, writes documents, so day one in the Studio matches the site | 0.5 d |
| B5 | **Data layer** `src/lib/cms.ts`: `getFilms()`, `getEvents()`, `getSlides()`… each a `'use cache'` function with `cacheTag('<type>')` and `cacheLife('max')`, returning the same types as today. If the Sanity env vars are missing it falls back to `src/content/*`, so local dev keeps working. Swap component imports from `@/content/*` to `@/lib/cms` (server reads; client components receive props) | 1 d |
| B6 | **Instant publish**: Sanity webhook (publish/unpublish) → `POST /api/revalidate` → verify the signature with `SANITY_REVALIDATE_SECRET` → `revalidateTag(doc._type, "max")`. The next visitor gets fresh content (stale-while-revalidate) | 0.5 d |
| B7 | **Roles and guardrails**: Administrator (President, tech lead), Editor (content/PR team: can publish), Contributor (event coordinators: drafts only, the board publishes). Desk structure opens on "Live now" (open events, live slides, active announcements) | 0.5 d |
| B8 | **Editor guide** in Notion (with screenshots) + a 20-minute walkthrough with the board | 0.5 d |

Total ≈ **5 working days**. Later: Presentation tool / Draft Mode for live preview, scheduled publishing for slides and announcements.

**Sequencing recommendation:** launch on 15 Dec with Phase A (all content is already in code) and ship the Studio in the week after launch, keeping launch risk low. If Supabase is finished by 8 Dec, B1–B6 can land before launch.

### Phase C — Admin console (`/admin`, Supabase)

Waitlist table + CSV export; event registrations per event (count, CSV, door check-in by ticket code); member accounts (CSV import, temporary passwords, forced reset, deactivate); Picks moderation (R2). Protected by Supabase Auth roles (`board`, `admin`).

## 8. Launch checklist (15 Dec)

- [ ] `validateWaitlist` rules (TODO(human) in `src/lib/waitlist.ts`)
- [ ] Supabase project: `waitlist` + `registrations` tables, env vars on Vercel
- [ ] Recruitment dates in `events.ts` once fixed
- [ ] YouTube IDs for every film; Mannpasand poster or thumbnail
- [ ] Instagram + YouTube URLs in `site.ts`
- [ ] Full 2026–27 board in `people.ts` (photos optional)
- [ ] Re-check the stats in `site.ts`
- [ ] Vercel project + domain + `SITE_URL` + `AUTH_SECRET`
- [ ] Privacy notice page (waitlist/registration data, retention)
- [ ] Lighthouse on phone (target 90+) and a re-run of the v1.10 contrast/responsive audit
- [ ] Import members into Supabase and send temporary passwords

## 9. Known gaps

- No confirmation emails yet (the ticket screen tells people to screenshot the code).
- Hero sting ends on the grey mask frame; consider a gold re-render from `NQ Intro Redesign/source/render.py`.
- Watchlist (bookmark, ＋) is a placeholder until member accounts and NQ Picks exist.
- Team cards use initials until photos are provided.
- Splash and page-flow timing were checked by measurement in a throttled preview; check the feel on a real phone before launch.

## 10. Change log

### 2026-12-04 (v1.16 — new side rail)

- **New look:** a dark rail with the current item on a gold disc, in a bite cut from its edge. The shape is a calculated path, which replaces the blur filter.
- **Motion:** on Home the disc glides with the scroll and settles on an icon when scrolling stops. On Movies, Events and Members it moves to the matching item; on other pages it closes.

### 2026-12-04 (v1.15 — board carousel)

- **Team section on Home:** the board is a looping deck of cards (`BoardCarousel`), styled after ThreeUI's Character Filmstrip (MIT). It turns slowly by itself and the cursor steers it; click, arrow keys or a sideways swipe picks a card. Vertical scrolling always moves the page. The members page stays a list.
- **CSS modules don't work here:** `next.config.ts` sends every `.css` file through Tailwind's loader, which drops the class names. Use a plain stylesheet with prefixed names.

### 2026-12-03 (v1.14 — overlaps fixed, member directory)

- **Member home:** the three cards sit below the banner instead of on top of its buttons.
- **Banner:** text has its own space at every size (beside the picture from 1280px, below it on smaller screens) and words inside photos no longer show through.
- **Other overlaps:** moving craft names behind the side menu, and the footer behind the booking bar on event pages.
- **`/members`:** everyone's name and role (Board position, Mancom or Workcom) with search and filters. Opened from **View all members** in the Team section. Members only; guests are sent to login.
- **Profile menu:** shows the member's name and role.

### 2026-12-03 (v1.13 — member database)

- **Normalised tables** in `supabase/schema.sql`: `members`, `member_terms` (one row per person per academic year), `member_departments`, `member_skills`, `member_accounts`. Phone and registration numbers, gender, college and year of study are left out.
- **`npm run members`** imports the club spreadsheet and issues temporary passwords, into Supabase when configured and `.data/members.json` otherwise.
- **Real member login** replaces the planned Supabase Auth: college email, temporary password, forced change on first sign-in (`/account`), lockout after five wrong tries. Test accounts still work in development only.
- **Team section** shows the full 2026–27 board.
- **Supabase keys:** uses the new `SUPABASE_SECRET_KEY` format. The old way of sending it would have been rejected.
- **Not tested:** removing a skill or department when it disappears from a later spreadsheet.
- **Supabase:** the tables are created and all 175 members are uploaded. No passwords issued yet.

### 2026-12-03 (v1.12 — handover review)

- **README rewritten** in plain language for mixed skill levels: basics, running the site, making a change, working as a team on GitHub, content, going live, developer guide, fixes.
- **Fixed:** form columns now match the database (`supabase/schema.sql` is new); registering again keeps the same ticket code in production; closing dates are enforced; the registration bot trap is actually sent; a Sanity outage is cached for minutes instead of up to 30 days; "Expired" badge contrast on event pages; messages that promised an emailed ticket.
- **Corrections to earlier entries:** the v1.10 audit re-check covered only part of the text, and its limit for bold text was too lenient. `scripts/audit-ui.js` is corrected and passes. Sanity's free plan has only Administrator and Viewer roles and public data, so the Editor and Contributor roles in section 7 need a paid plan. Vercel's free plan cannot deploy a private repo owned by an organisation.
- **Tested:** both forms against a local stand-in for Supabase, a build during a simulated Sanity outage, and the Studio up to its sign-in. Editing inside the Studio is still untested.

### 2026-12-01 (v1.11 — Naqaab Studio built, handover kit)

- **Naqaab Studio (Phase B, steps B1–B6)**:
  - Installed `sanity` 6, `next-sanity` 13, `@sanity/client` 8, `styled-components` 6.
  - Site pages moved into the `app/(site)` route group (chrome, smooth scroll, splash, page flow); the root layout is now only the document shell. `/studio` renders full-screen without the site chrome, and shows a 5-step setup guide until `NEXT_PUBLIC_SANITY_PROJECT_ID` is set.
  - Schemas in `src/sanity/schemaTypes` mirror the content types 1:1: film, event (registration block with conditional fields + extra questions), heroSlide, announcement, person, galleryImage, memberNotice, siteSettings (singleton). Desk opens on "Live now".
  - **Content layer `src/lib/cms.ts`**: `'use cache'` + `cacheLife("max")` + `cacheTag(type)` getters; GROQ projections return the existing TS shapes; nulls stripped; falls back to `src/content/*` when Sanity isn't configured or fails. All pages, `HomeView`, chrome, footer and the registration validator read through it; client sections get props.
  - Content helpers made pure (list argument, local default).
  - `/api/revalidate`: signed Sanity webhook → `revalidateTag(_type, "max")`.
  - `scripts/seed-sanity.ts` (`npm run sanity:seed`): uploads images and creates all documents with stable IDs.
  - `next.config`: `cdn.sanity.io` allowed for images.
  - Fix: Sanity UI's global reset (`@layer sui.global`) beat Tailwind utilities; `globals.css` now declares `@layer sui` first so it has the lowest priority.
- **Handover kit**: new `README.md` (links, setup, env, structure, architecture rules, Studio guide, design rules, workflow, deployment, release checks, troubleshooting, owner setup), `CONTRIBUTING.md`, `SECURITY.md`, `.env.example`, `.nvmrc` (Node 24), `.editorconfig`, `.gitattributes`, scripts `typecheck` / `check` / `sanity:seed`, `scripts/audit-ui.js`.
- **Pipeline**: `.github/workflows/ci.yml` (lint → typecheck → build on every PR and push to main), PR template with definition-of-done checklist, issue forms (bug, feature; content requests routed to the Studio), `CODEOWNERS`, Dependabot (weekly grouped npm, monthly Actions; Next/React/Sanity majors held for deliberate upgrades).
- Verified: lint/types/build clean; every route 200; registration + expired rejection work through the CMS layer; webhook refuses without a secret.


### 2026-12-01 (v1.10 — polish, audit, box-office Events, docs refresh)

- **Audit** (all 9 routes): automated WCAG contrast scan (each text colour composited over its real background through a 1px canvas, because Tailwind 4 emits `oklab()` colours) at 1440, plus overflow / off-screen / tap-target checks at 375, 768 and 1024. Fixed every failure:
  - Gold/red text on cream → new tokens `gold-ink` (Picks eyebrow, ratings, ticket labels) and `alert-ink` ("Expired" on stubs); red on dark → `alert-soft`.
  - Footer labels and copyright, credit labels, stepper labels: `ink-500` → `ink-400`.
  - Disabled "Event over" button (1.3:1) → glass button with `ink-300` text.
  - Ticket micro-labels 9–10px → 10–11px; undated tickets show a calendar + "TBA" instead of "—".
  - Hero dots: the 8px dots now sit in 24px hit areas.
  - Result: 0 contrast failures; no overflow at any width.
- **Events redesign, box office:** Home Events is a wide boarding-pass **FeaturedTicket** for the event you can act on now (art, "Registering now" pulse, facts, Register button, tear-off stub with price/date/barcode) beside a list of notched **TicketRow** strips for everything else (expired ones tagged). `/events` opens with the same featured ticket above the filterable grid. Ticket shapes moved to shared CSS classes.
- **Micro-interactions:** `.press`, `.nudge` and `.sheen` utilities on every primary button, chip and arrow link; mobile tap flash removed; cards and tickets press in on tap.
- **Copy honesty:** the ticket screen no longer promises an email (none is sent yet).
- **Docs:** sections 1–9 rewritten: what is present vs. what to build, updated architecture/routes/design rules, and a step-by-step **Studio implementation plan** (Phase B, about 5 days) using `'use cache'` + `cacheTag` and a Sanity webhook calling `revalidateTag(type, "max")`.


> v1.8 decision: NQ Picks access from the toggle is gated for guests (resistance + join dialog); the /picks teaser page itself stays reachable from Home.

### 2026-11-26 (v1.9 — side rail aligned to the site)

- **One left axis at x = 48px (desktop):** the logo mask (top bar `md:pl-[31px]`), the rail and every rail icon share the same centre line; content stays on the 128px line, and the rail's bubble ends at ~88px so there is clear air before it.
- **Rail restyled to match the dark UI:** ink-800 surface (like the top-bar pills) with a hairline edge and soft shadow drawn by `drop-shadow` on the goo layer (so the outline follows the bulge); gold bubble as the only accent; ink-400 icons; dark glass hover labels. Smaller footprint: 48px wide, 48px pitch, 38px gold disc.
- **Hero arrows moved bottom-right** next to the slide badge as round glass buttons, so the left lane belongs to the rail.
- Sections without a rail item (Picks teaser, Join) now highlight the nearest item above them instead of keeping a stale one.

### 2026-11-26 (v1.8 — liquid rail, haptic toggle, ticket cards, page flow)

- **Liquid side rail** (`shell/SideRail.tsx`): a cream pill; the active section is a gold disc inside a cream bubble that bulges out of the rail's right edge. Rail and bubble share an SVG goo filter (`#nq-goo`: blur 7 + alpha threshold), so the joint is a soft fillet. The bubble rides a spring between sections and squashes/stretches with its velocity, so it flows like liquid; off Home it is absorbed back into the rail. Hover labels spring out as pills.
- **Haptic Naqaab ⇄ NQ Picks toggle** (`shell/ExperienceToggle.tsx`, replaces the segmented control): date-pill shape with a large knob (mask logo on ink; Picks: gold knob) and a two-line label that crossfades as the knob passes. Drag or tap; keyboard Enter/Space/arrows; `role="switch"`.
  - Members: light pull, rubber-band at the ends, snaps to the nearest side and navigates.
  - Guests pushing toward Picks: heavy reverse force (`34·(1−e^(−dx/70))`, so 300px of drag moves the knob ~34px), rising vibration ticks on Android (`navigator.vibrate`), the border strains red; on release it snaps back with a hard bounce, the pill shakes, and the **"Join Naqaab to access the community"** dialog opens (`shell/JoinGateDialog.tsx`: Join Naqaab → /join, member log in → /login).
- **Event cards are cinema tickets** (`events/EventCard.tsx`): poster half + cream stub joined by a perforated line with side notches (CSS radial-gradient masks), a date block (day / month, "Soon" when undated), "Admit one", price and a barcode. Hover lifts and tilts the ticket and the stub tilts as if being torn. Expired: greyscale poster with a red rubber "EXPIRED" stamp.
- **Page flow**: `app/template.tsx` + `motion/PageFlow.tsx`: every route rises out of a soft blur (0.7s). `transitionEnd` clears transform/filter so fixed bars and sticky headers keep working. Lenis glide softened (lerp 0.075).

### 2026-11-26 (v1.7 — Mannpasand in the hero, tighter rhythm, splash into Explore)

- **Mannpasand spotlight card removed** from Our productions. Mannpasand is now **slide 2 of the hero carousel** ("Naqaab Original · Our most-watched film"), with a designed title card (`keyArt` in `slides.ts`) because the film has no poster yet. Productions = heading + Best of Naqaab row (Mannpasand first).
- **Section spacing fixed.** Measured cause: every section had 142px top + 142px bottom (≈285–400px between neighbours), headings ran to three lines, and headings only revealed when 60–80% visible, leaving empty bands while scrolling.
  - `--section-y` now `clamp(4.5rem, 2.6rem + 4.2vw, 6.5rem)` (≈102px at 1440), `--head-gap` `clamp(2rem, 1.4rem + 1.8vw, 3rem)`. Measured gap between sections: 204–228px everywhere.
  - The first section after the hero gets half the top padding (`[data-hero] + .section`), since the hero already fades into the page colour.
  - `SectionHeading`: short headline (`.headline` now `clamp(2.1rem, 1.4rem + 2.6vw, 3.6rem)`) with the explanation as a normal grey line under it; the whole block reveals together at 15% visibility. Collective reveals lowered to 25%.
  - Hero bottom fade softened so photo edges don't read as a line.
- **Splash transition into Explore** (`components/motion/Splash.tsx`): `SplashProvider` in the root layout + `SplashLink`. Clicking any "all movies" entry point (top-bar grid icon, hero "Watch our films", Productions "Explore all films", row "See all", phone Movies tab) grows a gold ring then an ink disc from the click point, pulses the mask with "EXPLORE", navigates once covered, and lifts away when `/movies` arrives (4s safety). Reduced motion, Ctrl/⌘/middle-click and new tabs behave like normal links.
- **Explore Movies redesigned, search-first** (YouTube / Netflix): sticky search pill with search button under the top bar, chips (All, Naqaab Originals, 10DFC 2026, genres), Netflix rows while browsing; typing or a chip switches to a results grid with a count, title, director, collection and year. `?q=` stays in the URL (shareable); `/` focuses search; Esc clears.

### 2026-11-26 (v1.6 — BookMyShow-style Events)

- **Browse → open → register**, modelled on the BookMyShow events tab:
  - `EventCard` (new, shared by Home, /events and "More events"): portrait poster with a **date strip** along the bottom ("Ended 5 Nov", "Sat, 5 Dec", "Dates announced soon"), then title, venue, category and price. Badges: **Registering** (green) for open events, **Expired** (red, poster greyscale) for past ones.
  - `/events`: promoted banner for open events, "Events in Manipal" heading, **filter sidebar** on desktop (Date: Upcoming / Today / This weekend / Expired; Categories; Price: Free / Paid) with Clear, and a chip row + bottom-sheet filters on phones. Card grid sorts expired events last.
  - `/events/[slug]`: title, banner, tag row (category, language, duration, eligibility), About, Highlights, Things to know, films, FAQ, "More events"; right-hand **booking card** (date, time, venue, price, Register). Phone: bottom bar above the tab bar.
  - **Register sheet in steps**: Your details (name, email, mobile) → About you (college, year, event questions such as craft, team fields for team events) → Review → **Admit One ticket** with code. Client checks per step; the server re-validates and sends people back to the step with the error.
  - **Expired**: 10DFC 2026 and its Premiere show "Event over" (disabled button), "This event is over." and a link to the films. The API refuses registrations for past events.
  - Home Events: the bento is replaced by a horizontal row of `EventCard`s.
- Content model (`events.ts`): `status: upcoming | tba | past`, `endDate`, `dateNote`, `duration`, `language`, `thingsToKnow`, `poster`, and `registration.extraFields` (custom questions). Removed `kicker`, `rules`, `contacts`, the `waitlist` registration status and the placeholder "10DFC next edition" event. **Recruitments is now an open (free) registration of interest** with a craft question.
- `src/lib/registrations.ts`: mobile number (Indian 10-digit) and college required, extra-field answers stored in `answers`, re-registering with the same email updates the row and keeps the same ticket code.
- Fixes: the register sheet is portalled to `<body>` (the sticky aside was trapping its z-index under the top bar); the Today / This weekend filters read the clock only after a click (Cache Components prerender rule) and use local, not UTC, dates.

### 2026-11-26 (v1.5 — Apple-style section system)
- Researched apple.com/iphone at 1440px: one constant section padding (144px; 112px on small screens), 48px / 600-weight headlines with slightly tight tracking, sections separated only by alternating surfaces (#fff / #f5f5f7), and product pages using two-tone headlines (statement + grey continuation) with staggered reveals.
- New `src/components/home/Section.tsx`:
  - `Section`: one shell for every Home section; `.section` padding = `--section-y` (≈142px at 1440, 88px on phones), `.gutter` / `.gutter-left` for horizontal padding.
  - `SectionHeading`: small gold eyebrow + **two-tone headline** ("Made by Naqaab." + grey "Short films from our crews…"), lines rise and un-blur into place; `--head-gap` between heading and content everywhere.
  - `ScrollZoom`: media grows from 92% to full size and fades up as it scrolls toward the middle (spotlight, events bento, Picks visual, gallery, Join card).
- **Removed** the numbered labels and horizontal divider rules (`SectionHeader.tsx` deleted).
- Surfaces alternate automatically in `HomeView` (`base` #080706 → `alt` #131110 → …), with NQ Picks always on `paper`; the section after Picks restarts on `base`.
- New headlines: Events "Be in the room.", Gallery "A full room, every time.", Team "The people behind the mask.", Picks "Where the club argues about cinema."

### 2026-11-26 (v1.4 — Collective redesign, District-style Events)
- Removed the achievements cards (IFP / WAVES / Mannpasand) and the "Latest from 10DFC 2026" row on Home.
- **Collective redesigned** (client component): giant outlined "COLLECTIVE" word drifting on scroll, headline "Naqaab means **mask**." with word-by-word reveal, "The work is the face.", brief, a 3-photo parallax collage with the mask, a **gold stats band** with counters, and two opposing craft marquees (filled + outlined).
- **Events = browse & register**, like District / BookMyShow:
  - `/events`: location chip, featured banner, category chips with counts (All, Competitions, Screenings, Recruitment, Workshops), Upcoming / Past tabs, poster cards with date chip, category, status pill, price and action.
  - `/events/[slug]`: banner, facts (date, time, venue, who can join), About, highlights, Rules at a glance, films, FAQs, contacts, and a sticky booking panel (phone: bottom bar).
  - Register sheet: `open` → full form (name, email, mobile, college, year, team name for team events) and an **Admit One ticket** with a code; `notify` → name + email interest list; `waitlist` → /join; `closed` → watch the films.
  - API `POST /api/register` → Supabase `registrations` (unique event+email) or `.data/registrations.json` in dev. Server-side validation in `src/lib/registrations.ts`.
- Events content model (`events.ts`): category, registration status (open / notify / waitlist / closed), about, highlights, rules, poster, FAQ, contacts. Current events: 10DFC next edition (notify), Recruitments (waitlist), 10DFC 2026 Premiere (past).
- Home events bento tiles now link to each event page.

### 2026-11-26 (v1.3 — top bar refinements)
- Top bar right side, in order: **iOS-style segmented control** (Naqaab / NQ Picks: frosted track, raised thumb that springs between segments, gold thumb in Picks), **grid icon = Explore Movies** (highlighted on `/movies`), **bookmark = watchlist**, **profile avatar** (Member login / Join Naqaab for guests).
- Removed the search icon, the separate Explore Movies button and the quick-menu popover. Search still lives on the Explore Movies page.
- Fixed sideways page scroll on phones and narrow windows: the events bento grid now uses `grid-cols-1` + `min-w-0` children, and the Picks teaser clips its offset demo cards.

### 2026-11-26 (v1.2 — Prime-style top bar, hero carousel, bento events)
- **Top bar** rebuilt: logo · **Naqaab / NQ Picks toggle** (sliding pill; Picks turns gold) · **Explore Movies** button; right cluster like Prime Video: search, quick menu (grid), watchlist (bookmark), **profile avatar**. The avatar opens a menu with **Member login** and **Join Naqaab** for guests, or name / NQ Picks / Log out for members. Phone: mask + toggle + search + avatar.
- **Left rail** now holds Home sections only: Home, Our films, Collective, Events, Gallery, Team. Picks, Movies and Join moved to the top bar / profile menu.
- **Hero** is now a Prime Video–style **carousel** (`HeroCarousel.tsx`) fed by `src/content/slides.ts`: art or poster key art, eyebrow, title, meta line, status line, 2-line synopsis, Watch now + round ＋ / ⓘ, trust line, arrows, progress dots, badge chip. Auto-advances every 8 s, pauses on hover/focus, swipe and ←/→ keys, still under reduced motion. Slides can target guests, members or everyone. Old `Hero.tsx` removed.
- **Collective**: one-paragraph brief + animated **stat counters** (150+ members, 13 films in a semester, 120K+ Mannpasand views, 2,500+ Instagram, 1,200+ YouTube; source: club records 2026–27) + achievements + crafts marquee.
- **Events**: **bento grid** — 10DFC flagship (2×2), Recruitments (tall, gold), Premiere night, 10DFC 2026 awards categories, and a full-width strip of the 10DFC 2026 films.
- Dev note: after adding new Tailwind classes, restart `npm run dev` if they don't appear (stale class scan seen once with the Turbopack plugin).

### 2026-11-26
- Scaffolded `naqaab-web` (Next.js 16.4, Tailwind 4, motion, lenis, lucide-react).
- Built shell: announcement bar, sticky top bar (right-aligned utilities), left rail with scroll-tracking and progress line, phone tab bar, footer.
- Built guest home (hero with intro sting + word reveal + parallax, Our Productions with Mannpasand spotlight and rows, Collective with crafts marquee, Events with 10DFC explainer and recruitment card, NQ Picks teaser in Paper style, Gallery with lightbox, Team, Join CTA).
- Built member home (welcome hero + member strip, compact productions, no Picks section).
- Built Explore Movies, film pages with YouTube click-to-load player, Events, Join (waitlist form + `/api/waitlist`), Login (demo), Picks coming soon, 404.
- Content files created from real club data: 8 films with poster credits, events, team (partial), gallery (10DFC 2026 premiere photos), announcements.
- Media: posters, screening photos, key art, mask, intro sting transcoded to 720p (≈0.6 MB).
- Fixed Cache Components issues: session read + `connection()` before time-based logic; film page params inside Suspense.
