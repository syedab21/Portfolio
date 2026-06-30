import { useEffect, useRef, useState } from "react";

/**
 * Watches your page sections and tells you which one is currently in view.
 * Sections opt in by adding a data attribute:
 *
 *   <section data-planet="earth">...</section>
 *
 * Usage:
 *   const activePlanet = useActiveSection();
 *   <Scene3D activePlanet={activePlanet} />
 *
 * Returns a lowercase string like "earth", "mars", etc — or null if you're
 * not currently inside any tagged section (e.g. the hero, or a footer).
 */
export function useActiveSection(attr = "data-planet") {
  const [active, setActive] = useState(null);
  const ratios = useRef(new Map());

  useEffect(() => {
    const sections = Array.from(document.querySelectorAll(`[${attr}]`));
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          ratios.current.set(entry.target, entry.intersectionRatio);
        });

        // Pick whichever observed section currently has the most visible area.
        let bestEl = null;
        let bestRatio = 0;
        ratios.current.forEach((ratio, el) => {
          if (ratio > bestRatio) {
            bestRatio = ratio;
            bestEl = el;
          }
        });

        if (bestEl && bestRatio > 0.15) {
          setActive(bestEl.getAttribute(attr));
        } else if (bestRatio <= 0.15) {
          setActive(null);
        }
      },
      {
        threshold: [0, 0.15, 0.25, 0.5, 0.75, 1],
        rootMargin: "0px",
      }
    );

    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, [attr]);

  return active;
}

export default useActiveSection;