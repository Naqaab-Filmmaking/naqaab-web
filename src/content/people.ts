/**
 * Team shown on Home. Partial list: only people confirmed in club records.
 * Add the full 2026–27 board here (name, role, optional photo under /public/media/team).
 */
export type Person = { name: string; role: string; photo?: string };

export const team: Person[] = [
  { name: "Tharun Adithyan", role: "President" },
  { name: "Mr. Devicharan R", role: "Faculty Advisor" },
  { name: "Aryan", role: "10DFC 2026 Coordinator" },
  { name: "Kiah", role: "10DFC 2026 Coordinator" },
];

export const initials = (name: string) =>
  name
    .replace(/^(mr|ms|dr)\.?\s+/i, "")
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
