import { useMemo } from "react";
import * as THREE from "three";
import { makeSaturnRingTexture } from "../textures/planetTextures";

export function SaturnRings({ innerR, outerR }: { innerR: number; outerR: number }) {
  const tex = useMemo(() => makeSaturnRingTexture(), []);

  return (
    <mesh rotation={[Math.PI * 0.42, 0.2, 0]}>
      <ringGeometry args={[innerR, outerR, 128]} />
      <meshStandardMaterial
        map={tex}
        transparent
        opacity={0.85}
        side={THREE.DoubleSide}
        depthWrite={false}
        roughness={1}
        metalness={0}
      />
    </mesh>
  );
}

export default SaturnRings;
