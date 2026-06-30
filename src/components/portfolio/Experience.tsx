import { useReveal } from "@/components/portfolio/useReveal";
import { SectionLabel } from "@/components/portfolio/SectionLabel";

export interface ExperienceItem {
  role: string;
  org: string;
  period: string;
  points: string[];
}

export function Experience({ items }: { items: ExperienceItem[] }) {
  const ref = useReveal<HTMLDivElement>();
  return (
    <section
      id="experience"
      data-planet="mars"
      ref={ref}
      className="relative mx-auto max-w-7xl px-6 py-32"
    >
      <SectionLabel index="04" label="Experience" />
      <div className="grid gap-12 lg:grid-cols-[1fr_2fr]">
        <h2 data-reveal className="font-display text-[clamp(2rem,5vw,4rem)] leading-[1.05]">
          Where I've <span className="italic text-gradient-gold">worked.</span>
        </h2>
        <ol className="relative space-y-10 border-l border-gold/20 pl-8">
          {items.map((e) => (
            <li key={e.role + e.org} data-reveal className="relative">
              <span className="absolute -left-[37px] top-2 flex h-3 w-3 items-center justify-center">
                <span className="absolute h-3 w-3 rounded-full bg-gold/30" />
                <span className="h-1.5 w-1.5 rounded-full bg-gold" />
              </span>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-display text-2xl">
                  {e.role} · <span className="text-gold">{e.org}</span>
                </h3>
                <span className="font-mono text-xs uppercase tracking-[0.3em] text-muted-foreground">
                  {e.period}
                </span>
              </div>
              <ul className="mt-3 space-y-2 text-muted-foreground">
                {e.points.map((pt) => (
                  <li key={pt} className="relative pl-5">
                    <span className="absolute left-0 top-2.5 h-px w-3 bg-gold/50" />
                    {pt}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}