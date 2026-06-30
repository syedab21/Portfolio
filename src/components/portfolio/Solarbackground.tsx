import { lazy, Suspense, useEffect, useState } from "react";
import { useActiveSection } from "@/components/portfolio/useActiveSection";
import { prefersReducedMotion } from "@/components/portfolio/useReducedMotion";
import { FallbackOrb } from "@/components/portfolio/FallbackOrb";

const Scene3D = lazy(() => import("@/components/portfolio/Scene3D"));

function shouldLoad3D(): boolean {
  if (typeof window === "undefined") return false;
  if (prefersReducedMotion()) return false;
  const nav = navigator as Navigator & {
    connection?: { saveData?: boolean; effectiveType?: string };
    deviceMemory?: number;
  };
  if (nav.connection?.saveData) return false;
  if (nav.connection?.effectiveType && /2g/.test(nav.connection.effectiveType)) return false;
  if ((nav.deviceMemory ?? 8) < 4) return false;
  const cores = navigator.hardwareConcurrency ?? 8;
  if (cores <= 4 && window.innerWidth < 768) return false;
  return true;
}

export function SolarBackground() {
  const [enable3D, setEnable3D] = useState(false);
  const activePlanet = useActiveSection();

  useEffect(() => {
    if (!shouldLoad3D()) return;
    const schedule =
      (window as Window & { requestIdleCallback?: (cb: () => void) => number })
        .requestIdleCallback ?? ((cb: () => void) => setTimeout(cb, 1));
    schedule(() => setEnable3D(true));
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 z-0">
      {enable3D ? (
        <Suspense fallback={<FallbackOrb />}>
          <Scene3D activePlanet={activePlanet} />
        </Suspense>
      ) : (
        <FallbackOrb />
      )}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,var(--noir)_85%)]" />
    </div>
  );
}