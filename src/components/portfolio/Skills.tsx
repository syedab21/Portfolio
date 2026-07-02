import { useEffect, useRef } from "react";
import { animate, stagger } from "animejs";
import type { LucideIcon } from "lucide-react";
import { useReveal } from "@/components/portfolio/useReveal";
import { prefersReducedMotion } from "@/components/portfolio/useReducedMotion";
import { SectionLabel } from "@/components/portfolio/SectionLabel";

export interface SkillItem {
  icon: LucideIcon;
  name: string;
  level: number;
  tags: string[];
}

function SkillRow({ skill, index }: { skill: SkillItem; index: number }) {
  const Icon = skill.icon;
  const rowRef = useRef<HTMLDivElement>(null);
  const badgeRef = useRef<HTMLSpanElement>(null);
  const reduced = useRef(prefersReducedMotion());

  // Magnetic pull on the icon badge, following the cursor within the row.
  useEffect(() => {
    const row = rowRef.current;
    const badge = badgeRef.current;
    if (!row || !badge || reduced.current) return;

    const strength = 0.35;
    let frame = 0;

    const handleMove = (e: MouseEvent) => {
      const rect = row.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const cx = rect.width * 0.18; // badge sits near the left
      const cy = rect.height * 0.5;
      const dx = (x - cx) * strength;
      const dy = (y - cy) * strength;

      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        animate(badge, {
          translateX: Math.max(-10, Math.min(10, dx)),
          translateY: Math.max(-8, Math.min(8, dy)),
          duration: 350,
          ease: "out(3)",
        });
      });
    };

    const handleLeave = () => {
      cancelAnimationFrame(frame);
      animate(badge, {
        translateX: 0,
        translateY: 0,
        duration: 500,
        ease: "out(4)",
      });
    };

    row.addEventListener("mousemove", handleMove);
    row.addEventListener("mouseleave", handleLeave);
    return () => {
      row.removeEventListener("mousemove", handleMove);
      row.removeEventListener("mouseleave", handleLeave);
      cancelAnimationFrame(frame);
    };
  }, []);

  // Pulse the bar back to full intensity on hover (re-trigger a soft fill flash).
  const handleHoverPulse = () => {
    if (reduced.current) return;
    const bar = rowRef.current?.querySelector<HTMLElement>("[data-bar]");
    if (!bar) return;
    animate(bar, {
      filter: ["brightness(1)", "brightness(1.35)", "brightness(1)"],
      duration: 700,
      ease: "out(2)",
    });
  };

  return (
    <div
      ref={rowRef}
      data-reveal
      data-index={index}
      onMouseEnter={handleHoverPulse}
      className="group relative -mx-4 rounded-xl px-4 py-2 transition-colors duration-300 hover:bg-gold/[0.04]"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span
            ref={badgeRef}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-gold/30 text-gold transition-all duration-300 will-change-transform group-hover:scale-110 group-hover:border-gold group-hover:bg-gold group-hover:text-noir group-hover:shadow-[0_0_18px_-2px_var(--gold,theme(colors.gold.DEFAULT))]"
          >
            <Icon className="h-4 w-4" />
          </span>
          <span className="font-display text-xl transition-colors duration-300 group-hover:text-gold">
            {skill.name}
          </span>
        </div>
        <span className="font-mono text-xs text-muted-foreground transition-colors duration-300 group-hover:text-gold">
          {skill.level}
        </span>
      </div>
      <div className="mt-3 h-px w-full overflow-hidden rounded-full bg-border">
        <div
          data-bar
          data-value={skill.level}
          style={{ width: "0%" }}
          className="h-full bg-gradient-to-r from-gold to-gold-soft"
        />
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {skill.tags.map((t) => (
          <span
            key={t}
            className="rounded-full border border-border px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground transition-colors duration-300 group-hover:border-gold/40 group-hover:text-foreground"
          >
            {t}
          </span>
        ))}
      </div>
    </div>
  );
}

export function Skills({ skills }: { skills: SkillItem[] }) {
  const ref = useReveal<HTMLDivElement>();
  const barsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = barsRef.current;
    if (!root) return;
    if (prefersReducedMotion()) {
      root.querySelectorAll<HTMLElement>("[data-bar]").forEach((b) => {
        b.style.width = `${Number(b.dataset.value ?? 0)}%`;
      });
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          const bars = root.querySelectorAll<HTMLElement>("[data-bar]");
          bars.forEach((b) => {
            const target = Number(b.dataset.value ?? 0);
            animate(b, {
              width: [`0%`, `${target}%`],
              duration: 1400,
              delay: stagger(90),
              ease: "out(4)",
            });
          });
          io.disconnect();
        });
      },
      { threshold: 0.25 },
    );
    io.observe(root);
    return () => io.disconnect();
  }, []);

  return (
    <section
      id="skills"
      data-planet="venus"
      ref={ref}
      className="relative mx-auto max-w-7xl px-6 py-32"
    >
      <SectionLabel index="02" label="Skills" />
      <div className="grid gap-12 lg:grid-cols-[1fr_1.2fr]">
        {/* OPTION A: sticky left column — stays in view while the longer
            right-hand list scrolls past it. No new content needed, and it
            reads intentional rather than "ran out of things to say." */}
        <div data-reveal className="lg:sticky lg:top-32 lg:self-start">
          <h2 className="font-display text-[clamp(2rem,5vw,4rem)] leading-[1.05]">
            Tools, models &amp; <span className="italic text-gradient-gold">craft.</span>
          </h2>
          <p className="mt-6 max-w-md text-muted-foreground">
            A working stack built around Python, modern ML frameworks, and the web — used to ship
            things, not just prototype them.
          </p>

          {/* OPTION B (combine with A, or use alone): a stat strip that fills
              the lower space with content instead of empty air. Delete if
              not wanted. */}
          <div className="mt-12 grid grid-cols-2 gap-6 border-t border-border pt-8">
            <div>
              <div className="font-display text-3xl text-gold">
                {skills.length}
              </div>
              <div className="mt-1 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                Core tools
              </div>
            </div>
            <div>
              <div className="font-display text-3xl text-gold">
                {Math.round(
                  skills.reduce((sum, s) => sum + s.level, 0) / skills.length,
                )}
                %
              </div>
              <div className="mt-1 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                Avg proficiency
              </div>
            </div>
          </div>

          {/* OPTION C (alternative to B): a vertical decorative rule/quote
              that fills the gap without adding data. Uncomment to use
              instead of the stat strip above.
          <div className="mt-12 border-l-2 border-gold/30 pl-6">
            <p className="font-display text-lg italic text-muted-foreground">
              "Depth over breadth — every tool here earned its place by
              shipping something real."
            </p>
          </div>
          */}
        </div>
        <div ref={barsRef} className="space-y-1">
          {skills.map((s, i) => (
            <SkillRow key={s.name} skill={s} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}