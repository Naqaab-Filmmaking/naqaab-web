/**
 * Copy today's content (src/content/*) into Sanity so the Studio starts out matching the site.
 *
 *   npx sanity login            # once, with the club account
 *   npm run sanity:seed         # = sanity exec scripts/seed-sanity.ts --with-user-token
 *
 * Safe to re-run: documents use stable IDs (film-<slug>, event-<slug>, …) and
 * createOrReplace, and each image file is uploaded once per run (Sanity also de-duplicates
 * identical files). Re-running overwrites Studio edits to seeded documents, so only re-run
 * before editors start, or on purpose.
 */
import { createReadStream, existsSync } from "node:fs";
import path from "node:path";
import { getCliClient } from "sanity/cli";
import { announcements } from "../src/content/announcements";
import { events } from "../src/content/events";
import { films } from "../src/content/films";
import { gallery } from "../src/content/gallery";
import { memberNotices, nextActivity } from "../src/content/member";
import { team } from "../src/content/people";
import { collective, site } from "../src/content/site";
import { slides } from "../src/content/slides";

const client = getCliClient({ apiVersion: "2026-11-01" });
const publicDir = path.resolve(process.cwd(), "public");
const uploaded = new Map<string, string>();
let key = 0;
const k = () => `k${(key++).toString(36)}`;

/** Upload /public/... once and return a Sanity image field. */
async function image(src?: string) {
  if (!src) return undefined;
  if (!uploaded.has(src)) {
    const file = path.join(publicDir, src.replace(/^\//, ""));
    if (!existsSync(file)) {
      console.warn(`  ! missing file ${src}, skipped`);
      return undefined;
    }
    const asset = await client.assets.upload("image", createReadStream(file), { filename: path.basename(file) });
    uploaded.set(src, asset._id);
    console.log(`  ↑ ${src}`);
  }
  return { _type: "image", asset: { _type: "reference", _ref: uploaded.get(src)! } };
}

const slug = (current: string) => ({ _type: "slug", current });
const keyed = <T extends object>(list: T[] | undefined) => list?.map((item) => ({ _key: k(), ...item }));

async function main() {
  const docs: { _id: string; _type: string; [k: string]: unknown }[] = [];

  console.log("Films");
  for (const f of films) {
    docs.push({
      _id: `film-${f.slug}`,
      _type: "film",
      title: f.title,
      slug: slug(f.slug),
      titleNative: f.titleNative,
      year: f.year,
      origin: f.origin,
      language: f.language,
      genres: f.genres,
      tagline: f.tagline,
      synopsis: f.synopsis,
      poster: await image(f.poster),
      youtubeId: f.youtubeId,
      runtimeMin: f.runtimeMin,
      production: f.production,
      credits: f.credits.map((c) => ({ _key: k(), _type: "credit", role: c.role, names: c.names })),
      bestOf: f.bestOf,
      latest: f.latest,
      note: f.note,
    });
  }

  console.log("Events");
  for (const e of events) {
    const r = e.registration;
    docs.push({
      _id: `event-${e.slug}`,
      _type: "event",
      title: e.title,
      slug: slug(e.slug),
      category: e.category,
      status: e.status,
      summary: e.summary,
      image: await image(e.image),
      poster: await image(e.poster),
      date: e.date,
      endDate: e.endDate,
      dateNote: e.dateNote,
      time: e.time,
      duration: e.duration,
      venue: e.venue,
      language: e.language,
      eligibility: e.eligibility,
      registration:
        r.status === "open"
          ? { ...r, extraFields: r.extraFields?.map((x) => ({ _key: k(), _type: "extraField", ...x })) }
          : { status: r.status, note: r.note },
      about: e.about,
      highlights: e.highlights?.map((h) => ({ _key: k(), _type: "highlight", ...h })),
      thingsToKnow: e.thingsToKnow,
      films: e.films?.map((s) => ({ _key: k(), _type: "reference", _ref: `film-${s}` })),
      faq: e.faq?.map((q) => ({ _key: k(), _type: "faqItem", ...q })),
    });
  }

  console.log("Hero slides");
  for (const [i, s] of slides.entries()) {
    // The welcome slide keeps the id "welcome": the hero greets members by name on it.
    docs.push({
      _id: s.id,
      _type: "heroSlide",
      order: i + 1,
      live: true,
      audience: s.audience,
      eyebrow: s.eyebrow,
      title: s.title,
      meta: s.meta,
      status: s.status,
      synopsis: s.synopsis,
      art: await image(s.art),
      poster: await image(s.poster),
      keyArt: s.keyArt,
      video: s.video,
      cta: s.cta,
      infoHref: s.infoHref,
      trust: s.trust,
      badge: s.badge,
    });
  }

  console.log("Announcements, team, gallery, notices, settings");
  for (const a of announcements) docs.push({ _id: `announcement-${a.id}`, _type: "announcement", ...a, id: undefined });
  for (const [i, p] of team.entries()) docs.push({ _id: `person-${i + 1}`, _type: "person", name: p.name, role: p.role, photo: await image(p.photo), order: i + 1 });
  for (const [i, g] of gallery.entries()) docs.push({ _id: `gallery-${i + 1}`, _type: "galleryImage", image: await image(g.src), alt: g.alt, wide: g.wide ?? false, order: i + 1 });
  for (const n of memberNotices) docs.push({ _id: `notice-${n.id}`, _type: "memberNotice", ...n, id: undefined, isNextActivity: false });
  if (nextActivity) docs.push({ _id: `notice-${nextActivity.id}`, _type: "memberNotice", ...nextActivity, id: undefined, isNextActivity: true });
  docs.push({
    _id: "siteSettings",
    _type: "siteSettings",
    email: site.email,
    instagramUrl: site.instagramUrl,
    youtubeUrl: site.youtubeUrl,
    collective: {
      meaning: collective.meaning,
      brief: collective.brief,
      about: collective.about,
      crafts: collective.crafts,
      statsSource: collective.statsSource,
      stats: keyed(collective.stats.map((s) => ({ _type: "stat", ...s }))),
    },
  });

  // Drop undefined fields so Sanity stores clean documents.
  const tx = client.transaction();
  for (const d of docs) tx.createOrReplace(JSON.parse(JSON.stringify(d)));
  await tx.commit();
  console.log(`\nDone: ${docs.length} documents, ${uploaded.size} images. Open /studio to see them.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
