/** Monotone cubic interpolation through keys: smooth, never overshoots, same path forwards and back. */
export function curve(xs: number[], ys: number[]) {
  const n = xs.length;
  if (n === 1) return () => ys[0];
  const d: number[] = [], m: number[] = [];
  for (let i = 0; i < n - 1; i++) d[i] = (ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]);
  m[0] = d[0];
  m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) {
    if (d[i - 1] * d[i] <= 0) m[i] = 0;
    else {
      const h0 = xs[i] - xs[i - 1], h1 = xs[i + 1] - xs[i];
      m[i] = (3 * (h0 + h1)) / ((2 * h1 + h0) / d[i - 1] + (h1 + 2 * h0) / d[i]);
    }
  }
  return (x: number) => {
    if (x <= xs[0]) return ys[0];
    if (x >= xs[n - 1]) return ys[n - 1];
    let i = 0;
    while (x > xs[i + 1]) i++;
    const h = xs[i + 1] - xs[i], s = (x - xs[i]) / h, s2 = s * s, s3 = s2 * s;
    return ys[i] * (2 * s3 - 3 * s2 + 1) + h * m[i] * (s3 - 2 * s2 + s) + ys[i + 1] * (3 * s2 - 2 * s3) + h * m[i + 1] * (s3 - s2);
  };
}

export const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
export const smooth = (a: number, b: number, v: number) => {
  const s = clamp((v - a) / (b - a));
  return s * s * (3 - 2 * s);
};

/** Small repeatable random source, so every visit and every still shows the same site. */
export function random(seed: number) {
  let s = seed;
  const next = () => ((s = (s * 16807) % 2147483647), s / 2147483647);
  return { next, range: (a: number, b: number) => a + (b - a) * next() };
}
