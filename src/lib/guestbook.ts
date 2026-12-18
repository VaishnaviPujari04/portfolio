import "server-only";
import { createHash } from "node:crypto";

export const NAME_MAX = 40;
export const MESSAGE_MAX = 120;
const SIG_MAX_CHARS = 80_000;
const SIG_MAX_SHAPES = 300;

/** Signature kept as plain numbers and path data, never as raw SVG. */
export type Signature = {
  w: number;
  h: number;
  p: string[];
  c: [number, number, number][];
};

export type GuestbookEntry = {
  id: string;
  name: string;
  message: string;
  signature: Signature | null;
  created_at: string;
};

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

export function guestbookConfigured() {
  return Boolean(SUPABASE_URL && SUPABASE_KEY);
}

// Only absolute move/line commands with plain decimal numbers.
const PATH_RE = /^M-?\d+(?:\.\d+)? -?\d+(?:\.\d+)?(?:L-?\d+(?:\.\d+)? -?\d+(?:\.\d+)?)*Z$/;
const NUM = "(-?\\d+(?:\\.\\d+)?)";

/**
 * Turns the SVG string from the signature pad into a Signature, or null if
 * anything in it is not a path or circle we produced ourselves.
 */
export function parseSignature(svg: unknown): Signature | null {
  if (typeof svg !== "string" || svg.length === 0 || svg.length > SIG_MAX_CHARS) {
    return null;
  }
  const head = svg.match(
    /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="0 0 (\d{1,4}) (\d{1,4})" fill="#[0-9a-fA-F]{6}">/
  );
  if (!(head && svg.endsWith("</svg>"))) return null;
  const w = Number(head[1]);
  const h = Number(head[2]);
  if (!(w > 0 && h > 0 && w <= 2000 && h <= 2000)) return null;

  let body = svg.slice(head[0].length, -"</svg>".length);
  const p: string[] = [];
  const c: [number, number, number][] = [];
  const circleRe = new RegExp(`^<circle cx="${NUM}" cy="${NUM}" r="${NUM}"/>`);
  while (body.length > 0) {
    if (p.length + c.length >= SIG_MAX_SHAPES) return null;
    const path = body.match(/^<path d="([^"]{1,20000})"\/>/);
    if (path) {
      if (!PATH_RE.test(path[1])) return null;
      p.push(path[1]);
      body = body.slice(path[0].length);
      continue;
    }
    const circle = body.match(circleRe);
    if (circle) {
      c.push([Number(circle[1]), Number(circle[2]), Number(circle[3])]);
      body = body.slice(circle[0].length);
      continue;
    }
    return null;
  }
  return p.length + c.length > 0 ? { w, h, p, c } : null;
}

/** Re-checks a stored signature before it is sent to browsers. */
function checkStored(sig: unknown): Signature | null {
  if (!sig || typeof sig !== "object") return null;
  const s = sig as Signature;
  if (!(Number.isFinite(s.w) && Number.isFinite(s.h))) return null;
  if (!(Array.isArray(s.p) && Array.isArray(s.c))) return null;
  if (!s.p.every((d) => typeof d === "string" && PATH_RE.test(d))) return null;
  if (!s.c.every((t) => Array.isArray(t) && t.length === 3 && t.every(Number.isFinite))) {
    return null;
  }
  return { w: s.w, h: s.h, p: s.p, c: s.c };
}

/** Collapses whitespace and drops control characters. */
export function cleanText(value: unknown, max: number) {
  if (typeof value !== "string") return "";
  return value
    .replace(/[\u0000-\u001f\u007f-\u009f​-‏‪-‮]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
}

export function hashIp(ip: string) {
  const salt = process.env.GUESTBOOK_SALT ?? SUPABASE_URL ?? "";
  return createHash("sha256").update(`${salt}:${ip}`).digest("hex");
}

async function rest(path: string, init: RequestInit = {}) {
  return fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    ...init,
    cache: "no-store",
    headers: {
      apikey: SUPABASE_KEY!,
      Authorization: `Bearer ${SUPABASE_KEY}`,
      "Content-Type": "application/json",
      ...init.headers,
    },
  });
}

const FIELDS = "id,name,message,signature,created_at";

export async function listEntries(limit = 50) {
  const res = await rest(
    `guestbook?select=${FIELDS}&approved=eq.true&order=created_at.desc&limit=${limit}`,
    { headers: { Prefer: "count=exact" } }
  );
  if (!res.ok) throw new Error(`guestbook list failed: ${res.status}`);
  const rows = (await res.json()) as GuestbookEntry[];
  const total = Number(res.headers.get("content-range")?.split("/")[1] ?? rows.length);
  return {
    total: Number.isFinite(total) ? total : rows.length,
    entries: rows.map((r) => ({ ...r, signature: checkStored(r.signature) })),
  };
}

/** True if this visitor already signed in the last `minutes`. */
export async function signedRecently(ipHash: string, minutes = 10) {
  const since = new Date(Date.now() - minutes * 60_000).toISOString();
  const res = await rest(
    `guestbook?select=id&ip_hash=eq.${ipHash}&created_at=gte.${encodeURIComponent(since)}&limit=1`
  );
  if (!res.ok) return false;
  return ((await res.json()) as unknown[]).length > 0;
}

export async function addEntry(entry: {
  name: string;
  message: string;
  signature: Signature | null;
  ipHash: string;
}) {
  const res = await rest("guestbook", {
    method: "POST",
    headers: { Prefer: "return=representation" },
    body: JSON.stringify({
      name: entry.name,
      message: entry.message,
      signature: entry.signature,
      ip_hash: entry.ipHash,
    }),
  });
  if (!res.ok) throw new Error(`guestbook insert failed: ${res.status}`);
  const [row] = (await res.json()) as GuestbookEntry[];
  return { ...row, signature: checkStored(row.signature) };
}
