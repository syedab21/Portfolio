import { Canvas, useFrame } from "@react-three/fiber";
import { Float, MeshDistortMaterial } from "@react-three/drei";
import { useMemo, useRef, Suspense } from "react";
import type { Mesh, Group } from "three";

function GoldenOrb() {
  const mesh = useRef<Mesh>(null);
  useFrame((state) => {
    if (!mesh.current) return;
    mesh.current.rotation.x = state.clock.elapsedTime * 0.15;
    mesh.current.rotation.y = state.clock.elapsedTime * 0.2;
  });
  return (
    <Float speed={1.4} rotationIntensity={0.6} floatIntensity={1.2}>
      <mesh ref={mesh} scale={1.6}>
        <icosahedronGeometry args={[1, 2]} />
        <MeshDistortMaterial
          color="#c9a84c"
          distort={0.4}
          speed={1.6}
          roughness={0.15}
          metalness={0.95}
        />
      </mesh>
    </Float>
  );
}

function Particles() {
  const group = useRef<Group>(null);
  useFrame((state) => {
    if (!group.current) return;
    group.current.rotation.y = state.clock.elapsedTime * 0.05;
  });
  const items = useMemo(() => {
    const count = 40;
    return Array.from({ length: count }, (_, i) => {
      const r = 4 + Math.random() * 3;
      const t = (i / count) * Math.PI * 2;
      const p = Math.acos(2 * Math.random() - 1);
      return [
        r * Math.sin(p) * Math.cos(t),
        r * Math.sin(p) * Math.sin(t),
        r * Math.cos(p),
      ] as const;
    });
  }, []);
  const geom = useMemo(() => <sphereGeometry args={[0.018, 6, 6]} />, []);
  return (
    <group ref={group}>
      {items.map((pos, i) => (
        <mesh key={i} position={pos as unknown as [number, number, number]}>
          {geom}
          <meshBasicMaterial color="#f0d78c" />
        </mesh>
      ))}
    </group>
  );
}

export function Scene3D({ paused = false }: { paused?: boolean } = {}) {
  return (
    <Canvas
      camera={{ position: [0, 0, 5], fov: 45 }}
      dpr={[1, 1.5]}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      frameloop={paused ? "never" : "always"}
      performance={{ min: 0.5 }}
    >
      <Suspense fallback={null}>
        <ambientLight intensity={0.55} />
        <directionalLight position={[5, 5, 5]} intensity={1.4} color="#f0d78c" />
        <pointLight position={[-5, -5, -5]} intensity={0.9} color="#c9a84c" />
        <pointLight position={[3, -3, 2]} intensity={0.5} color="#ffe9a8" />
        <GoldenOrb />
        <Particles />
      </Suspense>
    </Canvas>
  );
}

export default Scene3D;