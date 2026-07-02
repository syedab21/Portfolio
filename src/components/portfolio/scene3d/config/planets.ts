import { useMemo } from "react";
import type { PlanetDef } from "../components/Planet";
import {
  makeEarthTexture,
  makeEarthCloudTexture,
  makeEarthRoughnessTexture,
  makeMercuryTexture,
  makeVenusTexture,
  makeMarsTexture,
  makeGasGiantTexture,
} from "../textures/planetTextures";

/**
 * Builds all planet definitions, generating each planet's canvas texture
 * at a resolution scaled to `isMobile`. This is decided once (from the
 * pre-mount window-size guess), not re-run on resize — regenerating 2K
 * canvas textures on every orientation change would itself cause jank,
 * so this trades a small one-time accuracy loss for zero resize cost.
 */
export function usePlanetDefs(isMobile: boolean): PlanetDef[] {
  // Desktop keeps the original resolutions; mobile roughly halves them.
  // Texture generation + GPU upload cost scales with size^2, so this is
  // a ~4x reduction in texture memory and canvas-fill work per planet.
  const earthSize = isMobile ? 512 : 1024;
  const earthRoughSize = isMobile ? 256 : 512;
  const earthCloudSize = isMobile ? 512 : 1024;
  const rockySize = isMobile ? 384 : 768;
  const gasGiantSizeLg = isMobile ? 512 : 1024;
  const gasGiantSizeSm = isMobile ? 256 : 512;

  const earthTex = useMemo(() => makeEarthTexture(earthSize), [earthSize]);
  const earthRoughnessTex = useMemo(() => makeEarthRoughnessTexture(earthRoughSize), [earthRoughSize]);
  const earthCloudTex = useMemo(() => makeEarthCloudTexture(earthCloudSize), [earthCloudSize]);
  const mercuryTex = useMemo(() => makeMercuryTexture(rockySize), [rockySize]);
  const venusTex = useMemo(() => makeVenusTexture(rockySize), [rockySize]);
  const marsTex = useMemo(() => makeMarsTexture(rockySize), [rockySize]);

  const jupiterTex = useMemo(
    () =>
      makeGasGiantTexture(
        gasGiantSizeLg,
        "#c88b3a",
        ["#a8682c", "#dba868", "#8f5a26", "#e0b87a", "#9c6530", "#c89a5e", "#7a4d22"],
        { spotColor: "rgba(180,75,45,0.55)", spotY: 0.6, turbulence: 1.3 }
      ),
    [gasGiantSizeLg]
  );

  const saturnTex = useMemo(
    () =>
      makeGasGiantTexture(
        gasGiantSizeLg,
        "#d4b483",
        ["#c4a06e", "#e6cd9c", "#b8925f", "#dcbb87", "#cba872"],
        { turbulence: 0.5 }
      ),
    [gasGiantSizeLg]
  );

  const uranusTex = useMemo(
    () => makeGasGiantTexture(gasGiantSizeSm, "#7de8e8", ["#6fd9d9", "#8eeeee", "#74dcdc"], { turbulence: 0.2 }),
    [gasGiantSizeSm]
  );

  const neptuneTex = useMemo(
    () =>
      makeGasGiantTexture(gasGiantSizeSm, "#3f54ba", ["#3149aa", "#5267c8", "#2c3f96", "#4a5fc0"], {
        spotColor: "rgba(20,28,70,0.5)",
        spotY: 0.42,
        turbulence: 0.8,
      }),
    [gasGiantSizeSm]
  );

  return useMemo<PlanetDef[]>(
    () => [
      {
        name: "Mercury",
        radius: 0.09,
        orbitR: 2.2,
        speed: 0.87,
        phase: 0.5,
        color: "#b5b5b5",
        texture: mercuryTex,
        roughness: 0.95,
      },
      {
        name: "Venus",
        radius: 0.17,
        orbitR: 3.0,
        speed: 0.62,
        phase: 2.1,
        color: "#e8cda0",
        texture: venusTex,
        emissive: "#c8a060",
        emissiveIntensity: 0.15,
        atmosphereColor: "#ffcc88",
        roughness: 0.85,
      },
      {
        name: "Earth",
        radius: 0.18,
        orbitR: 4.0,
        speed: 0.45,
        phase: 1.0,
        color: "#1a4fa0",
        texture: earthTex,
        roughnessMap: earthRoughnessTex,
        cloudTexture: earthCloudTex,
        atmosphereColor: "#4499ff",
        roughness: 0.6,
      },
      {
        name: "Mars",
        radius: 0.13,
        orbitR: 5.1,
        speed: 0.32,
        phase: 3.5,
        color: "#c1440e",
        texture: marsTex,
        emissive: "#8b2500",
        emissiveIntensity: 0.05,
        atmosphereColor: "#ff6633",
        roughness: 0.9,
      },
      {
        name: "Jupiter",
        radius: 0.45,
        orbitR: 6.8,
        speed: 0.18,
        phase: 0.8,
        color: "#c88b3a",
        texture: jupiterTex,
        atmosphereColor: "#d4a060",
        roughness: 0.7,
      },
      {
        name: "Saturn",
        radius: 0.38,
        orbitR: 8.4,
        speed: 0.12,
        phase: 4.2,
        color: "#d4b483",
        texture: saturnTex,
        rings: true,
        roughness: 0.75,
      },
      {
        name: "Uranus",
        radius: 0.28,
        orbitR: 10.0,
        speed: 0.08,
        phase: 1.8,
        color: "#7de8e8",
        texture: uranusTex,
        atmosphereColor: "#aaffff",
        roughness: 0.6,
        tilt: 0.3,
      },
      {
        name: "Neptune",
        radius: 0.26,
        orbitR: 11.6,
        speed: 0.06,
        phase: 5.0,
        color: "#3f54ba",
        texture: neptuneTex,
        emissive: "#2233aa",
        emissiveIntensity: 0.1,
        atmosphereColor: "#5566ff",
        roughness: 0.65,
        tilt: 0.15,
      },
    ],
    [mercuryTex, venusTex, earthTex, earthRoughnessTex, earthCloudTex, marsTex, jupiterTex, saturnTex, uranusTex, neptuneTex]
  );
}
