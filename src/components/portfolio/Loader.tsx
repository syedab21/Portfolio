import { useEffect, useRef } from "react";
import { animate, createTimeline } from "animejs";
import { prefersReducedMotion } from "@/components/portfolio/useReducedMotion";

export function Loader({ onDone }: { onDone: () => void }) {
  const barRef = useRef<HTMLDivElement>(null);
  const numRef = useRef<HTMLSpanElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) {
      if (numRef.current) numRef.current.textContent = "100";
      if (barRef.current) barRef.current.style.transform = "scaleX(1)";
      const t = setTimeout(onDone, 150);
      return () => clearTimeout(t);
    }
    const obj = { v: 0 };
    const tl = createTimeline({
      defaults: { ease: "inOut(2)" },
      onComplete: () => {
        animate(rootRef.current!, {
          opacity: [1, 0],
          duration: 600,
          ease: "out(2)",
          onComplete: () => onDone(),
        });
      },
    });
    tl.add(obj, {
      v: 100,
      duration: 1600,
      onUpdate: () => {
        if (numRef.current) numRef.current.textContent = String(Math.round(obj.v)).padStart(3, "0");
        if (barRef.current) barRef.current.style.transform = `scaleX(${obj.v / 100})`;
      },
    });
    return () => {
      tl.pause();
    };
  }, [onDone]);

  return (
    <div
      ref={rootRef}
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-noir"
    >
      <div className="font-mono text-xs tracking-[0.4em] text-muted-foreground">LOADING</div>
      <div className="mt-6 font-display text-7xl text-gradient-gold">
        <span ref={numRef}>000</span>
      </div>
      <div className="mt-8 h-px w-64 overflow-hidden bg-border">
        <div
          ref={barRef}
          className="h-full origin-left bg-gradient-to-r from-gold to-gold-soft"
          style={{ transform: "scaleX(0)" }}
        />
      </div>
    </div>
  );
}