import { Play } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { directorsOf, type Film } from "@/content/films";
import { cn } from "@/lib/cn";

export const posterSrc = (f: Film) =>
  f.poster ?? (f.youtubeId ? `https://i.ytimg.com/vi/${f.youtubeId}/hqdefault.jpg` : undefined);

/** Typographic poster for films without artwork yet. */
export function TypePoster({ film, className }: { film: Film; className?: string }) {
  return (
    <div className={cn("relative flex h-full w-full flex-col justify-end overflow-hidden bg-gradient-to-br from-ink-700 via-ink-850 to-ink-950 p-4", className)}>
      <Image src="/media/brand/mask.png" alt="" width={220} height={220} className="absolute -right-10 -top-6 opacity-[0.07]" />
      <span className="eyebrow mb-2 text-gold">{film.origin}</span>
      <span className="type-wide display text-[clamp(1.4rem,3vw,2.2rem)]">{film.title}</span>
    </div>
  );
}

export function PosterCard({ film, size = "md", priority = false }: { film: Film; size?: "md" | "lg"; priority?: boolean }) {
  const src = posterSrc(film);
  const directors = directorsOf(film);
  return (
    <Link
      href={`/movies/${film.slug}`}
      className={cn(
        "group relative block shrink-0 snap-start overflow-hidden rounded-xl bg-ink-800 shadow-lg shadow-black/30 ring-1 ring-white/6",
        "transition-[transform,box-shadow] duration-500 ease-[var(--ease-cinema)] hover:-translate-y-2 hover:shadow-2xl hover:shadow-black/60 hover:ring-gold/50",
        size === "lg" ? "aspect-[1/1.414] w-[260px] md:w-[300px]" : "aspect-[1/1.414] w-[180px] md:w-[220px]",
      )}
    >
      {src ? (
        <Image
          src={src}
          alt={`${film.title} poster`}
          fill
          priority={priority}
          sizes="(max-width: 768px) 180px, 300px"
          className="object-cover transition-transform duration-700 ease-[var(--ease-cinema)] group-hover:scale-105"
        />
      ) : (
        <TypePoster film={film} />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/40 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
      <div className="absolute inset-x-0 bottom-0 translate-y-3 p-4 opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
        <div className="mb-2 flex items-center gap-2">
          <span className="grid size-9 place-items-center rounded-full bg-paper text-ink-950">
            <Play size={15} fill="currentColor" className="ml-0.5" />
          </span>
          <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-gold">
            {film.youtubeId ? "Watch now" : "Details"}
          </span>
        </div>
        <p className="text-lg font-extrabold leading-tight">{film.title}</p>
        {directors.length > 0 && <p className="mt-0.5 truncate text-xs text-ink-300">by {directors.join(" & ")}</p>}
      </div>
    </Link>
  );
}
