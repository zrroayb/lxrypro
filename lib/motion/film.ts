/**
 * The scroll film: webp pictures drawn on one canvas. They come in packs (public/film/<view>/*.bin,
 * plain webp files one after the other, made by scripts/render/paket.py), coarse to fine and nearest
 * to the visitor first, so scrolling works after the first pack; two neighbours are blended, which keeps slow scrolling smooth. Only the pictures around the
 * current place are kept decoded.
 */
type Pack = { file: string; /** 0 = coarsest */ level: number; /** frame, first byte, length */ frames: number[][] };
export type FilmInfo = { count: number; width: number; height: number; /** share of the width that stays in view when the sides are cropped (0 left, 1 right) */ focus: number; /** frame -> [x, y, w, h] of the three pictures on the wall, in shares of the frame */ panes: Record<string, number[][]>; packs: Pack[]; /** frame -> larger picture of the same moment, shown when scrolling rests near it */ sharp?: Record<string, string> };
export type Rect = { left: number; top: number; width: number; height: number };
type Options = { host: HTMLElement; path: string; info: FilmInfo; scenes: [number, number][][]; onReady: () => void; onFail: () => void };

const KEEP = 26, AHEAD = 7, LANES = 3, REST = 2.6;

/** piecewise curve through the points without overshoot */
function curve(points: [number, number][]) {
  const n = points.length, h: number[] = [], d: number[] = [], m = new Array<number>(n).fill(0);
  for (let i = 0; i < n - 1; i++) {
    h.push(points[i + 1][0] - points[i][0]);
    d.push((points[i + 1][1] - points[i][1]) / h[i]);
  }
  m[0] = d[0];
  m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) {
    const a = 2 * h[i] + h[i - 1], b = h[i] + 2 * h[i - 1];
    m[i] = d[i - 1] * d[i] > 0 ? (a + b) / (a / d[i - 1] + b / d[i]) : 0;
  }
  return (x: number) => {
    let i = 0;
    while (i < n - 2 && x > points[i + 1][0]) i++;
    const t = Math.min(1, Math.max(0, (x - points[i][0]) / h[i])), t2 = t * t, t3 = t2 * t;
    return points[i][1] * (2 * t3 - 3 * t2 + 1) + h[i] * m[i] * (t3 - 2 * t2 + t) + points[i + 1][1] * (3 * t2 - 2 * t3) + h[i] * m[i + 1] * (t3 - t2);
  };
}

export type Film = ReturnType<typeof createFilm>;
export function createFilm({ host, path, info, scenes, onReady, onFail }: Options) {
  const canvas = document.createElement("canvas"), ctx = canvas.getContext("2d", { alpha: false })!;
  host.append(canvas);
  const times = scenes.map(curve), last = info.count - 1;
  const files = new Map<number, Blob>(), pictures = new Map<number, ImageBitmap>(), decoding = new Set<number>(), asked = new Set<Pack>();
  const sharp = Object.entries(info.sharp ?? {}).map(([k, file]) => ({ i: Number(k), file, picture: null as ImageBitmap | null, asked: false }));
  let focusOn = -1, clear = 0;
  let at = 0, eye = 0, moved = 0, alive = true, shown = "", ready = false;

  const size = () => {
    const w = host.clientWidth, h = host.clientHeight, scale = Math.min(window.devicePixelRatio || 1, (info.width * (sharp.length ? 1.6 : 1.25)) / Math.max(1, Math.min(w, (h * info.width) / info.height)), 2);
    canvas.width = Math.max(1, Math.round(w * Math.max(1, scale)));
    canvas.height = Math.max(1, Math.round(h * Math.max(1, scale)));
    shown = "";
  };
  /** the frame covers the screen; the crop keeps the subject */
  const place = (w: number, h: number) => {
    const k = Math.max(w / info.width, h / info.height), fw = info.width * k, fh = info.height * k;
    return { x: (w - fw) * info.focus, y: (h - fh) * 0.62, w: fw, h: fh };
  };

  /** slow line: about 50 pictures are enough, neighbours are blended (data saver never gets here, it has the stills) */
  const light = /2g|3g/.test((navigator as { connection?: { effectiveType?: string } }).connection?.effectiveType ?? "");
  const packs = light ? info.packs.filter((p) => p.level < (info.count > 120 ? 3 : 4)) : info.packs;

  /** next pack to fetch: a finer level only after the coarser one, nearest first */
  const next = () => {
    const left = packs.filter((p) => !asked.has(p)), level = Math.min(...left.map((p) => p.level));
    const away = (p: Pack) => Math.abs((p.frames[0][0] + p.frames[p.frames.length - 1][0]) / 2 - at);
    return left.filter((p) => p.level === level).sort((a, b) => away(a) - away(b))[0];
  };
  const lane = async () => {
    for (let p = next(); alive && p; p = next()) {
      asked.add(p);
      try {
        const r = await fetch(`${path}/${p.file}`);
        if (!r.ok) throw new Error(`${r.status} ${p.file}`);
        const all = await r.arrayBuffer();
        for (const [i, from, size] of p.frames) files.set(i, new Blob([all.slice(from, from + size)], { type: "image/webp" }));
        decode();
      } catch {
        if (alive && !ready) return onFail();
      }
    }
  };
  const around = () => {
    const have = [...files.keys()].sort((a, b) => a - b);
    let k = have.findIndex((i) => i > at);
    if (k < 0) k = have.length;
    return have.slice(Math.max(0, k - AHEAD), k + AHEAD).sort((a, b) => Math.abs(a - at) - Math.abs(b - at));
  };
  const decode = () => {
    for (const i of around()) {
      if (pictures.has(i) || decoding.has(i) || decoding.size > 3) continue;
      decoding.add(i);
      createImageBitmap(files.get(i)!).then(
        (b) => {
          decoding.delete(i);
          if (!alive) return b.close();
          pictures.set(i, b);
          if (pictures.size > KEEP) {
            const far = [...pictures.keys()].sort((a, c) => Math.abs(c - at) - Math.abs(a - at))[0];
            pictures.get(far)?.close();
            pictures.delete(far);
          }
          shown = "";
          decode();
        },
        () => decoding.delete(i),
      );
    }
  };

  /** the large picture for the place where the visitor stopped; one is kept, the others are freed */
  const large = () => {
    let best = -1;
    sharp.forEach((s, k) => {
      if (Math.abs(s.i - at) <= REST && (best < 0 || Math.abs(s.i - at) < Math.abs(sharp[best].i - at))) best = k;
    });
    sharp.forEach((s, k) => {
      if (k !== best && s.picture) {
        s.picture.close();
        s.picture = null;
        s.asked = false;
      }
    });
    const s = sharp[best];
    if (s && !light && !s.asked && files.has(s.i)) {
      s.asked = true;
      fetch(`${path}/${s.file}`).then((q) => (q.ok ? q.blob() : Promise.reject())).then((q) => createImageBitmap(q)).then((q) => {
        if (alive && s.asked) s.picture = q;
        else q.close();
      }, () => undefined);
    }
    return best;
  };

  const draw = () => {
    // while scrolling two pictures are blended; at rest the nearest one settles, sharp
    const now = performance.now();
    if (now - moved < 140) {
      eye = at;
      clear = 0;
      focusOn = -1;
    } else {
      focusOn = large();
      let near = focusOn >= 0 && pictures.has(sharp[focusOn].i) ? sharp[focusOn].i : -1;
      if (near < 0) for (const i of pictures.keys()) if (near < 0 || Math.abs(i - at) < Math.abs(near - at)) near = i;
      if (near >= 0) eye = Math.abs(near - eye) < 0.02 ? near : eye + (near - eye) * 0.16;
    }
    const top = focusOn >= 0 && eye === sharp[focusOn].i ? sharp[focusOn].picture : null;
    clear = top ? Math.min(1, clear + 0.07) : 0;
    let a = -1, b = -1;
    for (const i of pictures.keys()) {
      if (i <= eye && i > a) a = i;
      if (i >= eye && (b < 0 || i < b)) b = i;
    }
    if (a < 0) a = b;
    if (b < 0) b = a;
    if (a < 0) return;
    const part = b > a ? Math.min(1, Math.max(0, ((eye - a) / (b - a) - 0.2) / 0.6)) : 0, mix = part * part * (3 - 2 * part), key = `${a} ${b} ${mix.toFixed(2)} ${clear.toFixed(2)}`;
    if (key === shown) return;
    shown = key;
    const r = place(canvas.width, canvas.height);
    ctx.globalAlpha = 1;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(pictures.get(a)!, r.x, r.y, r.w, r.h);
    if (mix > 0.01) {
      ctx.globalAlpha = mix;
      ctx.drawImage(pictures.get(b)!, r.x, r.y, r.w, r.h);
    }
    if (top && clear > 0) {
      ctx.globalAlpha = clear;
      ctx.drawImage(top, r.x, r.y, r.w, r.h);
    }
    if (!ready) {
      ready = true;
      onReady();
    }
  };

  const watch = new ResizeObserver(size);
  watch.observe(host);
  size();
  for (let k = 0; k < LANES; k++) void lane();

  return {
    scrollTo(scene: number, share: number) {
      const to = times[scene](share) * last;
      if (Math.abs(to - at) < 0.004) return;
      at = to;
      moved = performance.now();
      decode();
    },
    tick: draw,
    /** place of picture n of the gallery on the screen */
    paneRect(n: number): Rect | null {
      const p = info.panes[String(Math.round(eye))]?.[n];
      if (!p) return null;
      const r = place(host.clientWidth, host.clientHeight);
      return { left: r.x + p[0] * r.w, top: r.y + p[1] * r.h, width: p[2] * r.w, height: p[3] * r.h };
    },
    state: () => ({ at, files: files.size, decoded: pictures.size }),
    destroy() {
      alive = false;
      watch.disconnect();
      pictures.forEach((p) => p.close());
      pictures.clear();
      sharp.forEach((s) => s.picture?.close());
      canvas.remove();
    },
  };
}
