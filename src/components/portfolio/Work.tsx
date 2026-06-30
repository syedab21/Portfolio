import { ArrowUpRight } from "lucide-react";
import { useReveal } from "@/components/portfolio/useReveal";
import { SectionLabel } from "@/components/portfolio/SectionLabel";
import { ProjectCard, type Project } from "@/components/portfolio/ProjectCard";

export function Work({ projects }: { projects: Project[] }) {
  const ref = useReveal<HTMLDivElement>();
  return (
    <section
      id="work"
      data-planet="earth"
      ref={ref}
      className="relative mx-auto max-w-7xl px-6 py-32"
    >
      <SectionLabel index="03" label="Selected Work" />
      <div className="mb-12 flex items-end justify-between gap-4" data-reveal>
        <h2 className="font-display text-[clamp(2rem,5vw,4rem)] leading-[1.05]">
          Things I've <span className="italic text-gradient-gold">built.</span>
        </h2>
        <a
          href="https://github.com/syedab21"
          target="_blank"
          rel="noreferrer"
          className="hidden items-center gap-2 font-mono text-xs uppercase tracking-[0.3em] text-muted-foreground hover:text-gold sm:inline-flex"
        >
          All repos <ArrowUpRight className="h-4 w-4" />
        </a>
      </div>
      <div className="grid auto-rows-[minmax(0,1fr)] gap-6 md:grid-cols-2 lg:grid-cols-3">
        {projects.map((p, i) => (
          <ProjectCard key={p.title} p={p} i={i} />
        ))}
      </div>
    </section>
  );
}