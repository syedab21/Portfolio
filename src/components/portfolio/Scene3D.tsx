import { Suspense, useMemo } from "react";
import { Canvas } from "@react-three/fiber";
import * as THREE from "three";
import { Sun } from "./scene3d/components/Sun";
import { OrbitPath } from "./scene3d/components/OrbitPath";
import { Planet, type PlanetPositions } from "./scene3d/components/Planet";
import { Stars } from "./scene3d/components/Stars";
import { CameraRig } from "./scene3d/components/CameraRig";
import { usePlanetDefs } from "./scene3d/config/planets";
import { useResponsiveProfile, getInitialIsMobile } from "./scene3d/utils/useResponsiveProfile";

// =====================================================================
// Scene
// =====================================================================

export function Scene3D({
  paused = false,
  activePlanet = null,
}: {
  paused?: boolean;
  activePlanet?: string | null;
}) {
  const normalizedActive = activePlanet?.toLowerCase() ?? null;

  // Initial guess for mobile, refined every frame by useResponsiveProfile
  // once the canvas has measured its real size. Using window here only
  // picks a sane starting camera/dpr/texture-resolution before first
  // paint; it does not re-run on resize (SceneContent below handles the
  // parts that legitimately need to stay live, like segments/star count).
  const initialIsMobile = useMemo(() => getInitialIsMobile(), []);

  return (
    <Canvas
      camera={{ position: [0, initialIsMobile ? 11 : 8, initialIsMobile ? 24 : 18], fov: initialIsMobile ? 62 : 55 }}
      // Mobile: cap devicePixelRatio harder (1 - 1.25 instead of 1 - 2).
      // DPR is the single biggest fill-rate multiplier — a DPR-2 phone
      // screen is already rendering 4x the pixels of DPR-1, and this scene
      // has a lot of transparent overdraw (atmospheres, clouds, corona).
      dpr={initialIsMobile ? [1, 1.25] : [1, 2]}
      gl={{
        // Antialiasing is one of the more expensive per-pixel costs on
        // mobile GPUs and is the first thing worth cutting for smoothness;
        // the soft glow/atmosphere layers already hide most jaggies.
        antialias: !initialIsMobile,
        alpha: true,
        // "high-performance" pushes discrete GPU selection on laptops but
        // can cause a mobile SoC to clock up, run hot, and thermal-throttle
        // mid-session, which shows up as a slow crawl of frame drops a few
        // minutes in — "default" lets the OS pick a steadier power state.
        powerPreference: initialIsMobile ? "default" : "high-performance",
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.15,
      }}
      frameloop={paused ? "never" : "always"}
      performance={{ min: initialIsMobile ? 0.5 : 0.4 }}
    >
      <Suspense fallback={null}>
        <SceneContent normalizedActive={normalizedActive} initialIsMobile={initialIsMobile} />
      </Suspense>
    </Canvas>
  );
}

/**
 * Lives inside the Canvas so it can call useThree() for real measured
 * viewport size — this is what drives every mobile-specific adjustment
 * (segment counts, star count, camera distance/FOV, ring/atmosphere detail,
 * lighting complexity).
 */
function SceneContent({
  normalizedActive,
  initialIsMobile,
}: {
  normalizedActive: string | null;
  initialIsMobile: boolean;
}) {
  const { isMobile } = useResponsiveProfile();

  // Textures are generated once at mount using the pre-mount guess, not the
  // live/reactive isMobile — regenerating multi-hundred-KB canvas textures
  // on every resize/orientation event would itself be the jank we're trying
  // to remove. Geometry detail (segments/stars/lights) below IS reactive,
  // since changing a sphere's segment count is cheap by comparison.
  const planets = usePlanetDefs(initialIsMobile);

  // Shared registry: planets write their live position, the camera rig reads it.
  const positions = useMemo<PlanetPositions>(() => new Map(), []);

  const segments = isMobile ? 18 : 48;
  const starCount = isMobile ? 500 : 1400;

  return (
    <>
      <ambientLight intensity={0.16} />
      <pointLight position={[0, 0, 0]} intensity={9.0} color="#fff5c0" distance={34} decay={1.3} />
      {/* Desktop gets a second warm rim light + a faint cool fill from
          "space"; mobile drops both — three real-time lights hitting every
          fragment of every planet's PBR material adds up fast, and the
          scene reads almost identically with just the primary sun light
          plus ambient. */}
      {!isMobile && (
        <>
          <pointLight position={[0, 0, 0]} intensity={4.5} color="#ff9900" distance={24} decay={1.8} />
          <directionalLight position={[-10, 5, -10]} intensity={0.22} color="#8899ff" />
        </>
      )}

      <Sun isMobile={isMobile} />

      {planets.map((p) => (
        <OrbitPath key={p.name + "-orbit"} radius={p.orbitR} />
      ))}

      {planets.map((p) => (
        <Planet
          key={p.name}
          def={p}
          positions={positions}
          active={normalizedActive === p.name.toLowerCase()}
          segments={segments}
          isMobile={isMobile}
        />
      ))}

      <Stars count={starCount} />

      <CameraRig activePlanet={normalizedActive} planets={planets} positions={positions} isMobile={isMobile} />
    </>
  );
}

export default Scene3D;
