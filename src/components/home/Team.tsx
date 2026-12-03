import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Stagger, StaggerItem } from "@/components/motion/Reveal";
import { initials, type Person } from "@/content/people";
import { Section, SectionHeading, type Tone } from "./Section";

export function Team({ tone, team, guest }: { tone: Tone; team: Person[]; guest: boolean }) {
  return (
    <Section id="team" tone={tone}>
      <div className="gutter">
        <SectionHeading
          tone={tone}
          eyebrow="The team"
          title="The people behind the mask."
          sub="The board and coordinators who run Naqaab."
          aside={
            !guest && (
              <Link href="/members" className="group inline-flex items-center gap-2 font-semibold text-gold">
                View all members <ArrowRight size={18} className="nudge" />
              </Link>
            )
          }
        />
        <Stagger className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
          {team.map((p) => (
            <StaggerItem key={p.name} className="group rounded-3xl border border-white/8 bg-white/[0.035] p-6 transition-colors duration-500 hover:border-gold/40">
              <div className="relative mb-6 aspect-square overflow-hidden rounded-2xl bg-gradient-to-br from-ink-700 to-ink-900">
                {p.photo ? (
                  <Image src={p.photo} alt={p.name} fill sizes="240px" className="object-cover" />
                ) : (
                  <span className="type-wide absolute inset-0 grid place-items-center text-5xl font-black text-ink-400 transition-colors duration-500 group-hover:text-gold">
                    {initials(p.name)}
                  </span>
                )}
              </div>
              <p className="text-lg font-extrabold leading-tight">{p.name}</p>
              <p className="mt-1 text-sm text-ink-400">{p.role}</p>
            </StaggerItem>
          ))}
          <StaggerItem className="flex flex-col justify-end rounded-3xl border border-dashed border-white/15 p-6">
            <p className="type-wide text-4xl font-black text-gold">+</p>
            <p className="mt-3 text-lg font-extrabold">And the rest of the club</p>
            <p className="mt-1 text-sm text-ink-400">Filmmakers across every craft.</p>
          </StaggerItem>
        </Stagger>
      </div>
    </Section>
  );
}
