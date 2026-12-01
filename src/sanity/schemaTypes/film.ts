import { defineArrayMember, defineField, defineType } from "sanity";

/** Mirrors `Film` in src/content/films.ts. Keep the two in sync. */
export const film = defineType({
  name: "film",
  title: "Film",
  type: "document",
  groups: [
    { name: "basics", title: "Basics", default: true },
    { name: "watch", title: "Watch" },
    { name: "credits", title: "Credits" },
    { name: "curation", title: "Rows on the site" },
  ],
  fields: [
    defineField({ name: "title", type: "string", group: "basics", validation: (r) => r.required() }),
    defineField({ name: "slug", type: "slug", group: "basics", options: { source: "title", maxLength: 64 }, validation: (r) => r.required() }),
    defineField({ name: "titleNative", title: "Title in original script", type: "string", group: "basics" }),
    defineField({ name: "year", type: "number", group: "basics", validation: (r) => r.required().integer().min(2000).max(2100) }),
    defineField({
      name: "origin",
      type: "string",
      group: "basics",
      options: { list: ["Naqaab Original", "10DFC 2026"], layout: "radio" },
      validation: (r) => r.required(),
    }),
    defineField({ name: "language", type: "string", group: "basics" }),
    defineField({ name: "genres", type: "array", group: "basics", of: [defineArrayMember({ type: "string" })], options: { layout: "tags" } }),
    defineField({ name: "tagline", type: "string", group: "basics", description: "One line. Leave empty rather than inventing one." }),
    defineField({ name: "synopsis", type: "text", rows: 3, group: "basics" }),
    defineField({ name: "poster", title: "Poster (portrait)", type: "image", group: "basics", options: { hotspot: true } }),
    defineField({
      name: "youtubeId",
      title: "YouTube video ID",
      type: "string",
      group: "watch",
      description: "The part after v= in the YouTube link, e.g. dQw4w9WgXcQ. Leave empty until the film is public: the page shows “Premiering soon”.",
      validation: (r) => r.regex(/^[A-Za-z0-9_-]{11}$/, { name: "YouTube ID" }),
    }),
    defineField({ name: "runtimeMin", title: "Runtime (minutes)", type: "number", group: "watch" }),
    defineField({ name: "production", type: "string", group: "credits" }),
    defineField({
      name: "credits",
      type: "array",
      group: "credits",
      of: [
        defineArrayMember({
          type: "object",
          name: "credit",
          fields: [
            defineField({ name: "role", type: "string", validation: (r) => r.required() }),
            defineField({ name: "names", type: "array", of: [defineArrayMember({ type: "string" })], validation: (r) => r.min(1) }),
          ],
          preview: { select: { title: "role", names: "names" }, prepare: ({ title, names }) => ({ title, subtitle: (names ?? []).join(", ") }) },
        }),
      ],
    }),
    defineField({ name: "bestOf", title: "Position in “Best of Naqaab”", type: "number", group: "curation", description: "1 = first. Empty = not in the row." }),
    defineField({ name: "latest", title: "Position in “Latest”", type: "number", group: "curation", description: "1 = first. Empty = not in the row." }),
    defineField({ name: "note", type: "string", group: "curation", description: "Short highlight shown on the film page, e.g. “Our most-watched release”." }),
  ],
  orderings: [{ title: "Year, newest", name: "yearDesc", by: [{ field: "year", direction: "desc" }] }],
  preview: { select: { title: "title", subtitle: "origin", media: "poster" } },
});
