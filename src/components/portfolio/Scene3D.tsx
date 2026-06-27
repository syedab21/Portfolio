import { Canvas, useFrame } from "@react-three/fiber";
import { Float, MeshDistortMaterial, Environment } from "@react-three/drei";
import { useRef, Suspense } from "react";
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
        <icosahedronGeometry args={[1, 4]} />
        <MeshDistortMaterial
          color="#c9a84c"
          distort={0.45}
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
  const count = 80;
  const items = Array.from({ length: count }, (_, i) => {
    const r = 4 + Math.random() * 3;
    const t = (i / count) * Math.PI * 2;
    const p = Math.acos(2 * Math.random() - 1);
    return [r * Math.sin(p) * Math.cos(t), r * Math.sin(p) * Math.sin(t), r * Math.cos(p)] as const;
  });
  return (
    <group ref={group}>
      {items.map((pos, i) => (
        <mesh key={i} position={pos as unknown as [number, number, number]}>
          <sphereGeometry args={[0.018, 8, 8]} />
          <meshBasicMaterial color="#f0d78c" />
        </mesh>
      ))}
    </group>
  );
}

export function Scene3D() {
  return (
    <Canvas
      camera={{ position: [0, 0, 5], fov: 45 }}
      dpr={[1, 2]}
      gl={{ antialias: true, alpha: true }}
    >
      <Suspense fallback={null}>
        <ambientLight intensity={0.4} />
        <directionalLight position={[5, 5, 5]} intensity={1.2} color="#f0d78c" />
        <pointLight position={[-5, -5, -5]} intensity={0.8} color="#c9a84c" />
        <GoldenOrb />
        <Particles />
        <Environment preset="sunset" />
      </Suspense>
    </Canvas>
  );
}