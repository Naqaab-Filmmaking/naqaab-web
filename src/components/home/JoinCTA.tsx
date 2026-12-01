import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { ScrollZoom, Section, type Tone } from "./Section";

/** Closing call to action for guests: one clear action, repeated. */
export function JoinCTA({ tone }: { tone: Tone }) {
  return (
    <Section id="join" tone={tone}>
      <div className="gutter">
        <ScrollZoom>
          <div className="grain relative overflow-hidden rounded-[32px] border border-gold/30 bg-ink-900 px-7 py-16 md:px-16 md:py-24">
            <Image src="/media/brand/mask.png" alt="" width={520} height={520} className="pointer-events-none absolute -right-24 -top-16 opacity-[0.06]" />
            <p className="mb-5 text-[15px] font-bold text-gold">Join Naqaab</p>
            <h2 className="type-wide display max-w-4xl text-[clamp(2.6rem,7vw,6rem)]">
              The only way in is <span className="text-gold">recruitment.</span>
            </h2>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-300">
              Put your name on the waitlist and you’ll hear first when applications open. Writers, shooters, editors, actors, designers: every craft has a seat.
            </p>
            <Link
              href="/join"
              className="press sheen group mt-10 inline-flex items-center gap-3 rounded-full bg-gold px-8 py-4 text-lg font-bold text-ink-950 transition hover:bg-gold-soft"
            >
              Join the waitlist <ArrowRight className="transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </ScrollZoom>
      </div>
    </Section>
  );
}
