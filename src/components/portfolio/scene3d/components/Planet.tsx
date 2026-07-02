import { memo, useEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { Group, Mesh } from "three";
import { SaturnRings } from "./SaturnRings";

export interface PlanetDef {
  name: string;
  radius: number;
  orbitR: number;
  speed: number;
  phase: number;
  color: string;
  emissive?: string;
  emissiveIntensity?: number;
  roughness?: number;
  roughnessMap?: THREE.CanvasTexture;
  texture?: THREE.CanvasTexture;
  cloudTexture?: THREE.CanvasTexture;
  rings?: boolean;
  atmosphereColor?: string;
  tilt?: number;
}

/**
 * Each planet writes its *current world position* into a shared registry
 * every frame. The camera rig reads from this registry to know where to fly,
 * so the camera always tracks the planet's live orbital position rather than
 * a stale snapshot.
 */
export type PlanetPositions = Map<string, THREE.Vector3>;

function PlanetImpl({
  def,
  active,
  positions,
  segments,
  isMobile,
}: {
  def: PlanetDef;
  active: boolean;
  positions: PlanetPositions;
  segments: number;
  isMobile: boolean;
}) {
  const groupRef = useRef<Group>(null);
  const meshRef = useRef<Mesh>(null);
  const cloudMeshRef = useRef<Mesh>(null);
  const matRef = useRef<THREE.MeshStandardMaterial>(null);
  const atmosphereRef = useRef<THREE.MeshStandardMaterial>(null);
  const haloRef = useRef<THREE.MeshStandardMaterial>(null);

  useEffect(() => {
    positions.set(def.name.toLowerCase(), new THREE.Vector3());
    return () => {
      positions.delete(def.name.toLowerCase());
    };
  }, [def.name, positions]);

  const baseEmissive = def.emissiveIntensity ?? 0;

  useFrame((s, delta) => {
    if (!groupRef.current) return;
    const t = s.clock.elapsedTime * def.speed + def.phase;
    const tilt = def.tilt ?? 0;
    groupRef.current.position.x = Math.cos(t) * def.orbitR;
    groupRef.current.position.z = Math.sin(t) * def.orbitR;
    groupRef.current.position.y = Math.sin(t) * Math.sin(tilt) * def.orbitR * 0.08;
    if (meshRef.current) meshRef.current.rotation.y = s.clock.elapsedTime * 0.4;
    // Clouds drift at a slightly different rate than the solid surface —
    // real atmospheric circulation isn't locked to a planet's rotation.
    if (cloudMeshRef.current) cloudMeshRef.current.rotation.y = s.clock.elapsedTime * 0.52;

    // Publish live world position for the camera rig to track
    const entry = positions.get(def.name.toLowerCase());
    if (entry) entry.copy(groupRef.current.position);

    // Planets stay vivid all the time; the active one gets an extra glow
    // boost so it visibly pops when the camera arrives.
    if (matRef.current) {
      matRef.current.opacity = 1;
      const targetEmissive = active ? baseEmissive + 0.9 : baseEmissive + 0.35;
      matRef.current.emissiveIntensity = THREE.MathUtils.damp(
        matRef.current.emissiveIntensity,
        targetEmissive,
        4,
        delta
      );
    }
    if (atmosphereRef.current) {
      const targetOpacity = active ? 0.4 : 0.22;
      atmosphereRef.current.opacity = THREE.MathUtils.damp(atmosphereRef.current.opacity, targetOpacity, 4, delta);
    }
    // Halo is desktop-only (see render below), so only touch it there.
    if (haloRef.current) {
      const targetOpacity = active ? 0.22 : 0;
      haloRef.current.opacity = THREE.MathUtils.damp(haloRef.current.opacity, targetOpacity, 4, delta);
    }
  });

  return (
    <group ref={groupRef}>
      <mesh ref={meshRef}>
        <sphereGeometry args={[def.radius, segments, segments]} />
        <meshStandardMaterial
          ref={matRef}
          map={def.texture}
          roughnessMap={def.roughnessMap}
          color={def.texture ? undefined : def.color}
          emissive={def.emissive ?? def.atmosphereColor ?? "#ffffff"}
          emissiveIntensity={baseEmissive + 0.35}
          roughness={def.roughness ?? 0.8}
          metalness={def.roughnessMap ? 0.15 : 0.05}
          transparent
          opacity={1}
        />
      </mesh>

      {/* Independent cloud shell — sits just above the surface and rotates
          at its own rate, casting a soft layered look rather than clouds
          painted flat onto the rock/ocean texture. */}
      {def.cloudTexture && (
        <mesh ref={cloudMeshRef}>
          <sphereGeometry args={[def.radius * 1.018, segments, segments]} />
          <meshStandardMaterial
            map={def.cloudTexture}
            transparent
            opacity={0.85}
            depthWrite={false}
            roughness={1}
          />
        </mesh>
      )}

      {def.atmosphereColor && (
        <mesh>
          <sphereGeometry
            args={[
              def.radius * 1.12,
              Math.max(12, Math.round(segments * 0.7)),
              Math.max(12, Math.round(segments * 0.7)),
            ]}
          />
          <meshStandardMaterial
            ref={atmosphereRef}
            color={def.atmosphereColor}
            transparent
            opacity={0.18}
            side={THREE.BackSide}
            depthWrite={false}
          />
        </mesh>
      )}

      {/* Wide soft halo — fades in only when this planet is the active one.
          Skipped entirely on mobile: it's a big alpha-blended back-facing
          sphere with depthWrite off, which is exactly the kind of overdraw
          that costs the most on mobile GPUs relative to how subtle it looks. */}
      {def.atmosphereColor && !isMobile && (
        <mesh>
          <sphereGeometry args={[def.radius * 1.6, 24, 24]} />
          <meshStandardMaterial
            ref={haloRef}
            color={def.atmosphereColor}
            transparent
            opacity={0}
            side={THREE.BackSide}
            depthWrite={false}
          />
        </mesh>
      )}

      {def.rings && <SaturnRings innerR={def.radius * 1.4} outerR={def.radius * 2.4} />}
    </group>
  );
}

// Planets re-render whenever the parent list re-renders; memoizing on the
// props that actually change (active flag, segment count) avoids redundant
// reconciliation work across 8 planets every time activePlanet flips.
export const Planet = memo(PlanetImpl);
export default Planet;
