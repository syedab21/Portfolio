/**
 * Small deterministic PRNG so every page load draws the same craters/storms
 * (otherwise textures would reshuffle on every re-render).
 */
export function seededRandom(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s < 0 ? s + 2147483647 : s) / 2147483647;
  };
}
