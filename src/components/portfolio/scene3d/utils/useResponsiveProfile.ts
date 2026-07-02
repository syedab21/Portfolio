import { useThree } from "@react-three/fiber";

/**
 * Tracks viewport size/aspect so the scene can adapt framing for phones
 * (narrow, portrait, often touch + lower GPU budget) vs. desktop.
 *
 * Must be called from inside <Canvas> (it uses useThree). For the
 * pre-mount guess (camera/dpr set before first paint), see
 * getInitialIsMobile() below instead.
 */
export function useResponsiveProfile() {
  const { size } = useThree();
  const isPortrait = size.height > size.width;
  // "Mobile" here means narrow viewport, not literally phone hardware —
  // this also helps small embedded/sidebar layouts on desktop.
  const isMobile = size.width < 760 || (isPortrait && size.width < 900);
  return { isMobile, isPortrait, width: size.width, height: size.height };
}

/**
 * Best-effort guess made BEFORE the canvas mounts (so we can pick sane
 * initial camera/dpr/texture-resolution settings before first paint).
 * The live, reactive value during runtime comes from useResponsiveProfile.
 */
export function getInitialIsMobile(): boolean {
  if (typeof window === "undefined") return false;
  return window.innerWidth < 760 || (window.innerHeight > window.innerWidth && window.innerWidth < 900);
}
