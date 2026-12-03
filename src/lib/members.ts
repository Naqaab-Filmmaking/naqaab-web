import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";

/**
 * The member database (tables: supabase/schema.sql). Supabase when configured; in development
 * without it, `.data/members.json`, which holds the same tables and is never committed.
 */
export type Account = { password_hash: string; must_change: boolean; failed_attempts: number; locked_until: string | null };
export type MemberRecord = { id: string; name: string; email: string; title: string; account?: Account };

const FILE = path.join(process.cwd(), ".data", "members.json");
const headers = (key: string) => ({ apikey: key, "Content-Type": "application/json" });

function remote(query: string) {
  const { SUPABASE_URL: url, SUPABASE_SECRET_KEY: key } = process.env;
  return url && key ? { url: `${url}/rest/v1/${query}`, headers: headers(key) } : null;
}

const readLocal = async (): Promise<Record<string, Record<string, unknown>[]>> =>
  process.env.NODE_ENV === "production" ? {} : JSON.parse(await fs.readFile(FILE, "utf8").catch(() => "{}"));

async function rows<T>(table: string, column: string, value: string): Promise<T[]> {
  const db = remote(`${table}?${column}=eq.${encodeURIComponent(value)}`);
  if (!db) return ((await readLocal())[table] ?? []).filter((r) => r[column] === value) as T[];
  const res = await fetch(db.url, { headers: db.headers, cache: "no-store" });
  if (!res.ok) throw new Error(`Reading ${table} failed (${res.status})`);
  return res.json();
}

/** An active member with this year's title, or null. */
export async function findMember(by: "id" | "email", value: string): Promise<MemberRecord | null> {
  const [m] = await rows<{ id: string; name: string; email: string; active: boolean }>("members", by, value);
  if (!m?.active) return null;
  const [terms, heads, [account]] = await Promise.all([
    rows<{ academic_year: string; committee: string; position: string | null }>("member_terms", "member_id", m.id),
    rows<{ academic_year: string; department: string }>("member_departments", "member_id", m.id),
    rows<Account>("member_accounts", "member_id", m.id),
  ]);
  const term = terms.sort((a, b) => b.academic_year.localeCompare(a.academic_year))[0];
  const departments = heads.filter((h) => h.academic_year === term?.academic_year).map((h) => h.department);
  const title = term?.position ?? (departments.length ? `Head, ${departments.join(" & ")}` : (term?.committee ?? "Member"));
  return { id: m.id, name: m.name, email: m.email, title, account };
}

export async function updateAccount(memberId: string, patch: Partial<Account>) {
  const db = remote(`member_accounts?member_id=eq.${encodeURIComponent(memberId)}`);
  if (db) {
    const res = await fetch(db.url, { method: "PATCH", headers: db.headers, body: JSON.stringify(patch) });
    if (!res.ok) throw new Error(`Updating the account failed (${res.status})`);
    return;
  }
  const data = await readLocal();
  const account = data.member_accounts?.find((a) => a.member_id === memberId);
  if (!account) throw new Error("No such account");
  Object.assign(account, patch);
  await fs.writeFile(FILE, JSON.stringify(data, null, 1));
}
