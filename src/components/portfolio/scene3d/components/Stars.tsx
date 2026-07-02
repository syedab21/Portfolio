import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { Points } from "three";
import { seededRandom } from "../utils/random";

export function Stars({ count }: { count: number }) {
  const pointsRef = useRef<Points>(null);

  // Build once: positions on a large sphere shell (so stars never appear to
  // orbit past planets), with varied size/brightness per star and a faint
  // warm/cool color drift, the way real starfields read — not uniform white dots.
  const { positions, colors, sizes } = useMemo(() => {
    const rand = seededRandom(99);
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const tmpColor = { r: 0, g: 0, b: 0 };

    // Local tiny HSL->RGB helper so we don't need to import THREE.Color
    // just for this — keeps the star-buffer build cheap on mobile where
    // `count` can still be several hundred iterations.
    const setHSL = (h: number, s: number, l: number) => {
      const hue2rgb = (p: number, q: number, t: number) => {
        if (t < 0) t += 1;
        if (t > 1) t -= 1;
        if (t < 1 / 6) return p + (q - p) * 6 * t;
        if (t < 1 / 2) return q;
        if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
        return p;
      };
      if (s === 0) {
        tmpColor.r = tmpColor.g = tmpColor.b = l;
      } else {
        const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
        const p = 2 * l - q;
        tmpColor.r = hue2rgb(p, q, h + 1 / 3);
        tmpColor.g = hue2rgb(p, q, h);
        tmpColor.b = hue2rgb(p, q, h - 1 / 3);
      }
    };

    for (let i = 0; i < count; i++) {
      // Uniform random point on a sphere shell, radius jittered so the
      // field reads as volumetric rather than a flat dome.
      const r = 28 + rand() * 22;
      const u = rand();
      const v = rand();
      const theta = 2 * Math.PI * u;
      const phi = Math.acos(2 * v - 1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.cos(phi);
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

      // Most stars are dim and white; a minority skew warm (red giants) or
      // cool blue (hot young stars), matching real stellar color distribution.
      const colorRoll = rand();
      if (colorRoll < 0.08) setHSL(0.58, 0.6, 0.75); // blue-white
      else if (colorRoll < 0.16) setHSL(0.07, 0.55, 0.7); // warm amber
      else setHSL(0.0, 0.0, 0.85 + rand() * 0.15); // white

      colors[i * 3] = tmpColor.r;
      colors[i * 3 + 1] = tmpColor.g;
      colors[i * 3 + 2] = tmpColor.b;

      // Power-law-ish size distribution: mostly small, a few standout bright stars.
      sizes[i] = Math.pow(rand(), 3.2) * 0.16 + 0.025;
    }

    return { positions, colors, sizes };
  }, [count]);

  // Subtle twinkle via per-star opacity flicker is intentionally tiny and
  // slow — real naked-eye twinkle is faint, not a strobe.
  useFrame((s) => {
    if (!pointsRef.current) return;
    pointsRef.current.rotation.y = s.clock.elapsedTime * 0.0015;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
        <bufferAttribute attach="attributes-size" args={[sizes, 1]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.09}
        vertexColors
        transparent
        opacity={0.9}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
}

export default Stars;
