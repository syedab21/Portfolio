import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import type { PlanetDef, PlanetPositions } from "./Planet";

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

export function CameraRig({ activePlanet, planets, positions, isMobile }: CameraRigProps) {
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
    // produces a sudden camera jump when the tab regains focus. Mobile gets
    // a tighter clamp (1/24 vs 1/30) — phones drop frames more often under
    // thermal throttling, and a bigger single-step jump reads as a stutter
    // more visibly on a small, close-to-the-face screen.
    const maxStep = isMobile ? 1 / 24 : 1 / 30;
    const delta = Math.min(rawDelta, maxStep);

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

export default CameraRig;
