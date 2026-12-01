/**
 * Member-only content for the member strip. Moves to Supabase/Sanity later.
 * Keep entries real: leave a list empty rather than inventing items.
 */
export type MemberNotice = { id: string; title: string; detail: string; when?: string; href?: string };

export const memberNotices: MemberNotice[] = [
  {
    id: "picks-soon",
    title: "NQ Picks is on its way",
    detail: "Ratings, reviews and the Weekly Pick open for members soon.",
    href: "/picks",
  },
];

/** Next club activity for members. Undefined = nothing scheduled yet. */
export const nextActivity: MemberNotice | undefined = undefined;
