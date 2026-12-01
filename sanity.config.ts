"use client";

/**
 * Naqaab Studio configuration, mounted at /studio (src/app/studio/[[...tool]]/page.tsx).
 * Docs: README → "Naqaab Studio". Schemas live in src/sanity/schemaTypes.
 */
import { defineConfig } from "sanity";
import { structureTool, type StructureResolver } from "sanity/structure";
import { apiVersion, dataset, projectId } from "./src/sanity/env";
import { schemaTypes, singletonTypes } from "./src/sanity/schemaTypes";

const structure: StructureResolver = (S) =>
  S.list()
    .title("Naqaab Studio")
    .items([
      S.listItem()
        .title("Live now")
        .child(
          S.list()
            .title("Live now")
            .items([
              S.listItem()
                .title("Open for registration")
                .child(
                  S.documentList()
                    .title("Open for registration")
                    .apiVersion(apiVersion)
                    .filter('_type == "event" && registration.status == "open" && status != "past"'),
                ),
              S.listItem()
                .title("Live hero slides")
                .child(S.documentList().title("Live hero slides").apiVersion(apiVersion).filter('_type == "heroSlide" && live != false').defaultOrdering([{ field: "order", direction: "asc" }])),
              S.listItem()
                .title("Announcements")
                .child(S.documentList().title("Announcements").apiVersion(apiVersion).filter('_type == "announcement"').defaultOrdering([{ field: "priority", direction: "desc" }])),
            ]),
        ),
      S.divider(),
      S.documentTypeListItem("event").title("Events"),
      S.documentTypeListItem("film").title("Films"),
      S.documentTypeListItem("heroSlide").title("Hero slides"),
      S.documentTypeListItem("announcement").title("Announcements"),
      S.divider(),
      S.documentTypeListItem("person").title("Team"),
      S.documentTypeListItem("galleryImage").title("Gallery"),
      S.documentTypeListItem("memberNotice").title("Member notices"),
      S.divider(),
      S.listItem().title("Site settings").id("siteSettings").child(S.document().schemaType("siteSettings").documentId("siteSettings")),
    ]);

export default defineConfig({
  name: "naqaab",
  title: "Naqaab Studio",
  basePath: "/studio",
  projectId: projectId || "missing",
  dataset,
  plugins: [structureTool({ structure })],
  schema: {
    types: schemaTypes,
    // Singletons can't be created from "New document".
    templates: (templates) => templates.filter(({ schemaType }) => !singletonTypes.has(schemaType)),
  },
  document: {
    // Singletons can't be duplicated or deleted.
    actions: (input, { schemaType }) =>
      singletonTypes.has(schemaType) ? input.filter(({ action }) => action && ["publish", "discardChanges", "restore"].includes(action)) : input,
  },
});
