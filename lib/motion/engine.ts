/**
 * All motion for the site, in one framework-free module.
 * The Next.js app calls it from components/Motion.tsx with the npm packages;
 * the static preview bundles it (scripts/preview/entry.ts) and passes the CDN globals.
 *
 * Pages only carry data-attributes:
 *  data-preloader            first-visit loader (counter, mark, curtain)
 *  data-hero                 layered opening: back / title / front + mist + manifesto
 *  data-scene                pinned collection: frames open into each other, index, rolling card
 *  data-marquee              looping line of places, pushed along by scroll speed
 *  data-fit="0.86"           text scaled to a share of the viewport width
 *  data-reveal / data-fade / data-clip / data-zoom / data-parallax / data-count
 */
import type { gsap as GsapType } from "gsap";
import type { ScrollTrigger as ScrollTriggerType } from "gsap/ScrollTrigger";
import type LenisType from "lenis";

export type MotionDeps = {
  gsap: typeof GsapType;
  ScrollTrigger: typeof ScrollTriggerType;
  Lenis: typeof LenisType;
};

type Cleanup = () => void;

const SEEN_KEY = "biel:seen";
let preloaderDone = false;

const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => root.querySelector<T>(sel);
const $$ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => Array.from(root.querySelectorAll<T>(sel));

export function startMotion(deps: MotionDeps): Cleanup {
  try {
    return run(deps);
  } catch (err) {
    // never leave the page hidden behind a loader or initial states
    document.documentElement.classList.remove("js");
    $("[data-preloader]")?.remove();
    console.error(err);
    return () => {};
  }
}

function run({ gsap, ScrollTrigger, Lenis }: MotionDeps): Cleanup {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) {
    $("[data-preloader]")?.remove();
    return () => {};
  }

  gsap.registerPlugin(ScrollTrigger);
  const cleanups: Cleanup[] = [];

  const lenis = new Lenis({ lerp: 0.085, anchors: true });
  const target = window.location.hash ? document.getElementById(window.location.hash.slice(1)) : null;
  lenis.scrollTo(target ?? 0, { immediate: true });
  lenis.on("scroll", ScrollTrigger.update);
  const raf = (time: number) => lenis.raf(time * 1000);
  gsap.ticker.add(raf);
  gsap.ticker.lagSmoothing(0);

  // text that spans the viewport: size it before anything measures layout
  const fitAll = () => $$("[data-fit]").forEach(fitText);
  fitAll();
  const onResize = () => {
    fitAll();
  };
  window.addEventListener("resize", onResize);
  cleanups.push(() => window.removeEventListener("resize", onResize));

  // work started later (after the preloader) still belongs to the context, so cleanup reverts it
  const ctx = gsap.context(() => {});
  let alive = true;
  const later = (fn: () => void) => {
    if (alive) ctx.add(fn);
  };
  ctx.add(() => {
    const ready = preloader(gsap, lenis, target !== null);
    hero(gsap, ready, cleanups, later);
    scene(gsap, ScrollTrigger, lenis, cleanups);
    marquee(gsap, ScrollTrigger);
    reveals(gsap);
  });

  // fonts change text widths: refit and re-measure once they are in
  document.fonts?.ready.then(() => {
    fitAll();
    ScrollTrigger.refresh();
  });
  ScrollTrigger.refresh();

  return () => {
    alive = false;
    ctx.revert();
    cleanups.forEach((f) => f());
    gsap.ticker.remove(raf);
    lenis.destroy();
  };
}

/* ------------------------------------------------------------------ */
/* Fit text                                                            */
/* ------------------------------------------------------------------ */

function fitText(el: HTMLElement) {
  const share = Number(el.dataset.fit) || 0.9;
  el.style.fontSize = "100px";
  const natural = el.scrollWidth;
  if (!natural) return;
  el.style.fontSize = `${(100 * window.innerWidth * share) / natural}px`;
}

/* ------------------------------------------------------------------ */
/* Preloader: counter 000 → 100 tied to the opening images, then a     */
/* curtain lifts. Shown once per browser session.                      */
/* ------------------------------------------------------------------ */

function preloader(gsap: MotionDeps["gsap"], lenis: LenisType, hasHash: boolean): Promise<void> {
  const el = $("[data-preloader]");
  // once per session; window.name also survives page loads where storage is blocked (sandboxed previews)
  let seen = window.name.includes(SEEN_KEY);
  try {
    seen = seen || sessionStorage.getItem(SEEN_KEY) === "1";
  } catch {}
  if (!el || preloaderDone || seen || hasHash) {
    el?.remove();
    preloaderDone = true;
    return Promise.resolve();
  }
  preloaderDone = true;
  window.name = `${window.name} ${SEEN_KEY}`.trim();
  try {
    sessionStorage.setItem(SEEN_KEY, "1");
  } catch {}

  lenis.stop();
  const count = $("[data-pl-count]", el);
  const bar = $("[data-pl-bar]", el);

  // the mark draws itself while we wait
  $$<SVGPathElement>("[data-pl-mark] path", el).forEach((p, i) => {
    const len = p.getTotalLength();
    gsap.fromTo(
      p,
      { strokeDasharray: len, strokeDashoffset: len },
      { strokeDashoffset: 0, duration: 1.6, ease: "power2.inOut", delay: 0.15 + i * 0.18 },
    );
  });
  gsap.fromTo($$("[data-pl-in]", el), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 1, ease: "power3.out", stagger: 0.08, delay: 0.3 });

  const imgs = $$<HTMLImageElement>("[data-preload]");
  let loaded = 0;
  const total = imgs.length + 1;
  const bump = () => {
    loaded += 1;
  };
  imgs.forEach((img) => {
    if (img.complete) bump();
    else {
      img.addEventListener("load", bump, { once: true });
      img.addEventListener("error", bump, { once: true });
    }
  });
  if (document.fonts) document.fonts.ready.then(bump);
  else bump();

  const MIN = 1.9; // seconds: long enough to read as a moment, not a wait
  const MAX = 7;
  const start = performance.now();
  let shown = 0;

  return new Promise<void>((resolve) => {
    const tick = () => {
      const t = (performance.now() - start) / 1000;
      const byTime = Math.min(1, t / MIN);
      const byLoad = t > MAX ? 1 : loaded / total;
      const goal = Math.min(byTime, byLoad) * 100;
      shown += (goal - shown) * 0.14;
      if (goal === 100 && shown > 99.4) shown = 100;
      if (count) count.textContent = String(Math.floor(shown)).padStart(3, "0");
      if (bar) bar.style.transform = `scaleX(${shown / 100})`;
      if (shown === 100) {
        gsap.ticker.remove(tick);
        leave();
      }
    };
    gsap.ticker.add(tick);

    const leave = () => {
      gsap
        .timeline({ onComplete: () => el.remove() })
        .to($$("[data-pl-out]", el), { yPercent: -40, opacity: 0, duration: 0.6, ease: "power3.in", stagger: 0.05 })
        .to(el, { clipPath: "inset(0% 0% 100% 0%)", duration: 1.25, ease: "expo.inOut" }, "-=0.2")
        .add(() => {
          lenis.start();
          resolve();
        }, "-=0.95");
    };
  });
}

/* ------------------------------------------------------------------ */
/* Hero: sky / title / building as three layers.                       */
/*  intro   building rises in front of the title, letters come out of  */
/*          a blur one by one                                          */
/*  pointer layers drift at different depths                           */
/*  scroll  pinned: the building pushes in over the title, navy mist   */
/*          rises, the manifesto lights up word by word                */
/* ------------------------------------------------------------------ */

function hero(gsap: MotionDeps["gsap"], ready: Promise<void>, cleanups: Cleanup[], later: (fn: () => void) => void) {
  const root = $("[data-hero]");
  if (!root) return;
  const layer = (name: string) => $(`[data-layer="${name}"]`, root);
  const back = layer("back");
  const title = layer("title");
  const front = layer("front");
  const chars = $$("[data-char]", root);
  const meta = $$("[data-hero-meta]", root);
  const nav = $$("[data-hero-nav]", root);
  const mist = $("[data-hero-mist]", root);
  const manifesto = $("[data-manifesto]", root);
  const words = $$("[data-word]", root);
  if (!back || !title || !front) return;

  // each layer: scroll transform on the layer, pointer drift on its first child, intro on the image
  const inner = (el: HTMLElement) => el.firstElementChild as HTMLElement;
  const img = (el: HTMLElement) => el.querySelector("img") ?? inner(el);

  gsap.set(chars, { opacity: 0, yPercent: 35, filter: "blur(18px)" });
  gsap.set(meta, { opacity: 0, y: 24 });
  gsap.set(nav, { opacity: 0, y: -12 });
  gsap.set(img(front), { scale: 1.32, yPercent: 7, transformOrigin: "50% 100%" });
  gsap.set(img(back), { scale: 1.2 });

  ready.then(() =>
    later(() => {
      gsap
        .timeline()
        .to(img(back), { scale: 1, duration: 2.6, ease: "expo.out" }, 0)
        .to(img(front), { scale: 1, yPercent: 0, duration: 2.8, ease: "expo.out" }, 0.05)
        .to(chars, { opacity: 1, yPercent: 0, filter: "blur(0px)", duration: 1.6, ease: "power3.out", stagger: 0.06 }, 0.35)
        .to(meta, { opacity: 1, y: 0, duration: 1.2, ease: "power3.out", stagger: 0.09 }, 1.1)
        .to(nav, { opacity: 1, y: 0, duration: 1.2, ease: "power3.out" }, 1.2);
    }),
  );

  // pointer depth: sky barely moves, the title a little, the building most
  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    const depth: [HTMLElement, number][] = [
      [inner(back), 8],
      [inner(title), 20],
      [inner(front), 34],
    ];
    const movers = depth.map(([el, amount]) => ({
      x: gsap.quickTo(el, "x", { duration: 1.2, ease: "power3" }),
      y: gsap.quickTo(el, "y", { duration: 1.2, ease: "power3" }),
      amount,
    }));
    const onMove = (e: PointerEvent) => {
      const nx = e.clientX / window.innerWidth - 0.5;
      const ny = e.clientY / window.innerHeight - 0.5;
      movers.forEach((m) => {
        m.x(-nx * m.amount);
        m.y(-ny * m.amount * 0.6);
      });
    };
    root.addEventListener("pointermove", onMove);
    cleanups.push(() => root.removeEventListener("pointermove", onMove));
  }

  // pinned scroll scene
  const tl = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: { trigger: root, start: "top top", end: "+=170%", pin: true, scrub: 0.9, anticipatePin: 1 },
  });
  tl.to(front, { scale: 1.16, transformOrigin: "50% 100%", duration: 0.6 }, 0)
    .to(back, { scale: 1.06, duration: 0.6 }, 0)
    .to(title, { yPercent: 14, duration: 0.45 }, 0)
    .to(title, { opacity: 0, duration: 0.15 }, 0.36)
    .to(meta, { opacity: 0, y: -24, duration: 0.15 }, 0.02);
  // the mist is twice the screen tall: solid navy from 40% down, so it ends fully covered
  if (mist) {
    gsap.set(mist, { yPercent: 50, opacity: 1 });
    tl.fromTo(mist, { yPercent: 50 }, { yPercent: -45, duration: 0.38 }, 0.18);
  }
  if (manifesto) tl.fromTo(manifesto, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.1 }, 0.44);
  if (words.length) {
    tl.fromTo(words, { opacity: 0.14 }, { opacity: 1, duration: 0.05, stagger: 0.34 / words.length }, 0.5);
  }
  tl.to({}, { duration: 0.08 }); // hold the finished sentence for a beat
}

/* ------------------------------------------------------------------ */
/* Collection scene: one pinned stage for all residences.               */
/* Timeline units: residence i is held from i to i+HOLD, then the next  */
/* frame opens from the centre (i+HOLD → i+1) while this one zooms away.*/
/* ------------------------------------------------------------------ */

const HOLD = 0.5;
const END_HOLD = 0.6;
const CLOSED = "inset(50% 50% 50% 50% round 28px)";
const OPEN = "inset(0% 0% 0% 0% round 0px)";
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

function scene(gsap: MotionDeps["gsap"], ScrollTrigger: MotionDeps["ScrollTrigger"], lenis: LenisType, cleanups: Cleanup[]) {
  const stage = $("[data-scene-stage]");
  const section = stage?.closest<HTMLElement>("[data-scene]");
  if (!stage || !section) return;
  const frames = $$("[data-frame]", stage);
  const inners = $$("[data-frame-inner]", stage);
  const dims = $$("[data-frame-dim]", stage);
  const n = frames.length;
  if (n < 2) return;
  const rolls = $$("[data-roll]", stage);
  const names = $$("[data-name]", stage).map((el) => $$("[data-word-in]", el));
  const links = $$("[data-link]", stage);
  const items = $$("[data-goto]", stage);
  const ticks = $$("[data-tick]", stage);
  const progress = $("[data-scene-progress]", stage);
  const videos = frames.map((f) => $<HTMLVideoElement>("video[data-film]", f));
  const T = n - 1 + END_HOLD;

  gsap.set(frames.slice(1), { clipPath: CLOSED });
  gsap.set(inners[0], { scale: 1 });
  gsap.set(inners.slice(1), { scale: 1.45 });
  names.forEach((words, i) => gsap.set(words, { yPercent: i === 0 ? 0 : 110 }));
  $$("[data-name]", stage).forEach((el) => (el.style.visibility = "visible"));

  // entrance: the first residence opens out of the navy as the stage rises into view
  gsap.fromTo(
    frames[0],
    { clipPath: "inset(16% 12% 16% 12% round 28px)" },
    { clipPath: OPEN, ease: "none", scrollTrigger: { trigger: stage, start: "top bottom", end: "top top", scrub: true } },
  );

  // the type arrives once the window has nearly filled the screen
  const ui = $("[data-scene-ui]", stage);
  if (ui) {
    gsap.fromTo(
      ui,
      { opacity: 0 },
      { opacity: 1, ease: "none", scrollTrigger: { trigger: stage, start: "top 35%", end: "top top", scrub: true } },
    );
  }

  const tl = gsap.timeline({ defaults: { ease: "none", immediateRender: false } });
  for (let i = 0; i < n; i++) {
    const last = i === n - 1;
    tl.fromTo(inners[i], { scale: 1 }, { scale: 1.05, duration: last ? END_HOLD : HOLD }, i);
    if (last) break;
    const at = i + HOLD;
    const len = 1 - HOLD;
    tl.fromTo(inners[i], { scale: 1.05 }, { scale: 1.3, duration: len, ease: "power1.in" }, at)
      .fromTo(dims[i], { opacity: 0 }, { opacity: 0.55, duration: len, ease: "power1.in" }, at)
      .fromTo(frames[i + 1], { clipPath: CLOSED }, { clipPath: OPEN, duration: len, ease: "power2.inOut" }, at)
      .fromTo(inners[i + 1], { scale: 1.45 }, { scale: 1, duration: len, ease: "power2.out" }, at);
  }

  // videos: desktop only, loaded one ahead, playing only while on screen
  const desk = window.matchMedia("(min-width: 768px)");
  const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;
  let inView = false;
  let active = -1;
  const filmShown = () => {
    stage.classList.toggle("has-film", inView && Boolean(videos[active]?.classList.contains("is-on")));
  };
  const load = (i: number) => {
    const v = videos[i];
    if (!v || v.dataset.loaded) return;
    v.dataset.loaded = "1";
    v.addEventListener(
      "playing",
      () => {
        v.classList.add("is-on");
        filmShown();
      },
      { once: true },
    );
    v.src = v.dataset.film ?? "";
  };
  const syncVideos = (t: number) => {
    if (!desk.matches || saveData) return;
    const base = clamp(Math.floor(t), 0, n - 1);
    const show = new Set([base]);
    if (t - base >= HOLD - 0.05 && base + 1 < n) show.add(base + 1);
    if (inView) [base, base + 1].forEach((i) => i < n && load(i));
    videos.forEach((v, i) => {
      if (!v || !v.dataset.loaded) return;
      if (inView && show.has(i)) {
        if (v.paused) v.play().catch(() => {});
      } else if (!v.paused) v.pause();
    });
    filmShown();
  };

  const setActive = (k: number, immediate: boolean) => {
    const prev = active;
    const dir = k >= prev ? 1 : -1;
    active = k;
    items.forEach((el, i) => el.classList.toggle("is-active", i === k));
    links.forEach((el, i) => el.classList.toggle("is-active", i === k));
    if (immediate) {
      gsap.set(rolls, { yPercent: (-100 * k) / n });
      names.forEach((words, i) => gsap.set(words, { yPercent: i === k ? 0 : 110 }));
      return;
    }
    gsap.to(rolls, { yPercent: (-100 * k) / n, duration: 0.9, ease: "expo.out", stagger: 0.035, overwrite: true });
    if (prev >= 0 && prev !== k) {
      gsap.to(names[prev], { yPercent: -110 * dir, duration: 0.5, ease: "power3.in", stagger: 0.015, overwrite: true });
    }
    gsap.fromTo(
      names[k],
      { yPercent: 110 * dir },
      { yPercent: 0, duration: 1.05, ease: "expo.out", stagger: 0.03, delay: 0.22, overwrite: true },
    );
  };

  const update = (t: number) => {
    // the card and name switch halfway through each opening
    const k = clamp(Math.floor(t - HOLD - (1 - HOLD) / 2) + 1, 0, n - 1);
    if (k !== active) setActive(k, false);
    if (progress) gsap.set(progress, { scaleY: t / T });
    ticks.forEach((el, i) => {
      const from = i - (1 - HOLD) / 2;
      const span = i === n - 1 ? T - from : 1;
      gsap.set(el, { scaleX: clamp((t - from) / span, 0, 1) });
    });
    syncVideos(t);
  };
  tl.eventCallback("onUpdate", () => update(tl.time()));

  const st = ScrollTrigger.create({
    trigger: stage,
    start: "top top",
    end: () => `+=${T * window.innerHeight * 0.8}`,
    pin: true,
    scrub: 0.6,
    anticipatePin: 1,
    invalidateOnRefresh: true,
    animation: tl,
  });
  ScrollTrigger.create({
    trigger: section,
    start: "top bottom",
    end: "bottom top",
    onToggle: (self) => {
      inView = self.isActive;
      syncVideos(tl.time());
    },
  });

  // index: jump to a residence just after it has opened
  items.forEach((el) => {
    const go = () => {
      const i = Number(el.dataset.goto);
      const t = i === 0 ? 0 : i + 0.1;
      lenis.scrollTo(st.start + (t / T) * (st.end - st.start), { duration: 1.6 });
    };
    el.addEventListener("click", go);
    cleanups.push(() => el.removeEventListener("click", go));
  });
  cleanups.push(() => videos.forEach((v) => v?.pause()));

  setActive(0, true);
  update(0);
}

/* ------------------------------------------------------------------ */
/* Marquee: endless line, scroll speed and direction push it along      */
/* ------------------------------------------------------------------ */

function marquee(gsap: MotionDeps["gsap"], ScrollTrigger: MotionDeps["ScrollTrigger"]) {
  $$("[data-marquee]").forEach((root) => {
    const track = $("[data-marquee-track]", root);
    if (!track) return;
    const loop = gsap.to(track, { xPercent: -50, duration: 30, ease: "none", repeat: -1, paused: true });
    loop.totalTime(loop.duration() * 400); // room to run backwards too
    ScrollTrigger.create({
      trigger: root,
      start: "top bottom",
      end: "bottom top",
      onToggle: (self) => (self.isActive ? loop.play() : loop.pause()),
      onUpdate: (self) => {
        const dir = self.direction;
        const boost = Math.min(Math.abs(self.getVelocity()) / 260, 6);
        gsap.to(loop, {
          timeScale: dir * (1 + boost),
          duration: 0.2,
          overwrite: true,
          onComplete: () => {
            gsap.to(loop, { timeScale: dir, duration: 1.4, ease: "power2.out", overwrite: true });
          },
        });
      },
    });
  });
}

/* ------------------------------------------------------------------ */
/* Generic reveals                                                      */
/* ------------------------------------------------------------------ */

function reveals(gsap: MotionDeps["gsap"]) {
  $$("[data-zoom]").forEach((el) => {
    gsap.fromTo(el, { scale: 1.14 }, { scale: 1.03, duration: 3.4, ease: "power2.out" });
  });

  $$("[data-reveal]").forEach((el) => {
    const inner = el.firstElementChild;
    if (!inner) return;
    gsap.to(inner, {
      y: 0,
      duration: 1.35,
      ease: "expo.out",
      delay: Number(el.dataset.delay ?? 0),
      scrollTrigger: { trigger: el, start: "top 92%", once: true },
    });
  });

  $$("[data-fade]").forEach((el) => {
    gsap.to(el, {
      opacity: 1,
      y: 0,
      duration: 1.2,
      ease: "power3.out",
      delay: Number(el.dataset.delay ?? 0),
      scrollTrigger: { trigger: el, start: "top 90%", once: true },
    });
  });

  $$("[data-clip]").forEach((el) => {
    gsap.to(el, {
      clipPath: "inset(0% 0 0% 0)",
      duration: 1.6,
      ease: "expo.out",
      scrollTrigger: { trigger: el, start: "top 88%", once: true },
    });
  });

  $$("[data-parallax]").forEach((el) => {
    gsap.fromTo(
      el,
      { yPercent: -5, scale: 1.12 },
      {
        yPercent: 5,
        scale: 1.12,
        ease: "none",
        scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true },
      },
    );
  });

  $$("[data-count]").forEach((el) => {
    const to = Number(el.dataset.to);
    const fmt = new Intl.NumberFormat(el.dataset.locale);
    const state = { v: 0 };
    el.textContent = fmt.format(0);
    gsap.to(state, {
      v: to,
      duration: 1.8,
      ease: "power3.out",
      scrollTrigger: { trigger: el, start: "top 90%", once: true },
      onUpdate: () => {
        el.textContent = fmt.format(Math.round(state.v));
      },
    });
  });
}
