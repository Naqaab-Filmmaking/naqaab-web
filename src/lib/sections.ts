/**
 * Home section order per audience (PRD Changes v1.1, F1).
 * The left rail reads the same list, so order changes in one place.
 */
export type SectionId = "hero" | "productions" | "collective" | "events" | "picks" | "gallery" | "team" | "join";

export type Role = "guest" | "member";

const GUEST: SectionId[] = ["hero", "productions", "collective", "events", "picks", "gallery", "team", "join"];
const MEMBER: SectionId[] = ["hero", "productions", "collective", "events", "gallery", "team"];

export const homeSections = (role: Role) => (role === "member" ? MEMBER : GUEST);

/**
 * Left rail = the sections of Home only (PRD Changes v1.2). NQ Picks lives in the top toggle,
 * Explore Movies in the top bar, and Join / Member login in the profile menu.
 */
export type RailItem = {
  id: SectionId;
  label: string;
  /** Where the item goes when you are not on Home. */
  href: string;
  /** Section it scrolls to on Home. */
  section: SectionId;
};

export const railItems: RailItem[] = [
  { id: "hero", label: "Home", href: "/", section: "hero" },
  { id: "productions", label: "Our films", href: "/#productions", section: "productions" },
  { id: "collective", label: "Collective", href: "/#collective", section: "collective" },
  { id: "events", label: "Events", href: "/#events", section: "events" },
  { id: "gallery", label: "Gallery", href: "/#gallery", section: "gallery" },
  { id: "team", label: "Team", href: "/#team", section: "team" },
];
