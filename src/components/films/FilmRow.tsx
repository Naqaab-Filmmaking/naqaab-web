import { ChevronRight } from "lucide-react";
import { SplashLink } from "@/components/motion/Splash";
import type { Film } from "@/content/films";
import { PosterCard } from "./PosterCard";

/** Netflix-style row that peeks off the right edge and scrolls with snap. */
export function FilmRow({ title, films, href, size = "md" }: { title: string; films: Film[]; href?: string; size?: "md" | "lg" }) {
  if (!films.length) return null;
  return (
    <section className="space-y-4">
      <div className="flex items-end justify-between pr-5 md:pr-10 lg:pr-14">
        <h3 className="text-xl font-bold tracking-tight md:text-2xl">{title}</h3>
        {href && (
          <SplashLink href={href} className="group flex items-center gap-1 text-sm font-semibold text-gold">
            See all <ChevronRight size={16} className="transition-transform group-hover:translate-x-0.5" />
          </SplashLink>
        )}
      </div>
      <div className="no-scrollbar -my-4 flex snap-x snap-mandatory gap-4 overflow-x-auto py-4 pr-10">
        {films.map((f, i) => (
          <PosterCard key={f.slug} film={f} size={size} priority={i < 3} />
        ))}
      </div>
    </section>
  );
}
