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
        <div data-reveal>
          <h2 className="font-display text-[clamp(2rem,5vw,4rem)] leading-[1.05]">
            Tools, models &amp; <span className="italic text-gradient-gold">craft.</span>
          </h2>
          <p className="mt-6 max-w-md text-muted-foreground">
            A working stack built around Python, modern ML frameworks, and the web — used to ship
            things, not just prototype them.
          </p>
        </div>
        <div ref={barsRef} className="space-y-7">
          {skills.map((s) => {
            const Icon = s.icon;
            return (
              <div key={s.name} data-reveal className="group">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-gold/30 text-gold transition-colors group-hover:bg-gold group-hover:text-noir">
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="font-display text-xl">{s.name}</span>
                  </div>
                  <span className="font-mono text-xs text-muted-foreground">{s.level}</span>
                </div>
                <div className="mt-3 h-px w-full bg-border">
                  <div
                    data-bar
                    data-value={s.level}
                    style={{ width: "0%" }}
                    className="h-full bg-gradient-to-r from-gold to-gold-soft"
                  />
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {s.tags.map((t) => (
                    <span
                      key={t}
                      className="rounded-full border border-border px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}