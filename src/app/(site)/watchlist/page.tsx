import type { Metadata } from "next";
import { WatchlistView } from "@/components/films/WatchlistView";
import { getFilms } from "@/lib/cms";

export const metadata: Metadata = { title: "Watchlist", robots: { index: false } };

export default async function WatchlistPage() {
  return (
    <main className="gutter min-h-[70vh] pb-28 pt-8 md:pt-12">
      <h1 className="headline">Your watchlist</h1>
      <WatchlistView films={await getFilms()} />
    </main>
  );
}
