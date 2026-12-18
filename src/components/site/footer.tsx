import {
  ArrowUp,
  Mail,
} from "lucide-react";
import { Github, Linkedin } from "./brand-icons";
import { cacheLife } from "next/cache";
import Link from "next/link";
import { nav, profile } from "@/lib/data";

/** Cached so pages that are not themselves cached can still prerender. */
async function Year() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}

export function Footer() {
  return (
    <footer className="border-border border-t">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-5 py-10 sm:px-8 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="font-mono text-sm">
            {profile.handle}
            <span className="text-muted-foreground">.dev</span>
          </p>
          <p className="mt-1 text-muted-foreground text-sm">
            Built with Next.js, anime.js, Apache ECharts, KokonutUI & Watermelon UI.
          </p>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-4 gap-y-2 font-mono text-[12.5px] text-muted-foreground">
          {nav.map((n) => (
            <a className="hover:text-foreground" href={`/#${n.id}`} key={n.id}>
              ~/{n.label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          {[
            { href: profile.links.github, label: "GitHub", Icon: Github },
            { href: profile.links.linkedin, label: "LinkedIn", Icon: Linkedin },
            { href: `mailto:${profile.email}`, label: "Email", Icon: Mail },
          ].map(({ href, label, Icon }) => (
            <a
              aria-label={label}
              className="grid size-9 place-items-center rounded-lg border border-border text-muted-foreground transition-colors hover:border-signal/50 hover:text-signal"
              href={href}
              key={label}
              rel="noopener noreferrer"
              target={href.startsWith("mailto:") ? undefined : "_blank"}
            >
              <Icon className="size-4" />
            </a>
          ))}
          <Link
            aria-label="Back to top"
            className="grid size-9 place-items-center rounded-lg border border-border text-muted-foreground transition-colors hover:text-foreground"
            href="/#top"
          >
            <ArrowUp className="size-4" />
          </Link>
        </div>
      </div>
      <p className="pb-8 text-center font-mono text-[11px] text-zinc-600">
        © <Year /> {profile.name} · all systems up
      </p>
    </footer>
  );
}
