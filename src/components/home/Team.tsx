import { ArrowRight } from "lucide-react";
import Link from "next/link";
import type { Person } from "@/content/people";
import { BoardCarousel } from "./BoardCarousel";
import { Section, SectionHeading, type Tone } from "./Section";

export function Team({ tone, team, guest }: { tone: Tone; team: Person[]; guest: boolean }) {
  return (
    <Section id="team" tone={tone}>
      <div className="gutter">
        <SectionHeading
          tone={tone}
          eyebrow="The team"
          title="The people behind the mask."
          sub="The board that runs Naqaab."
          aside={
            !guest && (
              <Link href="/members" className="group inline-flex items-center gap-2 font-semibold text-gold">
                View all members <ArrowRight size={18} className="nudge" />
              </Link>
            )
          }
        />
        <BoardCarousel people={team} />
      </div>
    </Section>
  );
}
