import { useState } from "react";
import { Download } from "lucide-react";

export interface NavItem {
  id: string;
  label: string;
}

export function Nav({ items }: { items: NavItem[] }) {
  const [open, setOpen] = useState(false);
  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
        <a href="#top" className="group flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-full border border-gold/40 font-display text-gold transition-transform group-hover:rotate-12">
            S
          </span>
          <span className="hidden font-mono text-xs tracking-[0.3em] text-muted-foreground sm:block">
            BASHSHAR / AI · ML
          </span>
        </a>
        <nav className="hidden items-center gap-1 rounded-full glass px-2 py-1.5 md:flex">
          {items.map((n) => (
            <a
              key={n.id}
              href={`#${n.id}`}
              className="rounded-full px-4 py-1.5 text-xs uppercase tracking-[0.2em] text-muted-foreground transition-colors hover:text-gold"
            >
              {n.label}
            </a>
          ))}
        </nav>
        <a
          href="/resume.pdf"
          download
          className="hidden items-center gap-2 rounded-full bg-gold px-4 py-2 text-xs font-medium uppercase tracking-[0.2em] text-noir transition-all hover:shadow-gold md:inline-flex"
        >
          <Download className="h-3.5 w-3.5" /> Resume
        </a>
        <button
          onClick={() => setOpen((v) => !v)}
          className="md:hidden rounded-full glass p-2"
          aria-label="menu"
        >
          <span className="block h-0.5 w-5 bg-gold" />
          <span className="mt-1 block h-0.5 w-5 bg-gold" />
        </button>
      </div>
      {open && (
        <div className="md:hidden mx-6 rounded-2xl glass p-4">
          <div className="flex flex-col gap-1">
            {items.map((n) => (
              <a
                key={n.id}
                href={`#${n.id}`}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-2 text-sm uppercase tracking-[0.2em] text-muted-foreground hover:bg-secondary hover:text-gold"
              >
                {n.label}
              </a>
            ))}
            <a
              href="/resume.pdf"
              download
              className="mt-2 flex items-center justify-center gap-2 rounded-full bg-gold px-4 py-2 text-xs uppercase tracking-[0.2em] text-noir"
            >
              <Download className="h-3.5 w-3.5" /> Resume
            </a>
          </div>
        </div>
      )}
    </header>
  );
}