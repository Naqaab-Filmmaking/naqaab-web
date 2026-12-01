import { revalidateTag } from "next/cache";
import type { NextRequest } from "next/server";
import { parseBody } from "next-sanity/webhook";

/**
 * Sanity publish webhook → instant site update (Naqaab Studio, Phase B6).
 *
 * Sanity project → API → Webhooks:
 *   URL        https://<domain>/api/revalidate
 *   Trigger    Create, Update, Delete
 *   Projection {_type}
 *   Secret     the value of SANITY_REVALIDATE_SECRET
 *
 * Every getter in src/lib/cms.ts is tagged with its document type, so revalidating the
 * type refreshes exactly the pages that use it (stale-while-revalidate with the "max" profile).
 */
export async function POST(req: NextRequest) {
  const secret = process.env.SANITY_REVALIDATE_SECRET;
  if (!secret) return Response.json({ ok: false, message: "SANITY_REVALIDATE_SECRET is not set" }, { status: 500 });

  try {
    const { isValidSignature, body } = await parseBody<{ _type?: string }>(req, secret, true);
    if (!isValidSignature) return Response.json({ ok: false, message: "Invalid signature" }, { status: 401 });
    if (!body?._type) return Response.json({ ok: false, message: "Missing _type in webhook projection" }, { status: 400 });

    revalidateTag(body._type, "max");
    return Response.json({ ok: true, revalidated: body._type });
  } catch (err) {
    console.error("[revalidate]", err);
    return Response.json({ ok: false, message: "Could not process the webhook" }, { status: 500 });
  }
}
