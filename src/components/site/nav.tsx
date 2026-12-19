"use client";

import {
  Briefcase,
  Handshake,
  Code2,
  FileText,
  FolderGit2,
  Layers,
  HelpCircle,
  Mail,
  Menu,
  Newspaper,
  PenLine,
  Rocket,
  X,
} from "lucide-react";
import { Github, Linkedin } from "./brand-icons";
import Link from "next/link";
import { useEffect, useState } from "react";
import ActionSearchBar, {
  type CommandItem,
} from "@/components/kokonutui/action-search-bar";
import { nav, profile, projects } from "@/lib/data";
import { smoothScrollTo } from "./smooth-scroll";
import { cn } from "@/lib/utils";

const paletteItems: CommandItem[] = [
  {
    id: "goto",
    label: "Go to section",
    group: "Navigate",
    icon: <Layers className="size-4" />,
    placeholder: "Jump to…",
    children: nav.map((n) => ({
      id: `goto-${n.id}`,
      label: n.label[0].toUpperCase() + n.label.slice(1),
      href: `/#${n.id}`,
      group: "Sections",
    })),
  },
  {
    id: "projects",
    label: "Open a project",
    group: "Navigate",
    icon: <Rocket className="size-4" />,
    placeholder: "Search projects…",
    children: projects.map((p) => ({
      id: `p-${p.slug}`,
      label: `${p.name} — ${p.tagline}`,
      href: p.live ?? p.repo,
      keywords: p.stack,
      group: p.live ? "Live demos" : "Source code",
    })),
  },
  {
    id: "guestbook",
    label: "Sign the guestbook",
    group: "Navigate",
    href: "/#guestbook",
    icon: <PenLine className="size-4" />,
    keywords: ["signature", "sign"],
  },
  {
    id: "freelance",
    label: "Hire me for a freelance project",
    group: "Navigate",
    href: "/#freelance",
    icon: <Handshake className="size-4" />,
    keywords: ["freelance", "hire", "project", "client", "website", "build"],
  },
  {
    id: "faq",
    label: "Recruiter FAQ",
    group: "Navigate",
    href: "/#faq",
    icon: <HelpCircle className="size-4" />,
    keywords: ["notice", "relocation", "remote", "hire"],
  },
  {
    id: "blog",
    label: "Blog",
    group: "Navigate",
    href: "/blog",
    icon: <Newspaper className="size-4" />,
    keywords: ["posts", "writing"],
  },
  {
    id: "resume",
    label: "Download resume (PDF)",
    group: "Links",
    href: profile.resume,
    icon: <FileText className="size-4" />,
    keywords: ["cv", "pdf"],
  },
  {
    id: "github",
    label: "GitHub",
    group: "Links",
    href: profile.links.github,
    icon: <Github className="size-4" />,
  },
  {
    id: "linkedin",
    label: "LinkedIn",
    group: "Links",
    href: profile.links.linkedin,
    icon: <Linkedin className="size-4" />,
  },
  {
    id: "email",
    label: "Email Vaishnavi",
    group: "Links",
    href: `mailto:${profile.email}`,
    icon: <Mail className="size-4" />,
    keywords: ["contact", "hire"],
  },
  {
    id: "experience",
    label: "Experience timeline",
    group: "Navigate",
    href: "/#experience",
    icon: <Briefcase className="size-4" />,
  },
  {
    id: "stack",
    label: "Tech stack",
    group: "Navigate",
    href: "/#stack",
    icon: <Code2 className="size-4" />,
  },
  {
    id: "repos",
    label: "GitHub activity",
    group: "Navigate",
    href: "/#github",
    icon: <FolderGit2 className="size-4" />,
  },
];

function openHref(href: string) {
  const hash = href.startsWith("/#") ? href.slice(1) : null;
  if (hash && location.pathname === "/" && smoothScrollTo(hash)) {
    return;
  }
  if (href.startsWith("/")) {
    window.location.href = href;
  } else if (href.startsWith("mailto:")) {
    window.location.href = href;
  } else {
    window.open(href, "_blank", "noopener,noreferrer");
  }
}

export function Nav() {
  const [active, setActive] = useState<string>("");
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(e.target.id);
        }
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    for (const n of nav) {
      const el = document.getElementById(n.id);
      if (el) io.observe(el);
    }
    return () => {
      window.removeEventListener("scroll", onScroll);
      io.disconnect();
    };
  }, []);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-colors duration-300",
        scrolled || open
          ? "border-border border-b bg-background/80 backdrop-blur-xl"
          : "border-transparent border-b"
      )}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-5 sm:px-8">
        <Link
          className="flex shrink-0 items-center gap-2 font-mono text-sm"
          href="/#top"
        >
          <span className="grid size-7 place-items-center rounded-md bg-signal font-bold text-[11px] text-primary-foreground">
            VP
          </span>
          <span className="hidden sm:inline">
            {profile.handle}
            <span className="text-muted-foreground">.dev</span>
          </span>
        </Link>

        <nav aria-label="Sections" className="hidden items-center gap-1 md:flex">
          {nav.map((n) => (
            <a
              className={cn(
                "rounded-md px-2.5 py-1.5 font-mono text-[13px] transition-colors",
                active === n.id
                  ? "text-signal"
                  : "text-muted-foreground hover:text-foreground"
              )}
              href={`/#${n.id}`}
              key={n.id}
            >
              ~/{n.label}
            </a>
          ))}
        </nav>

        <div className="ml-auto hidden w-64 lg:block">
          <ActionSearchBar
            className="max-w-none"
            defaultRecent={["resume", "github"]}
            items={paletteItems}
            label="Search the site"
            onSelect={(item) => {
              if (item.href) openHref(item.href);
            }}
            placeholder="Search or jump to…"
            shortcut
          />
        </div>

        <a
          className="ml-auto hidden h-9 items-center gap-1.5 rounded-lg border border-border px-3 font-mono text-[13px] transition-colors hover:border-signal/60 hover:text-signal sm:inline-flex lg:ml-0"
          href={profile.resume}
          rel="noopener"
          target="_blank"
        >
          <FileText className="size-3.5" />
          resume
        </a>

        <button
          aria-expanded={open}
          aria-label={open ? "Close menu" : "Open menu"}
          className="ml-auto grid size-9 place-items-center rounded-lg border border-border sm:ml-0 md:hidden"
          onClick={() => setOpen((v) => !v)}
          type="button"
        >
          {open ? <X className="size-4" /> : <Menu className="size-4" />}
        </button>
      </div>

      {open ? (
        <nav
          aria-label="Sections"
          className="border-border border-t px-5 pt-2 pb-4 md:hidden"
        >
          {nav.map((n) => (
            <a
              className="block py-2.5 font-mono text-muted-foreground text-sm hover:text-foreground"
              href={`/#${n.id}`}
              key={n.id}
              onClick={() => setOpen(false)}
            >
              ~/{n.label}
            </a>
          ))}
          <a
            className="mt-2 inline-flex items-center gap-1.5 font-mono text-signal text-sm"
            href={profile.resume}
            target="_blank"
          >
            <FileText className="size-3.5" /> resume.pdf
          </a>
        </nav>
      ) : null}
    </header>
  );
}
