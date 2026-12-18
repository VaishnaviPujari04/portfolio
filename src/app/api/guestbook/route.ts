import { connection, type NextRequest } from "next/server";
import {
  addEntry,
  cleanText,
  guestbookConfigured,
  hashIp,
  listEntries,
  MESSAGE_MAX,
  NAME_MAX,
  parseSignature,
  signedRecently,
} from "@/lib/guestbook";

export async function GET() {
  await connection();
  if (!guestbookConfigured()) {
    return Response.json({ configured: false, total: 0, entries: [] });
  }
  try {
    const { total, entries } = await listEntries();
    return Response.json({ configured: true, total, entries });
  } catch {
    return Response.json({ error: "Couldn't load signatures." }, { status: 502 });
  }
}

export async function POST(req: NextRequest) {
  if (!guestbookConfigured()) {
    return Response.json({ error: "Guestbook isn't set up yet." }, { status: 503 });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }

  // Honeypot: real visitors never fill this hidden field.
  if (typeof body.website === "string" && body.website.length > 0) {
    return Response.json({ ok: true }, { status: 202 });
  }

  const name = cleanText(body.name, NAME_MAX);
  const message = cleanText(body.message, MESSAGE_MAX);
  const signature = body.signature == null ? null : parseSignature(body.signature);

  if (!name) {
    return Response.json({ error: "Please add your name." }, { status: 400 });
  }
  if (body.signature != null && !signature) {
    return Response.json({ error: "That signature couldn't be read. Try clearing it and signing again." }, { status: 400 });
  }
  if (!(message || signature)) {
    return Response.json({ error: "Leave a message or a signature." }, { status: 400 });
  }

  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "unknown";
  const ipHash = hashIp(ip);

  try {
    if (await signedRecently(ipHash)) {
      return Response.json(
        { error: "You've signed recently. Thanks! Try again in a few minutes." },
        { status: 429 }
      );
    }
    const entry = await addEntry({ name, message, signature, ipHash });
    return Response.json({ entry }, { status: 201 });
  } catch {
    return Response.json({ error: "Couldn't save your signature. Please try again." }, { status: 502 });
  }
}
