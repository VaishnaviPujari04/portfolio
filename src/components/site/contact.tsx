"use client";

import {
  ArrowUpRight,
  Check,
  FileText,
  Loader2,
  Mail,
  Send,
} from "lucide-react";
import { Github, Linkedin, Medium } from "./brand-icons";
import { type FormEvent, useEffect, useState } from "react";
import CopyConfirm from "@/components/watermelon/copy-confirm";
import { FloatingInput } from "@/components/watermelon/floating-input";
import { freelance, profile } from "@/lib/data";
import { cn } from "@/lib/utils";
import { SectionHeading } from "./section-heading";

type Status = { kind: "idle" | "sending" | "sent" | "error"; note?: string };

const TOPICS = {
  hiring: "Job opportunity",
  freelance: "Freelance project",
  other: "Something else",
} as const;
type Topic = keyof typeof TOPICS;
const isTopic = (v: string | undefined): v is Topic => !!v && v in TOPICS;

/**
 * Sends through Web3Forms when NEXT_PUBLIC_WEB3FORMS_KEY is set (free key
 * from web3forms.com). Without a key it opens the visitor's mail app with
 * the message filled in, so the form always works.
 */
const WEB3FORMS_KEY = process.env.NEXT_PUBLIC_WEB3FORMS_KEY;

export function Contact() {
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [message, setMessage] = useState("");
  // Bumped after a send so the floating-label inputs remount empty.
  const [formKey, setFormKey] = useState(0);
  const [topic, setTopic] = useState<Topic>("hiring");

  // Buttons elsewhere on the page (e.g. "Start a project") carry
  // data-contact-topic, so the form arrives with the right topic selected.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const el = (e.target as Element).closest?.<HTMLElement>("[data-contact-topic]");
      const value = el?.dataset.contactTopic;
      if (isTopic(value)) setTopic(value);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("name") ?? "");
    const email = String(data.get("email") ?? "");
    const subject = `${TOPICS[topic]}: ${String(data.get("subject") ?? "") || `hello from ${name}`}`;
    const body = String(data.get("message") ?? "");

    if (!WEB3FORMS_KEY) {
      const href = `mailto:${profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(`${body}\n\n— ${name} (${email})`)}`;
      window.location.href = href;
      setStatus({ kind: "sent", note: "Your mail app should open with the message ready to send." });
      return;
    }

    setStatus({ kind: "sending" });
    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          access_key: WEB3FORMS_KEY,
          name,
          email,
          subject: `[portfolio] ${subject}`,
          message: body,
          botcheck: data.get("botcheck") ? "on" : "",
        }),
      });
      const json = (await res.json()) as { success?: boolean; message?: string };
      if (!(res.ok && json.success)) throw new Error(json.message);
      form.reset();
      setMessage("");
      setFormKey((k) => k + 1);
      setStatus({ kind: "sent", note: "Ticket received. I'll reply within a couple of days." });
    } catch {
      setStatus({
        kind: "error",
        note: `Couldn't send right now. Please email ${profile.email} directly.`,
      });
    }
  }

  const links = [
    { label: "GitHub", href: profile.links.github, icon: Github, note: `@${profile.githubUser}` },
    { label: "LinkedIn", href: profile.links.linkedin, icon: Linkedin, note: "vaishnavi-pujari" },
    { label: "Medium", href: profile.links.medium, icon: Medium, note: `@${profile.mediumUser}` },
    { label: "Resume", href: profile.resume, icon: FileText, note: "PDF · 1 page" },
  ];

  return (
    <section className="mx-auto max-w-6xl px-5 py-20 sm:px-8" id="contact">
      <SectionHeading
        intro="Hiring for a backend or full-stack role, or have a project you'd like built? This is the one place to reach me: open a ticket, or email me directly."
        path="contact"
        title="Open a ticket"
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_1.25fr]">
        <div className="space-y-5" data-reveal>
          <div className="rounded-xl border border-border bg-card p-5">
            <p className="mb-3 flex items-center gap-2 font-mono text-[12px] text-muted-foreground">
              <span className="pulse-dot size-1.5 rounded-full bg-signal" /> inbox open
            </p>
            <a className="break-all font-medium text-lg hover:text-signal" href={`mailto:${profile.email}`}>
              {profile.email}
            </a>
            <div className="mt-4">
              <CopyConfirm
                copiedText="Copied"
                copyText="Copy email"
                icon={<Mail size={16} />}
                showSettings={false}
                title="Email"
                valueToCopy={profile.email}
              />
            </div>
          </div>

          <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
            {links.map((l) => (
              <li key={l.label}>
                <a
                  className="group flex items-center gap-3 px-5 py-4 transition-colors hover:bg-secondary/50"
                  href={l.href}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  <l.icon className="size-4 text-muted-foreground group-hover:text-signal" />
                  <span className="font-medium">{l.label}</span>
                  <span className="ml-auto font-mono text-[12px] text-zinc-500">{l.note}</span>
                  <ArrowUpRight className="size-4 text-zinc-600 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-signal" />
                </a>
              </li>
            ))}
          </ul>
        </div>

        <form
          className="rounded-xl border border-border bg-card p-6"
          data-reveal
          data-reveal-delay={100}
          onSubmit={onSubmit}
        >
          <p className="mb-4 font-mono text-[12px] text-muted-foreground">
            $ ticket --new
          </p>
          <fieldset className="mb-6">
            <legend className="mb-2.5 text-muted-foreground text-sm">What&apos;s this about?</legend>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(TOPICS) as Topic[]).map((t) => (
                <button
                  aria-pressed={topic === t}
                  className={cn(
                    "h-9 rounded-lg border px-3.5 font-mono text-[12.5px] transition-colors",
                    topic === t
                      ? "border-signal/60 bg-signal/10 text-signal"
                      : "border-border text-muted-foreground hover:border-zinc-500 hover:text-foreground"
                  )}
                  key={t}
                  onClick={() => setTopic(t)}
                  type="button"
                >
                  {TOPICS[t]}
                </button>
              ))}
            </div>
          </fieldset>
          {/* Distinct keys: siblings sharing one key leave a stale copy behind on reset. */}
          <div className="grid gap-5 sm:grid-cols-2" key={`who-${formKey}`}>
            <FloatingInput autoComplete="name" label="Your name" name="name" required />
            <FloatingInput autoComplete="email" label="Email" name="email" required type="email" />
          </div>
          <div className="mt-5" key={`subject-${formKey}`}>
            <FloatingInput label="Subject" name="subject" />
          </div>
          <div className="relative mt-5">
            <textarea
              className="peer min-h-36 w-full resize-y rounded-lg border border-border bg-input px-4 py-3 outline-none transition-colors focus:border-primary"
              maxLength={2000}
              name="message"
              onChange={(e) => setMessage(e.target.value)}
              placeholder=" "
              required
              value={message}
            />
            <label
              className="pointer-events-none absolute top-3 left-4 text-muted-foreground transition-all duration-200 peer-focus:-top-2.5 peer-focus:left-3 peer-focus:bg-background peer-focus:px-1 peer-focus:text-primary peer-focus:text-xs peer-[:not(:placeholder-shown)]:-top-2.5 peer-[:not(:placeholder-shown)]:left-3 peer-[:not(:placeholder-shown)]:bg-background peer-[:not(:placeholder-shown)]:px-1 peer-[:not(:placeholder-shown)]:text-xs"
            >
              Message
            </label>
            <span className="absolute right-3 bottom-3 font-mono text-[10.5px] text-zinc-500">
              {message.length}/2000
            </span>
          </div>
          {topic === "freelance" ? (
            <div className="mt-4 rounded-lg border border-border bg-background/60 p-4">
              <p className="mb-2.5 font-mono text-[12px] text-muted-foreground">
                for a quick, useful reply, include:
              </p>
              <ul className="grid gap-2 text-sm sm:grid-cols-2">
                {freelance.brief.map((b) => (
                  <li className="flex gap-2" key={b}>
                    <Check className="mt-0.5 size-4 shrink-0 text-signal" />
                    <span className="text-zinc-300">{b}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          {/* Honeypot for bots. */}
          <input aria-hidden="true" className="hidden" name="botcheck" tabIndex={-1} type="checkbox" />

          <div className="mt-6 flex flex-wrap items-center gap-4">
            <button
              className="inline-flex h-11 items-center gap-2 rounded-lg bg-signal px-5 font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
              disabled={status.kind === "sending"}
              type="submit"
            >
              {status.kind === "sending" ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Send className="size-4" />
              )}
              Send ticket
            </button>
            {status.note ? (
              <p
                aria-live="polite"
                className={
                  status.kind === "error" ? "text-destructive text-sm" : "text-signal text-sm"
                }
              >
                {status.note}
              </p>
            ) : null}
          </div>
        </form>
      </div>
    </section>
  );
}
