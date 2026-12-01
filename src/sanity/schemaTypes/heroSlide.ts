import { defineField, defineType } from "sanity";

/** Mirrors `HeroSlide` in src/content/slides.ts ("banners" in the admin plan). */
export const heroSlide = defineType({
  name: "heroSlide",
  title: "Hero slide",
  type: "document",
  fields: [
    defineField({ name: "title", type: "string", validation: (r) => r.required() }),
    defineField({ name: "order", type: "number", description: "1 = first slide. Keep 3–5 live.", validation: (r) => r.required() }),
    defineField({ name: "live", type: "boolean", initialValue: true, description: "Off = hidden without deleting." }),
    defineField({ name: "audience", type: "string", options: { list: ["all", "guest", "member"], layout: "radio" }, initialValue: "all" }),
    defineField({ name: "eyebrow", type: "string", description: "Small gold line above the title" }),
    defineField({ name: "meta", type: "string", description: "The “A | B | C” line" }),
    defineField({
      name: "status",
      type: "object",
      fields: [
        defineField({ name: "text", type: "string" }),
        defineField({ name: "tone", type: "string", options: { list: ["green", "gold"], layout: "radio" }, initialValue: "green" }),
      ],
    }),
    defineField({ name: "synopsis", type: "text", rows: 2, validation: (r) => r.required().max(200) }),
    defineField({ name: "art", title: "Background art (wide)", type: "image", options: { hotspot: true } }),
    defineField({ name: "poster", title: "Poster (portrait, shown as key art)", type: "image", options: { hotspot: true } }),
    defineField({
      name: "keyArt",
      title: "Typographic key art (for films without a poster)",
      type: "object",
      fields: [defineField({ name: "kicker", type: "string" }), defineField({ name: "title", type: "string" }), defineField({ name: "line", type: "string" })],
    }),
    defineField({
      name: "video",
      title: "Background video (first slide only)",
      type: "object",
      fields: [defineField({ name: "webm", type: "string", description: "Path or URL" }), defineField({ name: "mp4", type: "string", description: "Path or URL" })],
    }),
    defineField({
      name: "cta",
      title: "Button",
      type: "object",
      validation: (r) => r.required(),
      fields: [
        defineField({ name: "label", type: "string", validation: (r) => r.required() }),
        defineField({ name: "href", type: "string", description: "e.g. /movies or /movies/blur", validation: (r) => r.required() }),
        defineField({ name: "icon", type: "string", options: { list: ["play", "arrow"], layout: "radio" }, initialValue: "play" }),
      ],
    }),
    defineField({ name: "infoHref", title: "Info (ⓘ) link", type: "string" }),
    defineField({ name: "trust", type: "string", description: "Small line under the button, e.g. “Free to watch”" }),
    defineField({ name: "badge", type: "string", description: "Chip at the bottom right" }),
  ],
  orderings: [{ title: "Order", name: "order", by: [{ field: "order", direction: "asc" }] }],
  preview: {
    select: { title: "title", order: "order", live: "live", audience: "audience", media: "art" },
    prepare: ({ title, order, live, audience, media }) => ({ title: `${order ?? "–"}. ${title}`, subtitle: `${live === false ? "Hidden · " : ""}${audience ?? "all"}`, media }),
  },
});
