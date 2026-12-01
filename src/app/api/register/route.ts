import { parseRegistration, saveRegistration, ticketCode } from "@/lib/registrations";

export async function POST(request: Request) {
  let raw: Record<string, unknown>;
  try {
    raw = await request.json();
  } catch {
    return Response.json({ ok: false, message: "Send the form as JSON." }, { status: 400 });
  }
  if (typeof raw.website === "string" && raw.website) return Response.json({ ok: true, code: ticketCode() });

  const { value, errors, ok } = await parseRegistration(raw);
  if (!ok) return Response.json({ ok: false, errors }, { status: 422 });

  try {
    const code = await saveRegistration({ ...value, code: ticketCode() });
    return Response.json({ ok: true, code });
  } catch (e) {
    console.error("[register]", e);
    return Response.json({ ok: false, message: "We couldn't save that just now. Try again in a minute." }, { status: 503 });
  }
}
