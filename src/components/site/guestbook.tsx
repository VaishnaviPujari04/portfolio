"use client";

import { animate, stagger } from "animejs";
import { Loader2, PenLine } from "lucide-react";
import { type FormEvent, useCallback, useEffect, useRef, useState } from "react";
import SignaturePad from "@/components/kokonutui/signature-pad";
import { FloatingInput } from "@/components/watermelon/floating-input";
import { SectionHeading } from "./section-heading";

type Signature = { w: number; h: number; p: string[]; c: [number, number, number][] };
type Entry = {
  id: string;
  name: string;
  message: string;
  signature: Signature | null;
  created_at: string;
};

const MESSAGE_MAX = 120;

function SignatureImage({ sig, className }: { sig: Signature; className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="currentColor"
      preserveAspectRatio="xMinYMid meet"
      viewBox={`0 0 ${sig.w} ${sig.h}`}
    >
      {sig.p.map((d, i) => (
        <path d={d} key={`p${i}`} />
      ))}
      {sig.c.map(([cx, cy, r], i) => (
        <circle cx={cx} cy={cy} key={`c${i}`} r={r} />
      ))}
    </svg>
  );
}

function timeAgo(iso: string) {
  const s = Math.max(0, (Date.now() - Date.parse(iso)) / 1000);
  if (s < 60) return "just now";
  const units: [number, string][] = [
    [60, "m"],
    [3600, "h"],
    [86400, "d"],
    [2592000, "mo"],
    [31536000, "y"],
  ];
  let label = "";
  for (const [size, unit] of units) {
    if (s >= size) label = `${Math.floor(s / size)}${unit} ago`;
  }
  return label;
}

export function Guestbook({ setupHint }: { setupHint: boolean }) {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [total, setTotal] = useState(0);
  const [state, setState] = useState<"loading" | "ready" | "offline" | "error">("loading");
  const [message, setMessage] = useState("");
  const [signature, setSignature] = useState<string | null>(null);
  const [padKey, setPadKey] = useState(0);
  const [sending, setSending] = useState(false);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const animateNew = useRef<"all" | "first" | null>(null);

  useEffect(() => {
    let alive = true;
    fetch("/api/guestbook")
      .then((r) => r.json())
      .then((d: { configured?: boolean; total?: number; entries?: Entry[]; error?: string }) => {
        if (!alive) return;
        if (d.configured === false) return setState("offline");
        if (d.error) return setState("error");
        animateNew.current = "all";
        setEntries(d.entries ?? []);
        setTotal(d.total ?? 0);
        setState("ready");
      })
      .catch(() => alive && setState("error"));
    return () => {
      alive = false;
    };
  }, []);

  // anime.js: entries slide in when loaded, and a new signature drops in on top.
  useEffect(() => {
    const list = listRef.current;
    const mode = animateNew.current;
    animateNew.current = null;
    if (!(list && mode)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const items = list.querySelectorAll<HTMLElement>("[data-entry]");
    if (mode === "all") {
      animate(items, {
        opacity: [0, 1],
        translateX: [-10, 0],
        duration: 500,
        delay: stagger(45),
        ease: "outQuad",
      });
    } else if (items[0]) {
      animate(items[0], {
        opacity: [0, 1],
        translateY: [-16, 0],
        scale: [0.97, 1],
        backgroundColor: ["rgba(166,242,139,0.12)", "rgba(166,242,139,0)"],
        duration: 1200,
        ease: "outExpo",
      });
    }
  }, [entries]);

  const onSignature = useCallback((svg: string | null) => setSignature(svg), []);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    setSending(true);
    setNote(null);
    try {
      const res = await fetch("/api/guestbook", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.get("name"),
          message,
          signature,
          website: data.get("website"),
        }),
      });
      const json = (await res.json()) as { entry?: Entry; error?: string };
      if (!res.ok || !json.entry) {
        setNote({ ok: false, text: json.error ?? "Something went wrong." });
        return;
      }
      animateNew.current = "first";
      setEntries((list) => [json.entry!, ...list]);
      setTotal((t) => t + 1);
      form.reset();
      setMessage("");
      setSignature(null);
      setPadKey((k) => k + 1);
      setNote({ ok: true, text: "Signed. Thanks for stopping by!" });
    } catch {
      setNote({ ok: false, text: "Network error. Please try again." });
    } finally {
      setSending(false);
    }
  }

  const disabled = state === "offline" || state === "error";

  return (
    <section className="mx-auto max-w-6xl px-5 py-20 sm:px-8" id="guestbook">
      <SectionHeading
        intro="Recruiter, fellow developer or just passing through: leave your name, a line and a signature."
        path="guestbook"
        title="Sign the guestbook"
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
        <form
          className="rounded-xl border border-border bg-card p-6"
          data-reveal
          onSubmit={onSubmit}
        >
          <p className="mb-6 font-mono text-[12px] text-muted-foreground">$ guestbook --sign</p>
          <FloatingInput
            autoComplete="name"
            disabled={disabled}
            key={padKey}
            label="Your name"
            maxLength={40}
            name="name"
            required
          />
          <div className="relative mt-5">
            <textarea
              className="peer min-h-20 w-full resize-none rounded-lg border border-border bg-input px-4 py-3 outline-none transition-colors focus:border-primary disabled:opacity-60"
              disabled={disabled}
              maxLength={MESSAGE_MAX}
              name="message"
              onChange={(e) => setMessage(e.target.value)}
              placeholder=" "
              rows={2}
              value={message}
            />
            <label className="pointer-events-none absolute top-3 left-4 text-muted-foreground transition-all duration-200 peer-focus:-top-2.5 peer-focus:left-3 peer-focus:bg-background peer-focus:px-1 peer-focus:text-primary peer-focus:text-xs peer-[:not(:placeholder-shown)]:-top-2.5 peer-[:not(:placeholder-shown)]:left-3 peer-[:not(:placeholder-shown)]:bg-background peer-[:not(:placeholder-shown)]:px-1 peer-[:not(:placeholder-shown)]:text-xs">
              A short message (optional)
            </label>
            <span className="absolute right-3 bottom-3 font-mono text-[10.5px] text-zinc-500">
              {message.length}/{MESSAGE_MAX}
            </span>
          </div>

          <div className={disabled ? "pointer-events-none mt-5 opacity-60" : "mt-5"}>
            <SignaturePad
              className="max-w-none rounded-lg border-border bg-background dark:border-border dark:bg-background"
              key={padKey}
              label="Your signature"
              onChange={onSignature}
            />
          </div>

          {/* Honeypot for bots. */}
          <input
            aria-hidden="true"
            autoComplete="off"
            className="hidden"
            name="website"
            tabIndex={-1}
          />

          <div className="mt-6 flex flex-wrap items-center gap-4">
            <button
              className="inline-flex h-11 items-center gap-2 rounded-lg bg-signal px-5 font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
              disabled={disabled || sending}
              type="submit"
            >
              {sending ? <Loader2 className="size-4 animate-spin" /> : <PenLine className="size-4" />}
              Sign
            </button>
            {note ? (
              <p aria-live="polite" className={note.ok ? "text-signal text-sm" : "text-destructive text-sm"}>
                {note.text}
              </p>
            ) : null}
          </div>
          {state === "offline" && setupHint ? (
            <p className="mt-4 rounded-md border border-warn/30 bg-warn/10 px-3 py-2 font-mono text-[11.5px] text-warn">
              dev only: set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local and run
              supabase/guestbook.sql to turn the guestbook on.
            </p>
          ) : null}
        </form>

        <div className="flex flex-col overflow-hidden rounded-xl border border-border bg-card" data-reveal data-reveal-delay={100}>
          <div className="flex items-center justify-between border-border border-b px-5 py-3 font-mono text-[12px] text-muted-foreground">
            <span className="inline-flex items-center gap-2">
              <span className="pulse-dot size-1.5 rounded-full bg-signal" />
              tail -f guestbook.log
            </span>
            <span className="text-foreground tabular-nums">
              {String(total).padStart(3, "0")} signature{total === 1 ? "" : "s"}
            </span>
          </div>

          {state === "loading" ? (
            <div className="grid flex-1 place-items-center p-10 font-mono text-[12px] text-muted-foreground">
              <span className="inline-flex items-center gap-2">
                <Loader2 className="size-3.5 animate-spin" /> streaming…
              </span>
            </div>
          ) : state !== "ready" ? (
            <div className="grid flex-1 place-items-center p-10 text-center font-mono text-[12px] text-muted-foreground">
              {state === "offline" ? "guestbook opens soon" : "couldn't reach the guestbook right now"}
            </div>
          ) : entries.length === 0 ? (
            <div className="grid flex-1 place-items-center p-10 text-center">
              <div>
                <p className="font-medium">No signatures yet</p>
                <p className="mt-1 text-muted-foreground text-sm">Be the first to sign.</p>
              </div>
            </div>
          ) : (
            <ul className="max-h-[520px] flex-1 divide-y divide-border overflow-y-auto" ref={listRef}>
              {entries.map((e) => (
                <li className="flex items-center gap-4 px-5 py-3.5" data-entry key={e.id}>
                  <div className="min-w-0 flex-1">
                    <p className="flex items-baseline gap-2">
                      <span className="truncate font-medium">{e.name}</span>
                      <span className="shrink-0 font-mono text-[11px] text-zinc-500">
                        {timeAgo(e.created_at)}
                      </span>
                    </p>
                    {e.message ? (
                      <p className="mt-0.5 break-words text-[14px] text-zinc-300">{e.message}</p>
                    ) : null}
                  </div>
                  {e.signature ? (
                    <SignatureImage
                      className="h-12 w-28 shrink-0 text-zinc-200"
                      sig={e.signature}
                    />
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
