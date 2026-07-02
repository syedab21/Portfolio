import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { MeshDistortMaterial } from "@react-three/drei";
import * as THREE from "three";
import type { Mesh } from "three";
import { makeSunTexture } from "../textures/planetTextures";

export function Sun({ isMobile = false }: { isMobile?: boolean }) {
  const mesh = useRef<Mesh>(null);
  // Smaller sun texture on mobile — the sun is the single largest
  // continuously-visible object, so this is worth its own budget.
  const sunTex = useMemo(() => makeSunTexture(isMobile ? 320 : 512), [isMobile]);
  const segments = isMobile ? 64 : 128;

  useFrame((s) => {
    if (!mesh.current) return;
    mesh.current.rotation.y = s.clock.elapsedTime * 0.04;
  });

  return (
    <>
      {/* Layered corona — several soft back-facing shells fading outward,
          closer to how a real corona's brightness falls off than a single
          flat glow. Desktop gets 3 shells; mobile collapses to 1 blended
          shell since these are alpha-blended, back-facing, and depth-write
          disabled — exactly the kind of overdraw that's expensive on
          mobile GPUs' tile-based renderers. */}
      {isMobile ? (
        <mesh scale={1.28}>
          <sphereGeometry args={[1.4, 20, 20]} />
          <meshBasicMaterial color="#ffaa33" transparent opacity={0.08} side={THREE.BackSide} depthWrite={false} />
        </mesh>
      ) : (
        <>
          <mesh scale={1.45}>
            <sphereGeometry args={[1.4, 32, 32]} />
            <meshBasicMaterial color="#ff7700" transparent opacity={0.035} side={THREE.BackSide} depthWrite={false} />
          </mesh>
          <mesh scale={1.28}>
            <sphereGeometry args={[1.4, 32, 32]} />
            <meshBasicMaterial color="#ff9900" transparent opacity={0.06} side={THREE.BackSide} depthWrite={false} />
          </mesh>
          <mesh scale={1.12}>
            <sphereGeometry args={[1.4, 32, 32]} />
            <meshBasicMaterial color="#ffcc55" transparent opacity={0.12} side={THREE.BackSide} depthWrite={false} />
          </mesh>
        </>
      )}

      <mesh ref={mesh}>
        <sphereGeometry args={[1.4, segments, segments]} />
        <MeshDistortMaterial
          map={sunTex}
          distort={0.12}
          speed={1.2}
          roughness={1}
          metalness={0}
          emissive="#ff8800"
          emissiveIntensity={1.6}
          emissiveMap={sunTex}
        />
      </mesh>
    </>
  );
}

export default Sun;
