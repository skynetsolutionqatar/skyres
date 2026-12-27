export const $ = (s, root = document) => root.querySelector(s);
export const $$ = (s, root = document) => [...root.querySelectorAll(s)];

export const reduced = matchMedia('(prefers-reduced-motion: reduce)');
/** Tween duration that collapses to 0 when the visitor asks for less motion. */
export const dur = (seconds) => (reduced.matches ? 0 : seconds);

export const mod = (a, n) => ((a % n) + n) % n;

/** Where a flick at velocity v (px/s) would come to rest, as a distance. */
export const project = (v, decay = 0.997) => ((v / 1000) * decay) / (1 - decay);

/** Rubber band: follows the finger less the further it is pulled. */
export const soft = (offset, dim) => (offset * dim * 0.55) / (dim + 0.55 * Math.abs(offset));

/** Records the last few pointer samples so a release can read its velocity. */
export function tracker() {
  const samples = [];
  return {
    push(...values) {
      samples.push([performance.now(), ...values]);
      if (samples.length > 6) samples.shift();
    },
    speed(k = 1) {
      if (samples.length < 2) return 0;
      const a = samples[0];
      const b = samples.at(-1);
      const stale = performance.now() - b[0] > 80 || b[0] <= a[0];
      return stale ? 0 : ((b[k] - a[k]) / (b[0] - a[0])) * 1000;
    },
  };
}
