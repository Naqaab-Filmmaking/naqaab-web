import { saveWaitlist, validateWaitlist } from "@/lib/waitlist";

export async function POST(request: Request) {
  let raw: Record<string, unknown>;
  try {
    raw = await request.json();
  } catch {
    return Response.json({ ok: false, message: "Send the form as JSON." }, { status: 400 });
  }

  // Simple bot trap: real people never fill the hidden "website" field.
  if (typeof raw.website === "string" && raw.website.length > 0) return Response.json({ ok: true });

  const result = validateWaitlist(raw);
  if (!result.ok) return Response.json({ ok: false, errors: result.errors }, { status: 422 });

  try {
    await saveWaitlist(result.value);
    return Response.json({ ok: true });
  } catch (e) {
    console.error("[waitlist]", e);
    return Response.json({ ok: false, message: "We couldn't save that just now. Please try again in a minute." }, { status: 503 });
  }
}
