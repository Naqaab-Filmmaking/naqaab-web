import Image from "next/image";
import { briefOf, type Film } from "@/content/films";
import { cn } from "@/lib/cn";
import { FilmHover } from "./FilmHover";

export const posterSrc = (f: Film) =>
  f.poster ?? (f.youtubeId ? `https://i.ytimg.com/vi/${f.youtubeId}/hqdefault.jpg` : undefined);

/** Typographic poster for films without artwork yet. Sized from its own width, so it looks the same at every size. */
export function TypePoster({ film }: { film: Film }) {
  return (
    <div className="@container relative h-full w-full overflow-hidden bg-gradient-to-br from-ink-700 via-ink-850 to-ink-950">
      <Image src="/media/brand/mask.png" alt="" width={220} height={220} className="absolute -right-[18%] -top-[8%] w-full opacity-[0.07]" />
      <div className="absolute inset-x-0 bottom-0 flex flex-col p-[6cqw]">
        <span className="eyebrow mb-[3.5cqw] text-gold" style={{ fontSize: "max(9px, 5.2cqw)" }}>
          {film.origin}
        </span>
        <span className="type-wide display text-[11.5cqw]">{film.title}</span>
      </div>
    </div>
  );
}

export function PosterCard({ film, size = "md", priority = false }: { film: Film; size?: "md" | "lg"; priority?: boolean }) {
  const src = posterSrc(film);
  const sizes = "(max-width: 768px) 180px, 300px"; // the same for both, so the grown poster reuses the loaded file
  return (
    <FilmHover
      slug={film.slug}
      title={film.title}
      brief={briefOf(film)}
      art={src ? <Image src={src} alt="" fill loading="eager" decoding="sync" sizes={sizes} className="object-cover" /> : <TypePoster film={film} />}
      className={cn(
        "relative block aspect-[1/1.414] shrink-0 snap-start overflow-hidden rounded-xl bg-ink-800 shadow-lg shadow-black/30 ring-1 ring-white/6",
        size === "lg" ? "w-[260px] md:w-[300px]" : "w-[180px] md:w-[220px]",
      )}
    >
      {src ? <Image src={src} alt={`${film.title} poster`} fill priority={priority} sizes={sizes} className="object-cover" /> : <TypePoster film={film} />}
    </FilmHover>
  );
}
