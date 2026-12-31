/**
 * The first screen in one move: from the ground up the bare land turns into the concrete frame, and right behind it into
 * the finished house. Three still pictures and two soft edges drawn on a canvas, so it is sharp and runs at the full
 * rate of the display. It plays once; then the canvas goes and the picture of the house stays.
 */
const HOLD = 300, TIME = 2100;
const clamp = (v: number) => Math.min(1, Math.max(0, v));
/** slow start, quick middle, long soft landing */
const ease = (v: number) => { const x = clamp(v); return x < 0.35 ? 0.2 * (x / 0.35) ** 2.2 : 1 - 0.8 * (1 - (x - 0.35) / 0.65) ** 2.6; };

export function startRise(el: HTMLElement): () => void {
  const canvas = el.querySelector("canvas")!, pen = canvas.getContext("2d")!, view = canvas.parentElement!;
  const layer = (name: string) => [...el.querySelectorAll<HTMLImageElement>(`[data-layer=${name}] img`)].find((i) => i.getClientRects().length)!;
  let raf = 0, over = false;
  const end = () => { if (over) return; over = true; cancelAnimationFrame(raf); el.classList.add("is-built"); window.removeEventListener("mode", end); window.removeEventListener("resize", end); };
  if (window.scrollY > window.innerHeight * 0.5) { end(); return () => {}; }
  window.addEventListener("mode", end);
  window.addEventListener("resize", end);

  const play = async () => {
    const [land, frame, house] = ["ilk", "kaba", "son"].map(layer);
    await Promise.all([land, frame, house].map((i) => { i.loading = "eager"; return i.decode(); }));
    if (over) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5), W = (canvas.width = Math.round(view.clientWidth * dpr)), H = (canvas.height = Math.round(view.clientHeight * dpr));
    // the same crop as the pictures have in globals.css
    const tall = window.matchMedia("(max-aspect-ratio: 9/10)").matches, iw = land.naturalWidth, ih = land.naturalHeight, k = Math.max(W / iw, H / ih), x = (W - iw * k) * (tall ? 0.5 : 0.62), y = (H - ih * k) * (tall ? 0.6 : 1);
    const top = y + ih * k * (tall ? 0.49 : 0.36), from = tall ? Math.min(H, y + ih * k * 0.84) : H, soft = Math.round(H * 0.16), STEPS = 32;
    const band = (img: HTMLImageElement, a: number, b: number) => { const s = Math.max(0, a), e = Math.min(H, b); if (e > s) pen.drawImage(img, 0, (s - y) / k, iw, (e - s) / k, x, s, iw * k, e - s); };
    /** the picture below an edge that fades out upwards */
    const wipe = (img: HTMLImageElement, p: number) => {
      if (p <= 0) return;
      const edge = Math.round(from + (top - soft - from) * p);
      for (let i = 0; i < STEPS; i++) { const v = (i + 0.5) / STEPS; pen.globalAlpha = v * v * (3 - 2 * v); band(img, edge + Math.round((soft * i) / STEPS), edge + Math.round((soft * (i + 1)) / STEPS)); }
      pen.globalAlpha = 1; band(img, edge + soft, H);
    };
    let t0 = 0;
    const tick = (now: number) => {
      t0 ||= now;
      const p = (now - t0 - HOLD) / TIME;
      band(land, 0, H); wipe(frame, ease(p / 0.8)); wipe(house, ease((p - 0.2) / 0.8));
      if (now === t0) el.classList.add("is-playing");
      if (p >= 1) end(); else raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
  };
  play().catch(end);
  return end;
}
