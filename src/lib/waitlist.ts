import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";

/** Recruitment waitlist (PRD Changes v1.1, F3). */

export const CRAFTS = [
  "Writing",
  "Direction",
  "Cinematography",
  "Editing",
  "Sound",
  "Acting",
  "Production design",
  "Publicity & design",
] as const;

export type WaitlistInput = {
  name: string;
  email: string;
  phone?: string;
  college: string;
  year: string;
  crafts: string[];
  heardFrom?: string;
  consent: boolean;
};

export type WaitlistResult = { ok: true; value: WaitlistInput } | { ok: false; errors: Partial<Record<keyof WaitlistInput, string>> };

const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");

/**
 * Turn raw form data into a clean entry, or explain what is wrong.
 * Each error message is shown under its field, so write it for the student filling the form.
 */
export function validateWaitlist(raw: Record<string, unknown>): WaitlistResult {
  const value: WaitlistInput = {
    name: str(raw.name),
    email: str(raw.email).toLowerCase(),
    phone: str(raw.phone) || undefined,
    college: str(raw.college),
    year: str(raw.year),
    crafts: Array.isArray(raw.crafts) ? raw.crafts.map(str).filter((c) => (CRAFTS as readonly string[]).includes(c)) : [],
    heardFrom: str(raw.heardFrom) || undefined,
    consent: raw.consent === true,
  };
  const errors: Partial<Record<keyof WaitlistInput, string>> = {};

  // TODO(human): decide the rules for a valid waitlist entry and fill `errors`.

  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, value };
}

/**
 * Storage. With SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY set, entries are upserted into
 * the `waitlist` table (one row per email). In development without Supabase, entries go
 * to .data/waitlist.json so the flow can be tested end to end.
 */
export async function saveWaitlist(entry: WaitlistInput): Promise<{ stored: "supabase" | "local" }> {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const row = { ...entry, crafts: entry.crafts, updated_at: new Date().toISOString() };

  if (url && key) {
    const { heardFrom, ...columns } = row; // columns: supabase/schema.sql
    const res = await fetch(`${url}/rest/v1/waitlist?on_conflict=email`, {
      method: "POST",
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
        Prefer: "resolution=merge-duplicates,return=minimal",
      },
      body: JSON.stringify({ ...columns, heard_from: heardFrom }),
    });
    if (!res.ok) throw new Error(`Waitlist insert failed (${res.status})`);
    return { stored: "supabase" };
  }

  if (process.env.NODE_ENV === "production") throw new Error("Waitlist storage is not configured");

  const file = path.join(process.cwd(), ".data", "waitlist.json");
  await fs.mkdir(path.dirname(file), { recursive: true });
  const list: Array<typeof row> = JSON.parse(await fs.readFile(file, "utf8").catch(() => "[]"));
  const i = list.findIndex((r) => r.email === row.email);
  if (i >= 0) list[i] = row;
  else list.push(row);
  await fs.writeFile(file, JSON.stringify(list, null, 2));
  return { stored: "local" };
}
