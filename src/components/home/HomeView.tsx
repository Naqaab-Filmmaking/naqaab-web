import { getMember } from "@/lib/auth";
import { homeSections, type Role, type SectionId } from "@/lib/sections";
import { slidesFor } from "@/content/slides";
import { getEvents, getFilms, getGallery, getMemberNotices, getSiteSettings, getSlides, getTeam } from "@/lib/cms";
import { Collective } from "./Collective";
import { Events } from "./Events";
import { Gallery } from "./Gallery";
import { HeroCarousel } from "./HeroCarousel";
import { JoinCTA } from "./JoinCTA";
import { MemberStrip } from "./MemberStrip";
import { PicksTeaser } from "./PicksTeaser";
import { Productions } from "./Productions";
import { Team } from "./Team";
import type { Tone } from "./Section";

/**
 * Surfaces alternate down the page (base → alt → base …), Apple-style, so sections read
 * as distinct without numbers or rules. Picks is always "paper"; the section after it
 * restarts on the base surface.
 */
function toneMap(order: SectionId[]): Record<SectionId, Tone> {
  const out = {} as Record<SectionId, Tone>;
  let next: Tone = "base";
  for (const id of order) {
    if (id === "hero") continue;
    if (id === "picks") {
      out[id] = "paper";
      next = "base";
      continue;
    }
    out[id] = next;
    next = next === "base" ? "alt" : "base";
  }
  return out;
}

/** Renders Home in the order defined for each audience (lib/sections.ts). */
export async function HomeView({ role, memberName }: { role: Role; memberName?: string }) {
  // Every read is cached and tagged in lib/cms, so this costs nothing after the first render.
  const [slides, films, events, settings, gallery, team, member] = await Promise.all([
    getSlides(),
    getFilms(),
    getEvents(),
    getSiteSettings(),
    getGallery(),
    getTeam(),
    role === "member" ? getMemberNotices() : null,
  ]);
  const order = homeSections(role);
  const tone = toneMap(order);
  const guest = role === "guest";

  const render: Record<SectionId, () => React.ReactNode> = {
    hero: () => (
      <div key="hero" data-hero>
        <HeroCarousel slides={slidesFor(role, slides)} memberName={memberName} />
        {!guest && member && <MemberStrip notices={member.notices} next={member.next} />}
      </div>
    ),
    productions: () => <Productions key="productions" tone={tone.productions} films={films} compact={!guest} />,
    collective: () => <Collective key="collective" tone={tone.collective} guest={guest} collective={settings.collective} />,
    events: () => <Events key="events" tone={tone.events} events={events} />,
    picks: () => <PicksTeaser key="picks" />,
    gallery: () => <Gallery key="gallery" tone={tone.gallery} photos={gallery} />,
    team: () => <Team key="team" tone={tone.team} team={team} guest={guest} />,
    join: () => <JoinCTA key="join" tone={tone.join} />,
  };

  return <main>{order.map((id) => render[id]())}</main>;
}

/** Request-time: picks the member or guest flow from the session cookie. */
export async function HomeForSession() {
  const member = await getMember();
  return member ? <HomeView role="member" memberName={member.name} /> : <HomeView role="guest" />;
}
