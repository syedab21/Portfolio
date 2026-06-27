## Goal
Make the portfolio faster and friendlier to low-power devices and users who prefer reduced motion, without changing the visual design.

## Changes

### 1. Lazy-load the 3D scene (`src/components/portfolio/Scene3D.tsx` + `src/routes/index.tsx`)
- Convert `Scene3D` import in `index.tsx` to `React.lazy(() => import('@/components/portfolio/Scene3D'))` with a `<Suspense fallback={null}>` wrapper. Add a default export to `Scene3D.tsx`.
- Only mount the Canvas after:
  - First paint (defer with `requestIdleCallback` / `useEffect`), AND
  - Hero section is in viewport (IntersectionObserver), AND
  - `matchMedia('(prefers-reduced-motion: reduce)')` is **not** active, AND
  - Device passes a light capability check (skip on `navigator.hardwareConcurrency <= 4 && window.innerWidth < 768`, or when `navigator.connection.saveData` is true).
- When 3D is skipped, render a lightweight CSS/SVG gold-gradient orb fallback in the same slot so the hero still looks composed.

### 2. Optimize the Three.js scene (`Scene3D.tsx`)
- Lower icosahedron detail from `args=[1, 4]` to `[1, 2]` (huge vertex-count drop) — distortion still looks smooth.
- Reduce particle count from 80 → 40 and reuse a single `sphereGeometry` + `meshBasicMaterial` instance instead of per-mesh allocations (use `instancedMesh` or shared refs).
- Cap `dpr` at `[1, 1.5]` instead of `[1, 2]`.
- Set `frameloop="demand"` is too aggressive (we animate); instead add `performance={{ min: 0.5 }}` so R3F throttles under load.
- Drop `Environment preset="sunset"` (it loads an HDR texture from a CDN) and replace with two cheap colored lights already in scene — saves a network fetch + memory.
- Pause the canvas when off-screen via an IntersectionObserver toggling a `frameloop` state between `"always"` and `"never"`.

### 3. Reduced-motion support (global)
- Add a small `useReducedMotion` hook in `src/components/portfolio/useReducedMotion.ts` that reads `prefers-reduced-motion`.
- In `useReveal.ts`: when reduced motion is on, immediately set elements to their final state (opacity 1, no transform) and skip the anime.js timeline.
- In `Hero` (char-splitting), `Loader` (counter), and `Skills` (bars): if reduced motion, render final state without animation; loader resolves in ~150 ms instead of 1.6 s.
- Pause the marquee (`animation-play-state: paused`) and disable the cursor trailing effect under reduced motion.
- Add CSS guard in `src/styles.css`:
  ```css
  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.01ms !important;
    }
  }
  ```

### 4. Texture / asset hygiene
- Audit any `<img>` tags rendered in `index.tsx` and add `loading="lazy"` + `decoding="async"` (currently the page is mostly text + 3D, so this is mainly a guard).
- Add `<link rel="preload" as="image" ...>` for the hero LCP only if we add one (skip otherwise — preloading nothing is worse).
- Ensure no remote font `@import` (already handled — fonts loaded via `__root.tsx` `<link>`).

### 5. Code-split heavy chunks
- `Scene3D` lazy import already pulls `three`, `@react-three/fiber`, `@react-three/drei` out of the initial bundle.
- Verify by checking the dev build output that `three` no longer ships in the entry chunk.

## Technical notes
- No data-model or backend changes.
- No new dependencies.
- All edits are in: `src/components/portfolio/Scene3D.tsx`, `src/components/portfolio/useReveal.ts`, `src/routes/index.tsx`, `src/styles.css`, and one new file `src/components/portfolio/useReducedMotion.ts`.
- Verification: load the preview, confirm hero still renders with orb (3D or fallback), toggle OS "Reduce motion" and confirm animations collapse, check Network tab shows the three.js chunk only after hero mounts.
