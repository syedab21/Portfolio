import { useEffect, useRef } from "react";
import { animate, stagger } from "animejs";
import { prefersReducedMotion } from "./useReducedMotion";

export function useReveal<T extends HTMLElement = HTMLElement>(selector = "[data-reveal]") {
  const ref = useRef<T>(null);
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const items = Array.from(root.querySelectorAll<HTMLElement>(selector));
    if (!items.length) return;
    if (prefersReducedMotion()) {
      items.forEach((el) => {
        el.style.opacity = "1";
        el.style.transform = "none";
      });
      return;
    }
    items.forEach((el) => {
      el.style.opacity = "0";
      el.style.transform = "translateY(28px)";
    });
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const targets = Array.from(
            entry.target.querySelectorAll<HTMLElement>(selector),
          );
          animate(targets, {
            opacity: [0, 1],
            translateY: [28, 0],
            duration: 900,
            delay: stagger(80),
            ease: "out(3)",
          });
          io.unobserve(entry.target);
        });
      },
      { threshold: 0.12 },
    );
    io.observe(root);
    return () => io.disconnect();
  }, [selector]);
  return ref;
}