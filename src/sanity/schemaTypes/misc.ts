import { defineArrayMember, defineField, defineType } from "sanity";

/** Mirrors `Announcement` in src/content/announcements.ts. The highest priority live one shows. */
export const announcement = defineType({
  name: "announcement",
  title: "Announcement",
  type: "document",
  fields: [
    defineField({ name: "message", type: "string", validation: (r) => r.required().max(90) }),
    defineField({ name: "linkLabel", type: "string" }),
    defineField({ name: "href", type: "string", description: "e.g. /join" }),
    defineField({ name: "audience", type: "string", options: { list: ["all", "guest", "member"], layout: "radio" }, initialValue: "all", validation: (r) => r.required() }),
    defineField({ name: "priority", type: "number", initialValue: 5, description: "Higher wins when several are live." }),
    defineField({ name: "startsAt", type: "date" }),
    defineField({ name: "endsAt", type: "date" }),
  ],
  preview: { select: { title: "message", subtitle: "audience" } },
});

/** Mirrors `Person` in src/content/people.ts. */
export const person = defineType({
  name: "person",
  title: "Team member",
  type: "document",
  fields: [
    defineField({ name: "name", type: "string", validation: (r) => r.required() }),
    defineField({ name: "role", type: "string", validation: (r) => r.required() }),
    defineField({ name: "photo", type: "image", options: { hotspot: true } }),
    defineField({ name: "order", type: "number", description: "1 = first" }),
  ],
  orderings: [{ title: "Order", name: "order", by: [{ field: "order", direction: "asc" }] }],
  preview: { select: { title: "name", subtitle: "role", media: "photo" } },
});

/** Mirrors `Photo` in src/content/gallery.ts. */
export const galleryImage = defineType({
  name: "galleryImage",
  title: "Gallery photo",
  type: "document",
  fields: [
    defineField({ name: "image", type: "image", options: { hotspot: true }, validation: (r) => r.required() }),
    defineField({ name: "alt", title: "Describe the photo", type: "string", description: "For screen readers, e.g. “A full MV Seminar Hall before the screening”.", validation: (r) => r.required() }),
    defineField({ name: "wide", type: "boolean", initialValue: false, description: "Takes two columns in the gallery grid." }),
    defineField({ name: "order", type: "number" }),
  ],
  orderings: [{ title: "Order", name: "order", by: [{ field: "order", direction: "asc" }] }],
  preview: { select: { title: "alt", media: "image" } },
});

/** Mirrors `MemberNotice` in src/content/member.ts (member strip on the member home). */
export const memberNotice = defineType({
  name: "memberNotice",
  title: "Member notice",
  type: "document",
  fields: [
    defineField({ name: "title", type: "string", validation: (r) => r.required() }),
    defineField({ name: "detail", type: "string" }),
    defineField({ name: "when", type: "string", description: "Free text, e.g. “Fri 12 Dec, 6 PM”" }),
    defineField({ name: "href", type: "string" }),
    defineField({ name: "isNextActivity", title: "Show as “Next activity”", type: "boolean", initialValue: false }),
  ],
});

/** Singleton: club facts, socials, Collective copy and stats (mirrors `site` + `collective`). */
export const siteSettings = defineType({
  name: "siteSettings",
  title: "Site settings",
  type: "document",
  fields: [
    defineField({ name: "email", type: "string" }),
    defineField({ name: "instagramUrl", type: "url" }),
    defineField({ name: "youtubeUrl", type: "url" }),
    defineField({
      name: "collective",
      title: "Collective section",
      type: "object",
      fields: [
        defineField({ name: "meaning", type: "string" }),
        defineField({ name: "brief", type: "text", rows: 3 }),
        defineField({ name: "about", type: "array", of: [defineArrayMember({ type: "text", rows: 2 })] }),
        defineField({ name: "crafts", type: "array", of: [defineArrayMember({ type: "string" })] }),
        defineField({ name: "statsSource", type: "string" }),
        defineField({
          name: "stats",
          type: "array",
          of: [
            defineArrayMember({
              type: "object",
              name: "stat",
              fields: [
                defineField({ name: "label", type: "string" }),
                defineField({ name: "value", type: "number" }),
                defineField({ name: "suffix", type: "string" }),
                defineField({ name: "verified", type: "boolean", description: "Only verified numbers are shown.", initialValue: false }),
              ],
              preview: { select: { title: "label", value: "value", suffix: "suffix" }, prepare: ({ title, value, suffix }) => ({ title, subtitle: `${value ?? ""}${suffix ?? ""}` }) },
            }),
          ],
        }),
      ],
    }),
  ],
  preview: { prepare: () => ({ title: "Site settings" }) },
});
