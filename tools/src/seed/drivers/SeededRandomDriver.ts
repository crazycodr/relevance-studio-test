/** Repeatable randomness: the same seed always gives the same data, so tests and demonstrations can rely on it. */
export interface RandomDriver {
  /** A number in [0, 1). */
  nextFraction: () => number;
}

/** Mulberry32, a small seeded generator: good enough spread for test data, and repeatable. */
export function createSeededRandomDriver(seed: number): RandomDriver {
  const state = { value: seed >>> 0 };
  return Object.freeze({
    nextFraction(): number {
      state.value = (state.value + 0x6d2b79f5) >>> 0;
      let mixed = state.value;
      mixed = Math.imul(mixed ^ (mixed >>> 15), mixed | 1);
      mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
      return ((mixed ^ (mixed >>> 14)) >>> 0) / 4_294_967_296;
    },
  });
}
