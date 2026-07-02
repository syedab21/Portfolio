import { useEffect, useRef, useState } from "react";
import { Download } from "lucide-react";

export interface NavItem {
  id: string;
  label: string;
}

export function Nav({ items }: { items: NavItem[] }) {
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  // Close on outside click/tap, close on Escape, and lock background
  // scroll while the panel is open.
  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (panelRef.current?.contains(target) || toggleRef.current?.contains(target)) return;
      setOpen(false);
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 sm:py-5">
        <a href="#top" className="group flex min-w-0 items-center gap-2">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-gold/40 font-display text-gold transition-transform group-hover:rotate-12">
            S
          </span>
          {/* Full name on desktop, short form always visible on mobile */}
          <span className="hidden truncate font-mono text-xs tracking-[0.3em] text-muted-foreground sm:block">
            SYED ABDULLAH BASHSHAR / AI ML
          </span>
          <span className="truncate font-mono text-[11px] tracking-[0.25em] text-muted-foreground sm:hidden">
            S.A.BASHSHAR
          </span>
        </a>

        <nav className="hidden items-center gap-1 rounded-full glass px-2 py-1.5 md:flex">
          {items.map((n) => (
            <a
              key={n.id}
              href={"#" + n.id}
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

        {/* 44px touch target; two bars rotate into an X on open */}
        <button
          ref={toggleRef}
          onClick={() => setOpen((v) => !v)}
          className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full glass md:hidden"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="mobile-menu"
        >
          <span
            className={
              "absolute h-0.5 w-5 rounded-full bg-gold transition-all duration-300 ease-out " +
              (open ? "translate-y-0 rotate-45" : "-translate-y-[3px] rotate-0")
            }
          />
          <span
            className={
              "absolute h-0.5 w-5 rounded-full bg-gold transition-all duration-300 ease-out " +
              (open ? "translate-y-0 -rotate-45" : "translate-y-[3px] rotate-0")
            }
          />
        </button>
      </div>

      {/* Backdrop: dims the page and doubles as a tap target to dismiss */}
      <div
        aria-hidden
        onClick={() => setOpen(false)}
        className={
          "fixed inset-0 -z-10 bg-noir/60 backdrop-blur-sm transition-opacity duration-300 md:hidden " +
          (open ? "opacity-100" : "pointer-events-none opacity-0")
        }
      />

      <div
        id="mobile-menu"
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        className={
          "mx-4 origin-top overflow-hidden rounded-2xl glass transition-all duration-300 ease-out md:hidden " +
          (open ? "mt-2 max-h-[28rem] scale-100 opacity-100" : "mt-0 max-h-0 scale-95 opacity-0")
        }
      >
        <div className="flex flex-col gap-1 p-4">
          {items.map((n) => (
            <a
              key={n.id}
              href={"#" + n.id}
              onClick={() => setOpen(false)}
              className="rounded-lg px-4 py-3 text-sm uppercase tracking-[0.2em] text-muted-foreground transition-colors hover:bg-secondary hover:text-gold active:bg-secondary"
            >
              {n.label}
            </a>
          ))}
          <a
            href="/resume.pdf"
            download
            className="mt-2 flex items-center justify-center gap-2 rounded-full bg-gold px-4 py-3 text-xs uppercase tracking-[0.2em] text-noir"
          >
            <Download className="h-3.5 w-3.5" /> Resume
          </a>
        </div>
      </div>
    </header>
  );
}