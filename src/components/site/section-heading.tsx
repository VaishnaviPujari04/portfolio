import { cn } from "@/lib/utils";

/** "~/path" label, title and optional intro shared by every section. */
export function SectionHeading({
  path,
  title,
  intro,
  className,
}: {
  path: string;
  title: string;
  intro?: string;
  className?: string;
}) {
  return (
    <header className={cn("mb-10 max-w-2xl", className)} data-reveal>
      <p className="mb-3 font-mono text-signal text-xs tracking-wide">
        ~/{path}
      </p>
      <h2 className="font-semibold text-3xl tracking-tight sm:text-4xl">
        {title}
      </h2>
      {intro ? (
        <p className="mt-3 text-muted-foreground leading-relaxed">{intro}</p>
      ) : null}
    </header>
  );
}

export function Chip({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md border border-border bg-secondary/60 px-2 py-0.5 font-mono text-[11px] text-muted-foreground",
        className
      )}
    >
      {children}
    </span>
  );
}
