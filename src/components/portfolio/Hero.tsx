import { useEffect, useRef } from "react";
import { animate, stagger } from "animejs";
import { ArrowUpRight } from "lucide-react";
import { prefersReducedMotion } from "@/components/portfolio/useReducedMotion";

export function Hero() {
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const subRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const hasAnimated = useRef(false); // guards against StrictMode's double-invoke

  useEffect(() => {
    if (!headlineRef.current) return;
    if (hasAnimated.current) return; // effect already ran once (StrictMode dev double-mount)
    hasAnimated.current = true;

    if (prefersReducedMotion()) {
      // Text is already visible by default — nothing to do.
      return;
    }

    // Everything below is progressive enhancement only. If anything in here
    // throws, or anime.js fails to import/run, the headline text rendered
    // by JSX below is still visible because we never hide it up front.
    try {
      const lines = Array.from(headlineRef.current.querySelectorAll<HTMLElement>("[data-line]"));
      const allChars: HTMLElement[] = [];

      lines.forEach((line) => {
        const text = line.textContent ?? "";
        line.innerHTML = text
          .split("")
          .map((c) =>
            c === " "
              ? "<span class='inline-block w-[0.28em]'>&nbsp;</span>"
              : `<span class="inline-block" data-c style="transform:translateY(110%);opacity:0">${c}</span>`,
          )
          .join("");
        allChars.push(...Array.from(line.querySelectorAll<HTMLElement>("[data-c]")));
      });

      if (allChars.length === 0) return;

      animate(allChars, {
        translateY: ["110%", "0%"],
        opacity: [0, 1],
        duration: 1100,
        delay: stagger(22, { start: 200 }),
        ease: "out(4)",
      });

      if (subRef.current) {
        animate(subRef.current.children, {
          opacity: [0, 1],
          translateY: [20, 0],
          duration: 900,
          delay: stagger(120, { start: 900 }),
          ease: "out(3)",
        });
      }
    } catch (err) {
      // Animation library failed for any reason — fall back to the plain,
      // already-visible text instead of leaving it permanently hidden.
      console.error("Hero animation failed, showing static text:", err);
      if (headlineRef.current) {
        headlineRef.current.querySelectorAll<HTMLElement>("[data-c]").forEach((el) => {
          el.style.opacity = "1";
          el.style.transform = "none";
        });
      }
    }
  }, []);

  return (
    <section ref={sectionRef} id="top" className="relative min-h-screen overflow-hidden">
      {/* Radial vignette */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,var(--noir)_85%)]" />

      <div className="relative z-10 mx-auto flex min-h-screen max-w-7xl flex-col justify-center px-6 pt-32 pb-20">
        <div className="flex items-center gap-3 font-mono text-xs uppercase tracking-[0.4em] text-gold/80">
          <span className="h-px w-10 bg-gold/60" /> Portfolio · 2026
        </div>
        <h1
          ref={headlineRef}
          className="mt-6 font-display text-[clamp(2.8rem,9vw,8.5rem)] leading-[0.95] tracking-tight"
        >
          {/*
            Text is rendered plainly here, fully visible, with no
            opacity-0 / clip-text-only-via-JS dependency. The useEffect above
            only *optionally* re-splits it into animated spans. If that
            effect never runs, throws, or anime.js fails silently, this text
            is still on screen exactly as written below.
          */}
          <div
            data-line
            className="overflow-hidden bg-gradient-to-b from-white/95 via-white/55 to-white/85 bg-clip-text text-transparent drop-shadow-[0_2px_10px_rgba(255,255,255,0.2)]"
            style={{
              WebkitTextStroke: "1px rgba(255,255,255,0.18)",
              filter: "drop-shadow(0 10px 30px rgba(255,255,255,0.08))",
            }}
          >
            Syed Abdullah
          </div>

          <div
            data-line
            className="overflow-hidden italic bg-gradient-to-b from-white/95 via-white/55 to-white/85 bg-clip-text text-transparent drop-shadow-[0_2px_10px_rgba(255,255,255,0.2)]"
            style={{
              WebkitTextStroke: "1px rgba(255,255,255,0.18)",
              filter: "drop-shadow(0 10px 30px rgba(255,255,255,0.08))",
            }}
          >
            Bashshar.
          </div>
        </h1>
        <div
          ref={subRef}
          className="mt-10 grid max-w-3xl gap-6 sm:grid-cols-[1fr_auto] sm:items-end"
        >
          <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            AI &amp; ML engineer building LLM systems, RAG pipelines and generative interfaces. I
            turn unstructured data into useful, grounded software.
          </p>
          <div className="flex items-center gap-3">
            <a
              href="#work"
              className="group inline-flex items-center gap-2 rounded-full bg-gold px-5 py-3 text-xs font-medium uppercase tracking-[0.25em] text-noir transition-all hover:shadow-gold"
            >
              View work
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </a>
            <a
              href="#contact"
              className="inline-flex items-center gap-2 rounded-full border border-gold/40 px-5 py-3 text-xs font-medium uppercase tracking-[0.25em] text-gold hover:bg-gold/10"
            >
              Contact
            </a>
          </div>
        </div>
      </div>

      {/* Marquee */}
      <div className="relative z-10 overflow-hidden border-y border-gold/15 bg-noir/60 py-4 backdrop-blur">
        <div className="flex animate-[marquee_30s_linear_infinite] gap-12 whitespace-nowrap font-mono text-xs uppercase tracking-[0.4em] text-muted-foreground">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="flex items-center gap-12">
              <span className="text-gold">●</span> LLMs
              <span>·</span> RAG
              <span>·</span> Prompt Engineering
              <span>·</span> LangChain
              <span>·</span> Pinecone
              <span>·</span> React
              <span>·</span> Django
              <span>·</span> Generative AI
            </div>
          ))}
        </div>
      </div>

      <style>{`@keyframes marquee {0%{transform:translateX(0)}100%{transform:translateX(-50%)}}`}</style>
    </section>
  );
}