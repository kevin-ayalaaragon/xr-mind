// Return a deterministic random generator (mulberry32) for the given integer seed.
// Each of the four display views mounts its own copy of a scene, so particle data
// seeded this way is identical on every face instead of differing per canvas.
export function seededRandom(seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
