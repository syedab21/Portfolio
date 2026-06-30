import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { MeshDistortMaterial } from "@react-three/drei";
import { useMemo, useRef, useEffect, Suspense } from "react";
import * as THREE from "three";
import type { Mesh, Group, Points } from "three";

// =====================================================================
// Responsive viewport helper
// =====================================================================

/**
 * Tracks viewport size/aspect so the scene can adapt framing for phones
 * (narrow, portrait, often touch + lower GPU budget) vs. desktop.
 */
function useResponsiveProfile() {
  const { size } = useThree();
  const isPortrait = size.height > size.width;
  // "Mobile" here means narrow viewport, not literally phone hardware —
  // this also helps small embedded/sidebar layouts on desktop.
  const isMobile = size.width < 760 || (isPortrait && size.width < 900);
  return { isMobile, isPortrait, width: size.width, height: size.height };
}

// =====================================================================
// Procedural textures
// =====================================================================

function makeEarthTexture(size = 1024): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;

  // Deep ocean base with a subtle latitude gradient (darker at poles).
  const oceanGrad = ctx.createLinearGradient(0, 0, 0, size);
  oceanGrad.addColorStop(0, "#0b2a55");
  oceanGrad.addColorStop(0.5, "#1a4fa0");
  oceanGrad.addColorStop(1, "#0b2a55");
  ctx.fillStyle = oceanGrad;
  ctx.fillRect(0, 0, size, size);

  // Subtle ocean current/depth banding so water doesn't read as flat color
  const oceanRand = seededRandom(66);
  for (let i = 0; i < 60; i++) {
    const y = oceanRand() * size;
    const x = oceanRand() * size;
    const r = 40 + oceanRand() * 100;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, "rgba(40,90,160,0.15)");
    g.addColorStop(1, "rgba(40,90,160,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const continents = [
    { x: 0.18, y: 0.38, rx: 0.13, ry: 0.17 },
    { x: 0.55, y: 0.32, rx: 0.11, ry: 0.13 },
    { x: 0.72, y: 0.44, rx: 0.09, ry: 0.11 },
    { x: 0.64, y: 0.63, rx: 0.06, ry: 0.05 },
    { x: 0.38, y: 0.2, rx: 0.05, ry: 0.04 },
    { x: 0.22, y: 0.62, rx: 0.07, ry: 0.09 },
    { x: 0.85, y: 0.25, rx: 0.04, ry: 0.05 },
  ];
  const terrainRand = seededRandom(78);
  continents.forEach((c, ci) => {
    const cx = c.x * size, cy = c.y * size;
    const rx = c.rx * size, ry = c.ry * size;

    const path = () => {
      ctx.beginPath();
      for (let a = 0; a <= Math.PI * 2; a += 0.05) {
        const n =
          0.82 +
          0.14 * Math.sin(a * 5.3 + ci) * Math.cos(a * 3.1 + ci * 0.7) +
          0.06 * Math.sin(a * 11 + ci * 2);
        const px = cx + Math.cos(a) * rx * n;
        const py = cy + Math.sin(a) * ry * n;
        a === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      }
      ctx.closePath();
    };

    // Shallow coastal water rim (lighter, slightly turquoise) before land
    ctx.save();
    path();
    ctx.scale(1, 1);
    ctx.restore();
    const coastG = ctx.createRadialGradient(cx, cy, Math.max(rx, ry) * 0.78, cx, cy, Math.max(rx, ry) * 1.08);
    coastG.addColorStop(0, "rgba(70,140,160,0.45)");
    coastG.addColorStop(1, "rgba(70,140,160,0)");
    ctx.fillStyle = coastG;
    path();
    ctx.fill();

    // Land mass with mixed terrain tones — forest green, drier olive,
    // and mountainous grey-brown patches rather than one flat gradient.
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(rx, ry));
    g.addColorStop(0, "#3f9a4a");
    g.addColorStop(0.45, "#2d7a3a");
    g.addColorStop(0.75, "#5a7a3a");
    g.addColorStop(1, "#1e5c28");
    ctx.fillStyle = g;
    path();
    ctx.fill();

    // Speckled terrain texture inside the landmass (mountains/desert patches)
    ctx.save();
    path();
    ctx.clip();
    for (let i = 0; i < 140; i++) {
      const tx = cx + (terrainRand() - 0.5) * rx * 2.2;
      const ty = cy + (terrainRand() - 0.5) * ry * 2.2;
      const tr = 3 + terrainRand() * 10;
      const tone = terrainRand();
      const color =
        tone < 0.3
          ? `rgba(120,110,90,${0.15 + terrainRand() * 0.15})` // mountain grey-brown
          : tone < 0.55
          ? `rgba(160,150,80,${0.12 + terrainRand() * 0.15})` // arid olive
          : `rgba(25,80,35,${0.12 + terrainRand() * 0.15})`; // dense forest
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(tx, ty, tr, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  });

  // Polar ice caps
  ["rgba(240,248,255,0.95)", "rgba(240,248,255,0.9)"].forEach((c, i) => {
    const yy = i === 0 ? 0 : size;
    const g2 = ctx.createRadialGradient(size / 2, yy, 0, size / 2, yy, size * 0.16);
    g2.addColorStop(0, c);
    g2.addColorStop(1, "rgba(200,230,255,0)");
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, size, size);
  });

  return new THREE.CanvasTexture(canvas);
}

// Separate, mostly-transparent cloud layer rendered on its own shell so it
// can rotate at a slightly different rate than the surface — real cloud
// bands drift independently of a planet's solid-body rotation, and a
// detached layer also produces a soft shadow-on-cloud parallax as the
// camera moves, both of which read as more physically real than clouds
// baked into the surface texture.
function makeEarthCloudTexture(size = 1024): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  ctx.clearRect(0, 0, size, size);

  const cloudRand = seededRandom(55);
  // Large soft cloud systems
  for (let i = 0; i < 26; i++) {
    const x = cloudRand() * size;
    const y = size * (0.1 + cloudRand() * 0.8);
    const rx = 50 + cloudRand() * 120;
    const ry = rx * (0.35 + cloudRand() * 0.25);
    const g3 = ctx.createRadialGradient(x, y, 0, x, y, Math.max(rx, ry));
    g3.addColorStop(0, "rgba(255,255,255,0.55)");
    g3.addColorStop(0.6, "rgba(255,255,255,0.25)");
    g3.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g3;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, ry / rx);
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Fine wispy streaks for texture
  for (let i = 0; i < 90; i++) {
    const x = cloudRand() * size;
    const y = cloudRand() * size;
    const rx = 10 + cloudRand() * 30;
    const ry = rx * 0.25;
    ctx.fillStyle = `rgba(255,255,255,${0.12 + cloudRand() * 0.18})`;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((cloudRand() - 0.5) * 0.6);
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  return new THREE.CanvasTexture(canvas);
}

// Roughness map for Earth: oceans are smooth/glossy (low roughness, picks
// up a specular highlight from the sun), land and ice are matte (high
// roughness). A single uniform roughness value can't represent this, so we
// derive a greyscale map from the same ocean/land layout.
function makeEarthRoughnessTexture(size = 512): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;

  // White = rough (land), black = smooth (ocean specular highlight)
  ctx.fillStyle = "#1a1a1a";
  ctx.fillRect(0, 0, size, size);

  const continents = [
    { x: 0.18, y: 0.38, rx: 0.13, ry: 0.17 },
    { x: 0.55, y: 0.32, rx: 0.11, ry: 0.13 },
    { x: 0.72, y: 0.44, rx: 0.09, ry: 0.11 },
    { x: 0.64, y: 0.63, rx: 0.06, ry: 0.05 },
    { x: 0.38, y: 0.2, rx: 0.05, ry: 0.04 },
    { x: 0.22, y: 0.62, rx: 0.07, ry: 0.09 },
    { x: 0.85, y: 0.25, rx: 0.04, ry: 0.05 },
  ];
  ctx.fillStyle = "#d8d8d8";
  continents.forEach((c, ci) => {
    const cx = c.x * size, cy = c.y * size;
    const rx = c.rx * size, ry = c.ry * size;
    ctx.beginPath();
    for (let a = 0; a <= Math.PI * 2; a += 0.08) {
      const n = 0.82 + 0.18 * Math.sin(a * 5.3 + ci) * Math.cos(a * 3.1 + ci * 0.7);
      const px = cx + Math.cos(a) * rx * n;
      const py = cy + Math.sin(a) * ry * n;
      a === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  });

  return new THREE.CanvasTexture(canvas);
}

// Small deterministic PRNG so every page load draws the same craters/storms
// (otherwise textures would reshuffle on every re-render).
function seededRandom(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s < 0 ? s + 2147483647 : s) / 2147483647;
  };
}

function makeMercuryTexture(size = 768): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const rand = seededRandom(11);

  // Base rock tone with subtle mottling
  ctx.fillStyle = "#9a958f";
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 400; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 4 + rand() * 14;
    const shade = 0.85 + rand() * 0.3;
    ctx.fillStyle = `rgba(${Math.round(150 * shade)},${Math.round(145 * shade)},${Math.round(138 * shade)},0.35)`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Craters: dark rim shadow + bright highlight, scattered by size
  const craterCount = 90;
  for (let i = 0; i < craterCount; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 3 + rand() * rand() * 38;

    const floor = ctx.createRadialGradient(x, y, 0, x, y, r);
    floor.addColorStop(0, "rgba(70,66,60,0.55)");
    floor.addColorStop(0.7, "rgba(90,86,78,0.35)");
    floor.addColorStop(1, "rgba(120,115,108,0)");
    ctx.fillStyle = floor;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();

    // bright rim highlight, offset toward upper-left as a fake light source
    ctx.strokeStyle = `rgba(200,195,185,${0.25 + rand() * 0.2})`;
    ctx.lineWidth = Math.max(1, r * 0.12);
    ctx.beginPath();
    ctx.arc(x - r * 0.15, y - r * 0.15, r * 0.92, 0, Math.PI * 2);
    ctx.stroke();
  }

  return new THREE.CanvasTexture(canvas);
}

function makeVenusTexture(size = 768): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const rand = seededRandom(22);

  ctx.fillStyle = "#e6c98a";
  ctx.fillRect(0, 0, size, size);

  // Hazy swirling cloud blobs, denser near the "equator"
  for (let i = 0; i < 60; i++) {
    const y = size * (0.15 + rand() * 0.7);
    const x = rand() * size;
    const rx = 30 + rand() * 90;
    const ry = rx * (0.25 + rand() * 0.3);
    const angle = (rand() - 0.5) * 0.8;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, Math.max(rx, ry));
    const warm = rand() > 0.5;
    g.addColorStop(0, warm ? "rgba(255,235,190,0.45)" : "rgba(190,150,90,0.35)");
    g.addColorStop(1, "rgba(220,190,130,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  return new THREE.CanvasTexture(canvas);
}

function makeMarsTexture(size = 768): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const rand = seededRandom(33);

  ctx.fillStyle = "#a8451f";
  ctx.fillRect(0, 0, size, size);

  // Darker dusty mottling
  for (let i = 0; i < 250; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 5 + rand() * 20;
    ctx.fillStyle = `rgba(${100 + rand() * 30},${50 + rand() * 20},${20 + rand() * 15},0.25)`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Valles Marineris-style canyon gash near the equator
  const canyonY = size * 0.52;
  ctx.save();
  ctx.strokeStyle = "rgba(60,28,15,0.5)";
  ctx.lineWidth = size * 0.018;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(size * 0.15, canyonY);
  for (let x = size * 0.15; x <= size * 0.78; x += size * 0.04) {
    const y = canyonY + Math.sin(x * 0.04) * size * 0.02;
    ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.restore();

  // Scattered impact craters, smaller/sparser than Mercury
  for (let i = 0; i < 35; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 3 + rand() * 16;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, "rgba(60,28,15,0.4)");
    g.addColorStop(1, "rgba(100,50,25,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // North polar ice cap
  const capG = ctx.createRadialGradient(size / 2, 0, 0, size / 2, 0, size * 0.16);
  capG.addColorStop(0, "rgba(245,240,235,0.9)");
  capG.addColorStop(1, "rgba(245,240,235,0)");
  ctx.fillStyle = capG;
  ctx.fillRect(0, 0, size, size * 0.16);

  return new THREE.CanvasTexture(canvas);
}

function makeGasGiantTexture(
  size: number,
  baseColor: string,
  bandColors: string[],
  options: { spotColor?: string; spotY?: number; turbulence?: number } = {}
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const rand = seededRandom(44);
  const turbulence = options.turbulence ?? 1;

  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, size, size);

  // Horizontal bands with wavy, turbulent edges, built from two overlaid
  // sine frequencies per band instead of one — real zonal jet streams have
  // both a large slow meander and finer ripple riding on top of it.
  const bandCount = bandColors.length;
  for (let b = 0; b < bandCount; b++) {
    const yCenter = (size / bandCount) * (b + 0.5);
    const thickness = (size / bandCount) * (0.7 + rand() * 0.5);
    const phase = rand() * Math.PI * 2;
    const phase2 = rand() * Math.PI * 2;
    const freq = 2 + rand() * 3;
    const freq2 = 6 + rand() * 8;

    ctx.beginPath();
    ctx.moveTo(0, yCenter - thickness / 2);
    for (let x = 0; x <= size; x += size / 96) {
      const wobble =
        Math.sin(x * 0.02 * freq + phase) * thickness * 0.16 * turbulence +
        Math.sin(x * 0.02 * freq2 + phase2) * thickness * 0.05 * turbulence;
      ctx.lineTo(x, yCenter - thickness / 2 + wobble);
    }
    for (let x = size; x >= 0; x -= size / 96) {
      const wobble =
        Math.sin(x * 0.02 * freq + phase + 1.3) * thickness * 0.16 * turbulence +
        Math.sin(x * 0.02 * freq2 + phase2 + 0.7) * thickness * 0.05 * turbulence;
      ctx.lineTo(x, yCenter + thickness / 2 + wobble);
    }
    ctx.closePath();
    ctx.fillStyle = bandColors[b];
    ctx.globalAlpha = 0.55;
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  // Fine turbulent streaks within bands for extra texture
  for (let i = 0; i < 110 * turbulence; i++) {
    const y = rand() * size;
    const x = rand() * size;
    const w = 16 + rand() * 70;
    const h = 1.5 + rand() * 3.5;
    ctx.fillStyle = `rgba(255,255,255,${0.04 + rand() * 0.06})`;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((rand() - 0.5) * 0.12);
    ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.restore();
  }

  // Small swirling eddies scattered at band boundaries — the turbulent
  // vortices visible where adjacent bands shear against each other.
  for (let i = 0; i < 14 * turbulence; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 6 + rand() * 16;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rand() * Math.PI * 2);
    ctx.strokeStyle = `rgba(255,255,255,${0.08 + rand() * 0.08})`;
    ctx.lineWidth = 1.2;
    for (let loop = 0; loop < 3; loop++) {
      ctx.beginPath();
      ctx.ellipse(0, 0, r * (1 - loop * 0.25), r * 0.4 * (1 - loop * 0.25), 0, 0.4, Math.PI * 1.6);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Optional great storm spot — built as an elongated rotating vortex with
  // internal swirl rings rather than a flat radial blob, closer to how the
  // Great Red Spot's banded interior actually looks.
  if (options.spotColor) {
    const sx = size * 0.62;
    const sy = size * (options.spotY ?? 0.58);
    const sw = size * 0.16;
    const sh = size * 0.1;
    const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, Math.max(sw, sh));
    g.addColorStop(0, options.spotColor);
    g.addColorStop(0.7, options.spotColor);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.save();
    ctx.translate(sx, sy);
    ctx.scale(1, sh / sw);
    ctx.beginPath();
    ctx.arc(0, 0, sw, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Internal swirl bands so the storm reads as rotating weather, not a dot
    ctx.save();
    ctx.translate(sx, sy);
    ctx.scale(1, sh / sw);
    for (let loop = 0; loop < 4; loop++) {
      ctx.strokeStyle = `rgba(255,255,255,${0.06 + loop * 0.015})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(0, 0, sw * (0.85 - loop * 0.18), sw * (0.85 - loop * 0.18), 0, 0.3, Math.PI * 1.5);
      ctx.stroke();
    }
    ctx.restore();
  }

  return new THREE.CanvasTexture(canvas);
}

function makeSunTexture(size = 512): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const rand = seededRandom(77);

  ctx.fillStyle = "#fff3b0";
  ctx.fillRect(0, 0, size, size);

  // Granulation: thousands of tiny convective cells, the real texture of a
  // photosphere, rendered as soft overlapping blobs in warm/hot tones.
  for (let i = 0; i < 900; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 2 + rand() * 6;
    const hot = rand() > 0.5;
    ctx.fillStyle = hot ? "rgba(255,238,170,0.5)" : "rgba(255,150,40,0.18)";
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // A few darker sunspot clusters
  for (let i = 0; i < 5; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 10 + rand() * 22;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, "rgba(160,60,10,0.45)");
    g.addColorStop(0.6, "rgba(200,100,20,0.25)");
    g.addColorStop(1, "rgba(255,200,100,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  return new THREE.CanvasTexture(canvas);
}

function Sun() {
  const mesh = useRef<Mesh>(null);
  const sunTex = useMemo(() => makeSunTexture(512), []);
  useFrame((s) => {
    if (!mesh.current) return;
    mesh.current.rotation.y = s.clock.elapsedTime * 0.04;
  });
  return (
    <>
      {/* Layered corona — several soft back-facing shells fading outward,
          closer to how a real corona's brightness falls off than a single flat glow. */}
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
      <mesh ref={mesh}>
        <sphereGeometry args={[1.4, 128, 128]} />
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

// =====================================================================
// Orbit path ring
// =====================================================================

function OrbitPath({ radius }: { radius: number }) {
  return (
    <mesh rotation={[Math.PI / 2, 0, 0]}>
      <ringGeometry args={[radius - 0.01, radius + 0.01, 128]} />
      <meshBasicMaterial
        color="#ffffff"
        transparent
        opacity={0.1}
        side={THREE.DoubleSide}
        depthWrite={false}
      />
    </mesh>
  );
}

// =====================================================================
// Saturn rings
// =====================================================================

function SaturnRings({ innerR, outerR }: { innerR: number; outerR: number }) {
  const tex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 1;
    const ctx = c.getContext("2d")!;
    const g = ctx.createLinearGradient(0, 0, 512, 0);
    g.addColorStop(0, "rgba(200,170,100,0)");
    g.addColorStop(0.1, "rgba(200,170,100,0.7)");
    g.addColorStop(0.3, "rgba(180,150,80,0.5)");
    g.addColorStop(0.5, "rgba(210,180,110,0.8)");
    g.addColorStop(0.7, "rgba(170,140,70,0.4)");
    g.addColorStop(0.9, "rgba(200,170,100,0.6)");
    g.addColorStop(1, "rgba(200,170,100,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 1);
    return new THREE.CanvasTexture(c);
  }, []);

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

// =====================================================================
// Generic planet
// =====================================================================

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

function Planet({
  def,
  active,
  positions,
  segments,
}: {
  def: PlanetDef;
  active: boolean;
  positions: PlanetPositions;
  segments: number;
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
          <sphereGeometry args={[def.radius * 1.12, Math.max(16, Math.round(segments * 0.7)), Math.max(16, Math.round(segments * 0.7))]} />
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

      {/* Wide soft halo — fades in only when this planet is the active one */}
      {def.atmosphereColor && (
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

// =====================================================================
// Starfield
// =====================================================================

function Stars({ count }: { count: number }) {
  const pointsRef = useRef<Points>(null);

  // Build once: positions on a large sphere shell (so stars never appear to
  // orbit past planets), with varied size/brightness per star and a faint
  // warm/cool color drift, the way real starfields read — not uniform white dots.
  const { positions, colors, sizes } = useMemo(() => {
    const rand = seededRandom(99);
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const tmpColor = new THREE.Color();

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
      if (colorRoll < 0.08) tmpColor.setHSL(0.58, 0.6, 0.75); // blue-white
      else if (colorRoll < 0.16) tmpColor.setHSL(0.07, 0.55, 0.7); // warm amber
      else tmpColor.setHSL(0.0, 0.0, 0.85 + rand() * 0.15); // white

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

// =====================================================================
// Camera rig — the part that makes scroll feel alive
// =====================================================================

const DEFAULT_LOOKAT = new THREE.Vector3(0, 0, 0);

interface CameraRigProps {
  activePlanet: string | null;
  planets: PlanetDef[];
  positions: PlanetPositions;
  isMobile: boolean;
}

// Quintic ease-in-out: slower, more deliberate settle than smootherstep,
// reads as a deliberate camera move rather than a spring catching up.
function easeInOutQuint(t: number) {
  return t < 0.5 ? 16 * t * t * t * t * t : 1 - Math.pow(-2 * t + 2, 5) / 2;
}

function computeFramingOffset(def: PlanetDef, livePos: THREE.Vector3, isMobile: boolean) {
  const dist = livePos.length();
  const dir = dist > 0.0001 ? livePos.clone().divideScalar(dist) : new THREE.Vector3(1, 0, 0);
  const mobileFactor = isMobile ? 1.6 : 1.0;
  const distance = Math.max(def.radius * 5.5 * mobileFactor, 1.0 * mobileFactor);
  return dir.multiplyScalar(distance).add(new THREE.Vector3(0, distance * 0.32, 0));
}

function CameraRig({ activePlanet, planets, positions, isMobile }: CameraRigProps) {
  const { camera } = useThree();

  // Default overview is pulled back and given a wider FOV on narrow/portrait
  // screens, otherwise the outer planets' orbits get clipped by the frame.
  const defaultCameraPos = useMemo(
    () => new THREE.Vector3(0, isMobile ? 11 : 8, isMobile ? 24 : 18),
    [isMobile]
  );

  // --- Flight state -----------------------------------------------------
  // A "flight" is a deliberate point-to-point camera move with its own
  // fixed duration and eased progress — independent of frame rate and
  // independent of how fast the destination planet happens to be orbiting.
  // This avoids the "always slightly behind a moving target" feeling that
  // pure spring/damp following has, especially noticeable on fast inner
  // planets like Mercury.
  const flightStartPos = useRef(new THREE.Vector3().copy(defaultCameraPos));
  const flightStartLookAt = useRef(new THREE.Vector3().copy(DEFAULT_LOOKAT));
  const flightElapsed = useRef(0);
  const flightDuration = useRef(1.6);
  const prevActive = useRef<string | null>(null);
  const isFirstFrame = useRef(true);

  // Current live camera pose (what's actually applied each frame).
  const currentLookAt = useRef(new THREE.Vector3().copy(DEFAULT_LOOKAT));

  // Once a flight settles, we don't snap into raw per-frame tracking —
  // we keep a light trailing damp so the camera still glides with the
  // planet's orbit instead of rigidly locking to it.
  const settledPos = useRef(new THREE.Vector3());
  const settledLookAt = useRef(new THREE.Vector3());

  useFrame((_, rawDelta) => {
    // Clamp delta so a dropped frame, tab switch, or DevTools pause never
    // produces a sudden camera jump when the tab regains focus.
    const delta = Math.min(rawDelta, 1 / 30);

    const def = activePlanet ? planets.find((p) => p.name.toLowerCase() === activePlanet) : null;
    const livePos = activePlanet ? positions.get(activePlanet) : null;

    // Compute today's "destination" pose (this moves every frame as the
    // planet orbits — that's expected and fine; it's the *flight* that
    // stays smooth, not the destination).
    const destPos = new THREE.Vector3();
    const destLookAt = new THREE.Vector3();
    if (def && livePos) {
      destPos.copy(livePos).add(computeFramingOffset(def, livePos, isMobile));
      destLookAt.copy(livePos);
    } else {
      destPos.copy(defaultCameraPos);
      destLookAt.copy(DEFAULT_LOOKAT);
    }

    const targetChanged = activePlanet !== prevActive.current;
    if (targetChanged || isFirstFrame.current) {
      // Snapshot exactly where the camera is right now as the flight's
      // start pose, and reset progress — this is what makes every
      // transition begin from the camera's true current position rather
      // than from a stale damped value, eliminating the little stutter
      // you'd otherwise see at the instant of switching targets.
      flightStartPos.current.copy(camera.position);
      flightStartLookAt.current.copy(currentLookAt.current);
      flightElapsed.current = 0;

      // Longer, more cinematic duration for bigger jumps (e.g. overview ->
      // Neptune), snappier for short hops between neighboring planets —
      // distance-scaled duration reads as more natural than one fixed time.
      const jumpDistance = flightStartPos.current.distanceTo(destPos);
      flightDuration.current = isFirstFrame.current
        ? 0
        : THREE.MathUtils.clamp(0.9 + jumpDistance * 0.035, 1.1, 2.4);

      prevActive.current = activePlanet;
      isFirstFrame.current = false;
    }

    flightElapsed.current = Math.min(flightDuration.current, flightElapsed.current + delta);
    const rawT = flightDuration.current > 0 ? flightElapsed.current / flightDuration.current : 1;
    const t = easeInOutQuint(THREE.MathUtils.clamp(rawT, 0, 1));
    const inFlight = rawT < 1;

    if (inFlight) {
      // Crane-style arc: lift the path slightly above a straight line
      // between start and end, peaking mid-flight. A pure linear
      // interpolation between two orbital positions can clip through
      // intervening geometry and always looks slightly mechanical; a
      // gentle vertical arc reads as an intentional camera move.
      const arcLift = flightStartPos.current.distanceTo(destPos) * 0.12 * Math.sin(Math.PI * t);

      camera.position.lerpVectors(flightStartPos.current, destPos, t);
      camera.position.y += arcLift;

      currentLookAt.current.lerpVectors(flightStartLookAt.current, destLookAt, t);

      settledPos.current.copy(camera.position);
      settledLookAt.current.copy(currentLookAt.current);
    } else {
      // Settled: gently trail the live destination (which keeps moving as
      // the planet orbits) with a soft damp so motion never fully stops,
      // but without any of the snap/lag a fresh transition would have.
      const settleLambda = 3.4;
      settledPos.current.x = THREE.MathUtils.damp(settledPos.current.x, destPos.x, settleLambda, delta);
      settledPos.current.y = THREE.MathUtils.damp(settledPos.current.y, destPos.y, settleLambda, delta);
      settledPos.current.z = THREE.MathUtils.damp(settledPos.current.z, destPos.z, settleLambda, delta);
      settledLookAt.current.x = THREE.MathUtils.damp(settledLookAt.current.x, destLookAt.x, settleLambda, delta);
      settledLookAt.current.y = THREE.MathUtils.damp(settledLookAt.current.y, destLookAt.y, settleLambda, delta);
      settledLookAt.current.z = THREE.MathUtils.damp(settledLookAt.current.z, destLookAt.z, settleLambda, delta);

      camera.position.copy(settledPos.current);
      currentLookAt.current.copy(settledLookAt.current);
    }

    camera.lookAt(currentLookAt.current);

    // Widen FOV slightly on mobile so close-up planets and rings don't feel
    // cropped on a narrow/portrait sensor. Also eased smoothly rather than
    // snapping if the device rotates mid-session.
    const cam = camera as THREE.PerspectiveCamera;
    if (cam.isPerspectiveCamera) {
      const targetFov = isMobile ? 62 : 55;
      if (Math.abs(cam.fov - targetFov) > 0.01) {
        cam.fov = THREE.MathUtils.damp(cam.fov, targetFov, 3, delta);
        cam.updateProjectionMatrix();
      }
    }
  });

  return null;
}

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
  const earthTex = useMemo(() => makeEarthTexture(1024), []);
  const earthRoughnessTex = useMemo(() => makeEarthRoughnessTexture(512), []);
  const earthCloudTex = useMemo(() => makeEarthCloudTexture(1024), []);
  const mercuryTex = useMemo(() => makeMercuryTexture(768), []);
  const venusTex = useMemo(() => makeVenusTexture(768), []);
  const marsTex = useMemo(() => makeMarsTexture(768), []);

  const jupiterTex = useMemo(
    () =>
      makeGasGiantTexture(
        1024,
        "#c88b3a",
        ["#a8682c", "#dba868", "#8f5a26", "#e0b87a", "#9c6530", "#c89a5e", "#7a4d22"],
        { spotColor: "rgba(180,75,45,0.55)", spotY: 0.6, turbulence: 1.3 }
      ),
    []
  );

  const saturnTex = useMemo(
    () =>
      makeGasGiantTexture(
        1024,
        "#d4b483",
        ["#c4a06e", "#e6cd9c", "#b8925f", "#dcbb87", "#cba872"],
        { turbulence: 0.5 }
      ),
    []
  );

  const uranusTex = useMemo(
    () =>
      makeGasGiantTexture(512, "#7de8e8", ["#6fd9d9", "#8eeeee", "#74dcdc"], { turbulence: 0.2 }),
    []
  );

  const neptuneTex = useMemo(
    () =>
      makeGasGiantTexture(512, "#3f54ba", ["#3149aa", "#5267c8", "#2c3f96", "#4a5fc0"], {
        spotColor: "rgba(20,28,70,0.5)",
        spotY: 0.42,
        turbulence: 0.8,
      }),
    []
  );

  const planets: PlanetDef[] = useMemo(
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

  // Shared registry: planets write their live position, the camera rig reads it.
  const positions = useMemo<PlanetPositions>(() => new Map(), []);

  const normalizedActive = activePlanet?.toLowerCase() ?? null;

  // Initial guess for mobile, refined every frame by useResponsiveProfile
  // once the canvas has measured its real size. Using window here only
  // picks a sane starting camera/dpr before first paint; it does not
  // re-run on resize (the inner SceneContent below handles that live).
  const initialIsMobile =
    typeof window !== "undefined" ? window.innerWidth < 760 || (window.innerHeight > window.innerWidth && window.innerWidth < 900) : false;

  return (
    <Canvas
      camera={{ position: [0, initialIsMobile ? 11 : 8, initialIsMobile ? 24 : 18], fov: initialIsMobile ? 62 : 55 }}
      dpr={initialIsMobile ? [1, 1.5] : [1, 2]}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.15,
      }}
      frameloop={paused ? "never" : "always"}
      performance={{ min: 0.4 }}
    >
      <Suspense fallback={null}>
        <SceneContent planets={planets} positions={positions} normalizedActive={normalizedActive} />
      </Suspense>
    </Canvas>
  );
}

/**
 * Lives inside the Canvas so it can call useThree() for real measured
 * viewport size — this is what drives every mobile-specific adjustment
 * (segment counts, star count, camera distance/FOV, ring/atmosphere detail).
 */
function SceneContent({
  planets,
  positions,
  normalizedActive,
}: {
  planets: PlanetDef[];
  positions: PlanetPositions;
  normalizedActive: string | null;
}) {
  const { isMobile } = useResponsiveProfile();
  const segments = isMobile ? 28 : 48;
  const starCount = isMobile ? 700 : 1400;

  return (
    <>
      <ambientLight intensity={0.16} />
      <pointLight position={[0, 0, 0]} intensity={9.0} color="#fff5c0" distance={34} decay={1.3} />
      <pointLight position={[0, 0, 0]} intensity={4.5} color="#ff9900" distance={24} decay={1.8} />
      <directionalLight position={[-10, 5, -10]} intensity={0.22} color="#8899ff" />

      <Sun />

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
        />
      ))}

      <Stars count={starCount} />

      <CameraRig activePlanet={normalizedActive} planets={planets} positions={positions} isMobile={isMobile} />
    </>
  );
}

export default Scene3D;