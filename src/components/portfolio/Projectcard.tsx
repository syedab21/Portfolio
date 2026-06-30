import { useRef } from "react";
import { animate } from "animejs";
import { ArrowUpRight } from "lucide-react";

export type Project = {
  title: string;
  blurb: string;
  stack: string[];
  href: string;
  year: string;
  featured?: boolean;
};

export function ProjectCard({ p, i }: { p: Project; i: number }) {
  const cardRef = useRef<HTMLAnchorElement>(null);

  const onMove = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const el = cardRef.current!;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    animate(el, {
      rotateY: px * 8,
      rotateX: -py * 8,
      duration: 400,
      ease: "out(3)",
    });
  };

  const onLeave = () => {
    animate(cardRef.current!, { rotateX: 0, rotateY: 0, duration: 600, ease: "out(4)" });
  };

  return (
    <a
      ref={cardRef}
      href={p.href}
      target="_blank"
      rel="noreferrer"
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      data-reveal
      className={`group relative block overflow-hidden rounded-3xl border border-border glass p-8 transition-shadow hover:shadow-gold ${
        p.featured ? "lg:col-span-2 lg:row-span-2" : ""
      }`}
      style={{ transformStyle: "preserve-3d", perspective: "1200px" }}
    >
      <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-gold/10 blur-3xl transition-opacity duration-700 opacity-0 group-hover:opacity-100" />
      <div className="flex items-center justify-between font-mono text-xs uppercase tracking-[0.3em] text-muted-foreground">
        <span>
          {String(i + 1).padStart(2, "0")} · {p.year}
        </span>
        {p.featured && <span className="text-gold">Featured</span>}
      </div>
      <h3
        className={`mt-6 font-display leading-[1.05] ${
          p.featured ? "text-4xl md:text-6xl" : "text-3xl"
        }`}
      >
        {p.title}
      </h3>
      <p className="mt-4 max-w-xl text-muted-foreground">{p.blurb}</p>
      <div className="mt-6 flex flex-wrap gap-2">
        {p.stack.map((s) => (
          <span
            key={s}
            className="rounded-full border border-gold/25 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-gold/90"
          >
            {s}
          </span>
        ))}
      </div>
      <div className="mt-8 inline-flex items-center gap-2 text-gold">
        <span className="font-mono text-xs uppercase tracking-[0.3em]">View on GitHub</span>
        <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
      </div>
    </a>
  );
}