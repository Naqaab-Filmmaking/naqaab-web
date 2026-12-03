import "server-only";
import { createClient } from "next-sanity";
import { cacheLife, cacheTag } from "next/cache";
import { announcements as localAnnouncements, type Announcement } from "@/content/announcements";
import { events as localEvents, getEvent as findEvent, type ClubEvent } from "@/content/events";
import { films as localFilms, getFilm as findFilm, type Film } from "@/content/films";
import { gallery as localGallery, type Photo } from "@/content/gallery";
import { memberNotices as localNotices, nextActivity as localNext, type MemberNotice } from "@/content/member";
import { team as localTeam, type Person } from "@/content/people";
import { collective as localCollective, site } from "@/content/site";
import { slides as localSlides, type HeroSlide } from "@/content/slides";
import { apiVersion, dataset, isSanityConfigured, projectId } from "@/sanity/env";

/**
 * The content layer (Naqaab Studio, Phase B).
 *
 * Every page reads content through these functions, never from `@/content/*` data directly.
 * - With Sanity configured: GROQ queries shaped exactly like the TypeScript types in
 *   `src/content/*`, so components don't care where content comes from.
 * - Without Sanity (local dev, or before the project exists): the files in `src/content/*`.
 * - If Sanity fails at runtime, we log and fall back to the files, so the site never goes blank.
 *
 * Caching: each getter is `'use cache'` + `cacheTag(<document type>)`; `fetchOr` sets the lifetime.
 * Publishing in the Studio calls /api/revalidate, which runs `revalidateTag(<type>, "max")`.
 */

const client = isSanityConfigured
  ? createClient({ projectId, dataset, apiVersion, useCdn: true, perspective: "published" })
  : null;

/** GROQ returns null for empty fields; our types use `undefined`. Strip nulls deeply. */
function clean<T>(value: T): T {
  if (Array.isArray(value)) return value.map(clean) as T;
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).filter(([, v]) => v !== null).map(([k, v]) => [k, clean(v)])) as T;
  }
  return value;
}

/**
 * Runs inside a `'use cache'` getter, exactly once, and sets how long that getter is cached:
 * until the next publish normally, but only minutes when Sanity failed, so an outage heals itself.
 */
async function fetchOr<T>(query: string, fallback: T): Promise<T> {
  let data: T | null = null;
  if (client) {
    try {
      data = await client.fetch<T>(query);
    } catch (err) {
      console.error("[cms] Sanity query failed, using src/content for a few minutes:", err instanceof Error ? err.message : err);
      cacheLife("minutes");
      return fallback;
    }
  }
  cacheLife("max");
  return data == null ? fallback : clean(data);
}

// ---------- Queries (keep projections in sync with src/content types) ----------

const FILMS = /* groq */ `*[_type == "film" && defined(slug.current)] | order(year desc) {
  "slug": slug.current, title, titleNative, year, origin, language, genres, tagline, synopsis,
  "poster": poster.asset->url, youtubeId, runtimeMin, production,
  "credits": coalesce(credits[]{ role, names }, []), bestOf, latest, note
}`;

const EVENTS = /* groq */ `*[_type == "event" && defined(slug.current)] | order(coalesce(date, endDate) desc) {
  "slug": slug.current, title, category, status, date, endDate, dateNote, time, duration, venue, language, eligibility, summary,
  "about": coalesce(about, []), highlights[]{ title, detail }, thingsToKnow,
  "image": image.asset->url, "poster": poster.asset->url,
  registration{ status, kind, teamSize{ min, max }, price, closesAt, capacity, note, extraFields[]{ name, label, type, options, required } },
  "films": films[]->slug.current, faq[]{ q, a }
}`;

const SLIDES = /* groq */ `*[_type == "heroSlide" && live != false] | order(order asc) {
  "id": _id, audience, eyebrow, title, meta, status{ text, tone }, synopsis,
  "art": art.asset->url, "poster": poster.asset->url, keyArt{ kicker, title, line }, video{ webm, mp4 },
  cta{ label, href, icon }, infoHref, trust, badge
}`;

const ANNOUNCEMENTS = /* groq */ `*[_type == "announcement"] {
  "id": _id, message, linkLabel, href, audience, "priority": coalesce(priority, 0), startsAt, endsAt
}`;

const TEAM = /* groq */ `*[_type == "person"] | order(order asc) { name, role, "photo": photo.asset->url }`;
const GALLERY = /* groq */ `*[_type == "galleryImage" && defined(image.asset)] | order(order asc) { "src": image.asset->url, alt, wide }`;
const NOTICES = /* groq */ `*[_type == "memberNotice"] { "id": _id, title, detail, when, href, isNextActivity }`;
const SETTINGS = /* groq */ `*[_id == "siteSettings"][0] { email, instagramUrl, youtubeUrl, collective }`;

// ---------- Getters ----------

export async function getFilms(): Promise<Film[]> {
  "use cache";
  cacheTag("film");
  return fetchOr(FILMS, localFilms);
}

export async function getFilm(slug: string): Promise<Film | undefined> {
  return findFilm(slug, await getFilms());
}

export async function getEvents(): Promise<ClubEvent[]> {
  "use cache";
  cacheTag("event", "film");
  return fetchOr(EVENTS, localEvents);
}

export async function getEvent(slug: string): Promise<ClubEvent | undefined> {
  return findEvent(slug, await getEvents());
}

export async function getSlides(): Promise<HeroSlide[]> {
  "use cache";
  cacheTag("heroSlide");
  return fetchOr(SLIDES, localSlides);
}

export async function getAnnouncements(): Promise<Announcement[]> {
  "use cache";
  cacheTag("announcement");
  return fetchOr(ANNOUNCEMENTS, localAnnouncements);
}

export async function getTeam(): Promise<Person[]> {
  "use cache";
  cacheTag("person");
  return fetchOr(TEAM, localTeam);
}

export async function getGallery(): Promise<Photo[]> {
  "use cache";
  cacheTag("galleryImage");
  return fetchOr(GALLERY, localGallery);
}

export async function getMemberNotices(): Promise<{ notices: MemberNotice[]; next?: MemberNotice }> {
  "use cache";
  cacheTag("memberNotice");
  const local = { notices: localNotices, next: localNext };
  const all = await fetchOr<(MemberNotice & { isNextActivity?: boolean })[] | null>(NOTICES, null);
  if (!all) return local;
  const strip = ({ id, title, detail, when, href }: MemberNotice): MemberNotice => clean({ id, title, detail, when, href });
  return { notices: all.filter((n) => !n.isNextActivity).map(strip), next: all.filter((n) => n.isNextActivity).map(strip)[0] };
}

export type SiteSettings = {
  email: string;
  instagramUrl?: string;
  youtubeUrl?: string;
  collective: typeof localCollective;
};

export async function getSiteSettings(): Promise<SiteSettings> {
  "use cache";
  cacheTag("siteSettings");
  const local: SiteSettings = { email: site.email, instagramUrl: site.instagramUrl, youtubeUrl: site.youtubeUrl, collective: localCollective };
  const remote = await fetchOr<Partial<SiteSettings> | null>(SETTINGS, null);
  if (!remote) return local;
  // Field-by-field fallback, so a half-filled settings document never blanks a section.
  return {
    email: remote.email ?? local.email,
    instagramUrl: remote.instagramUrl ?? local.instagramUrl,
    youtubeUrl: remote.youtubeUrl ?? local.youtubeUrl,
    collective: { ...local.collective, ...(remote.collective ?? {}) },
  };
}
