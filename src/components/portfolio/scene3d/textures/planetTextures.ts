import * as THREE from "three";
import { seededRandom } from "../utils/random";

// =====================================================================
// Procedural textures
//
// Every generator accepts a `size` you control from the call site. The
// Scene passes smaller sizes on mobile (see config/planets.ts) — this is
// the single biggest lever for mobile smoothness, since canvas texture
// generation + GPU upload cost scales with size^2, and it happens once
// per planet at mount.
// =====================================================================

export function makeEarthTexture(size = 1024): THREE.CanvasTexture {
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
export function makeEarthCloudTexture(size = 1024): THREE.CanvasTexture {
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
export function makeEarthRoughnessTexture(size = 512): THREE.CanvasTexture {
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

export function makeMercuryTexture(size = 768): THREE.CanvasTexture {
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

export function makeVenusTexture(size = 768): THREE.CanvasTexture {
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

export function makeMarsTexture(size = 768): THREE.CanvasTexture {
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

export function makeGasGiantTexture(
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

export function makeSunTexture(size = 512): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const rand = seededRandom(77);

  ctx.fillStyle = "#fff3b0";
  ctx.fillRect(0, 0, size, size);

  // Granulation: thousands of tiny convective cells, the real texture of a
  // photosphere, rendered as soft overlapping blobs in warm/hot tones.
  // Density is scaled to canvas area so a smaller mobile texture doesn't
  // pay for as many fillRect/arc calls as the desktop one.
  const granuleCount = Math.round(900 * (size / 512) * (size / 512));
  for (let i = 0; i < granuleCount; i++) {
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

export function makeSaturnRingTexture(): THREE.CanvasTexture {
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
}
