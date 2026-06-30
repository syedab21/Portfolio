import { useReveal } from "@/components/portfolio/useReveal";
import { SectionLabel } from "@/components/portfolio/SectionLabel";

export function About() {
  const ref = useReveal<HTMLDivElement>();
  return (
    <section
      id="about"
      data-planet="mercury"
      ref={ref}
      className="relative mx-auto max-w-7xl px-6 py-32"
    >
      <SectionLabel index="01" label="About" />
      <div className="grid gap-16 lg:grid-cols-[1.4fr_1fr]">
        <div data-reveal>
          <h2 className="font-display text-[clamp(2rem,5vw,4rem)] leading-[1.05]">
            A computer-science graduate with a bias for{" "}
            <span className="italic text-gradient-gold">shipping intelligent systems.</span>
          </h2>
          <p data-reveal className="mt-8 max-w-2xl text-lg leading-relaxed text-muted-foreground">
            I specialise in AI and ML with a strong foundation in programming, data analysis, and
            real-world machine-learning applications. My work spans generative AI, LLM-based
            chatbots, retrieval-augmented generation and the web interfaces that bring them to life.
          </p>
          <p data-reveal className="mt-4 max-w-2xl text-lg leading-relaxed text-muted-foreground">
            Currently building reliable React + Java systems at Ameen's Synergy while continuing to
            push on LLM tooling and prompt engineering.
          </p>
        </div>
        <aside className="space-y-3">
          {[
            { k: "Based in", v: "India" },
            { k: "Role", v: "Junior Software Engineer" },
            { k: "Degree", v: "B.E. CSE — AI & ML" },
            { k: "CGPA", v: "7.3 / 10" },
            { k: "Focus", v: "LLMs · RAG · GenAI" },
          ].map((row) => (
            <div
              key={row.k}
              data-reveal
              className="flex items-baseline justify-between border-b border-border/60 pb-3 font-mono text-sm"
            >
              <span className="text-muted-foreground uppercase tracking-[0.2em] text-xs">
                {row.k}
              </span>
              <span className="text-gold">{row.v}</span>
            </div>
          ))}
        </aside>
      </div>
    </section>
  );
}