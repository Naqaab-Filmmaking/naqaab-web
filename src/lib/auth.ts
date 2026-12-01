import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { connection } from "next/server";

/**
 * Member sessions.
 *
 * DEMO MODE: until Supabase Auth is connected (see BUILDSHEET.md), members are read
 * from DEMO_MEMBERS below and sessions are HMAC-signed cookies. Demo login is
 * refused in production unless ALLOW_DEMO_LOGIN=true is set explicitly.
 */

export type Member = {
  id: string;
  name: string;
  email: string;
  department: string;
  role: "member" | "editor" | "admin";
};

type DemoMember = Member & { password: string };

const DEMO_MEMBERS: DemoMember[] = [
  {
    id: "demo-president",
    name: "Tharun Adithyan",
    email: "president@naqaab.demo",
    department: "Board",
    role: "admin",
    password: "naqaab-demo",
  },
  {
    id: "demo-member",
    name: "Demo Member",
    email: "member@naqaab.demo",
    department: "Cinematography",
    role: "member",
    password: "naqaab-demo",
  },
];

export const SESSION_COOKIE = "nq_session";
const SESSION_DAYS = 14;

export const demoLoginEnabled = () =>
  process.env.NODE_ENV !== "production" || process.env.ALLOW_DEMO_LOGIN === "true";

const secret = () => {
  const s = process.env.AUTH_SECRET;
  if (s && s.length >= 32) return s;
  if (process.env.NODE_ENV === "production") throw new Error("AUTH_SECRET (32+ chars) is required in production");
  return "dev-only-secret-change-me-dev-only-secret";
};

const sign = (payload: string) => createHmac("sha256", secret()).update(payload).digest("base64url");

export function encodeSession(memberId: string) {
  const body = Buffer.from(JSON.stringify({ id: memberId, exp: Date.now() + SESSION_DAYS * 864e5 })).toString("base64url");
  return `${body}.${sign(body)}`;
}

function decodeSession(token: string | undefined): string | null {
  if (!token) return null;
  const [body, sig] = token.split(".");
  if (!body || !sig) return null;
  const expected = Buffer.from(sign(body));
  const given = Buffer.from(sig);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  try {
    const { id, exp } = JSON.parse(Buffer.from(body, "base64url").toString()) as { id: string; exp: number };
    return exp > Date.now() ? id : null;
  } catch {
    return null;
  }
}

const publicMember = (d: DemoMember): Member => ({ id: d.id, name: d.name, email: d.email, department: d.department, role: d.role });

export async function getMember(): Promise<Member | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  await connection(); // session expiry is checked against the current time, at request time
  const id = decodeSession(token);
  const m = id ? DEMO_MEMBERS.find((d) => d.id === id) : undefined;
  return m ? publicMember(m) : null;
}

export function verifyDemoCredentials(email: string, password: string): Member | null {
  if (!demoLoginEnabled()) return null;
  const m = DEMO_MEMBERS.find((d) => d.email.toLowerCase() === email.trim().toLowerCase());
  if (!m) return null;
  const a = Buffer.from(m.password);
  const b = Buffer.from(password);
  return a.length === b.length && timingSafeEqual(a, b) ? publicMember(m) : null;
}

export const sessionCookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: SESSION_DAYS * 86400,
};
