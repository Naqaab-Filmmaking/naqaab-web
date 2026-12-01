import { defineArrayMember, defineField, defineType } from "sanity";

/** Mirrors `ClubEvent` + `Registration` in src/content/events.ts. Keep the two in sync. */
export const event = defineType({
  name: "event",
  title: "Event",
  type: "document",
  groups: [
    { name: "basics", title: "Basics", default: true },
    { name: "when", title: "When & where" },
    { name: "registration", title: "Registration" },
    { name: "page", title: "Event page" },
  ],
  fields: [
    defineField({ name: "title", type: "string", group: "basics", validation: (r) => r.required() }),
    defineField({ name: "slug", type: "slug", group: "basics", options: { source: "title", maxLength: 64 }, validation: (r) => r.required() }),
    defineField({
      name: "category",
      type: "string",
      group: "basics",
      options: { list: ["Competition", "Screening", "Recruitment", "Workshop"], layout: "radio" },
      validation: (r) => r.required(),
    }),
    defineField({
      name: "status",
      type: "string",
      group: "basics",
      description: "Past = shows as Expired everywhere. TBA = no date yet.",
      options: { list: ["upcoming", "tba", "past"], layout: "radio" },
      initialValue: "upcoming",
      validation: (r) => r.required(),
    }),
    defineField({ name: "summary", type: "text", rows: 2, group: "basics", validation: (r) => r.required().max(180) }),
    defineField({ name: "image", title: "Banner (landscape)", type: "image", group: "basics", options: { hotspot: true }, validation: (r) => r.required() }),
    defineField({ name: "poster", title: "Card art (portrait)", type: "image", group: "basics", options: { hotspot: true } }),

    defineField({ name: "date", title: "Start date", type: "date", group: "when" }),
    defineField({ name: "endDate", title: "End date", type: "date", group: "when" }),
    defineField({ name: "dateNote", type: "string", group: "when", description: "Shown when there is no date, e.g. “Dates announced soon”." }),
    defineField({ name: "time", type: "string", group: "when", description: "e.g. 5:30 PM" }),
    defineField({ name: "duration", type: "string", group: "when" }),
    defineField({ name: "venue", type: "string", group: "when" }),
    defineField({ name: "language", type: "string", group: "when" }),
    defineField({ name: "eligibility", title: "Who can join", type: "string", group: "when" }),

    defineField({
      name: "registration",
      type: "object",
      group: "registration",
      validation: (r) => r.required(),
      fields: [
        defineField({
          name: "status",
          type: "string",
          options: { list: [
            { title: "Open: people can register", value: "open" },
            { title: "Notify: collect interest before dates are fixed", value: "notify" },
            { title: "Closed", value: "closed" },
          ], layout: "radio" },
          initialValue: "closed",
          validation: (r) => r.required(),
        }),
        defineField({ name: "kind", type: "string", options: { list: ["individual", "team"], layout: "radio" }, hidden: ({ parent }) => parent?.status !== "open" }),
        defineField({
          name: "teamSize",
          type: "object",
          hidden: ({ parent }) => parent?.status !== "open" || parent?.kind !== "team",
          fields: [defineField({ name: "min", type: "number" }), defineField({ name: "max", type: "number" })],
        }),
        defineField({
          name: "price",
          type: "string",
          description: "“Free” or e.g. “₹ 100”",
          hidden: ({ parent }) => parent?.status !== "open",
          validation: (r) =>
            r.custom((v, ctx) => ((ctx.parent as { status?: string })?.status === "open" && !v ? "An open event needs a price (use “Free”)." : true)),
        }),
        defineField({ name: "closesAt", title: "Registrations close", type: "date", hidden: ({ parent }) => parent?.status !== "open" }),
        defineField({ name: "capacity", type: "number", hidden: ({ parent }) => parent?.status !== "open" }),
        defineField({ name: "note", type: "string", hidden: ({ parent }) => parent?.status === "open", description: "Shown on notify/closed events." }),
        defineField({
          name: "extraFields",
          title: "Extra questions",
          type: "array",
          hidden: ({ parent }) => parent?.status !== "open",
          of: [
            defineArrayMember({
              type: "object",
              name: "extraField",
              fields: [
                defineField({ name: "name", title: "Field key", type: "string", description: "lowercase, no spaces, e.g. craft", validation: (r) => r.required().regex(/^[a-z][a-zA-Z0-9]*$/) }),
                defineField({ name: "label", type: "string", validation: (r) => r.required() }),
                defineField({ name: "type", type: "string", options: { list: ["text", "select"], layout: "radio" }, initialValue: "select" }),
                defineField({ name: "options", type: "array", of: [defineArrayMember({ type: "string" })], hidden: ({ parent }) => parent?.type !== "select" }),
                defineField({ name: "required", type: "boolean", initialValue: true }),
              ],
            }),
          ],
        }),
      ],
    }),

    defineField({ name: "about", type: "array", group: "page", of: [defineArrayMember({ type: "text", rows: 3 })], description: "One paragraph per item." }),
    defineField({
      name: "highlights",
      type: "array",
      group: "page",
      of: [defineArrayMember({ type: "object", name: "highlight", fields: [defineField({ name: "title", type: "string" }), defineField({ name: "detail", type: "string" })] })],
      validation: (r) => r.max(3),
    }),
    defineField({ name: "thingsToKnow", type: "array", group: "page", of: [defineArrayMember({ type: "string" })] }),
    defineField({ name: "films", title: "Films from this event", type: "array", group: "page", of: [defineArrayMember({ type: "reference", to: [{ type: "film" }] })] }),
    defineField({
      name: "faq",
      title: "FAQ",
      type: "array",
      group: "page",
      of: [defineArrayMember({ type: "object", name: "faqItem", fields: [defineField({ name: "q", title: "Question", type: "string" }), defineField({ name: "a", title: "Answer", type: "text", rows: 2 })] })],
    }),
  ],
  orderings: [{ title: "Date, newest", name: "dateDesc", by: [{ field: "date", direction: "desc" }] }],
  preview: {
    select: { title: "title", status: "status", reg: "registration.status", media: "poster" },
    prepare: ({ title, status, reg, media }) => ({ title, subtitle: status === "past" ? "Expired" : reg === "open" ? "Registering" : status, media }),
  },
});
