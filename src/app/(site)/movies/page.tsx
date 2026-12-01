import type { Metadata } from "next";
import { Suspense } from "react";
import { ExploreView, ExploreWithParams, type ExploreRow } from "@/components/films/ExploreClient";
import { bestOfNaqaab, filmsByOrigin, latestFilms } from "@/content/films";
import { getFilms } from "@/lib/cms";

export const metadata: Metadata = {
  title: "Explore Movies",
  description: "Search and watch short films made by Naqaab Filmmaking, MIT Manipal.",
};

const slugs = (list: { slug: string }[]) => list.map((f) => f.slug);

/** Explore: search-first, Netflix rows underneath (PRD Changes v1.7). */
export default async function MoviesPage() {
  const films = await getFilms();
  const rows: ExploreRow[] = [
    { title: "Best of Naqaab", slugs: slugs(bestOfNaqaab(films)), size: "lg" },
    { title: "Latest", slugs: slugs(latestFilms(films)) },
    { title: "Naqaab Originals", slugs: slugs(filmsByOrigin("Naqaab Original", films)) },
    { title: "10DFC 2026", slugs: slugs(filmsByOrigin("10DFC 2026", films)) },
  ];
  return (
    <main className="pb-28">
      <h1 className="sr-only">Explore Naqaab films</h1>
      <Suspense fallback={<ExploreView films={films} rows={rows} />}>
        <ExploreWithParams films={films} rows={rows} />
      </Suspense>
    </main>
  );
}
