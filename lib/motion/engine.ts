/**
 * All motion for the site, in one framework-free module.
 * The Next.js app calls it from components/Motion.tsx with the npm packages;
 * the static preview bundles it (scripts/preview/entry.ts) and passes the CDN globals.
 *
 * Pages only carry data-attributes:
 *  data-preloader            first-visit loader (counter, mark, curtain)
 *  data-hero                 layered opening: back / title / front + mist + manifesto
 *  data-map                  3D map of the peninsula (lib/map/scene.ts, loaded on demand): pins, area cards
 *  data-marquee              looping line of places, pushed along by scroll speed
 *  data-portfolio            portfolio filters (area, type), price sort, films on hover
 *  data-fit="0.86"           text scaled to a share of the viewport width
 *  data-reveal / data-fade / data-clip / data-zoom / data-parallax / data-count
 */
import type { gsap as GsapType } from "gsap";
import type { ScrollTrigger as ScrollTriggerType } from "gsap/ScrollTrigger";
import type LenisType from "lenis";
import type { MapHandle, MapPin, TerrainMeta } from "../map/scene";

export type MotionDeps = {
  gsap: typeof GsapType;
  ScrollTrigger: typeof ScrollTriggerType;
  Lenis: typeof LenisType;
  /** loads lib/map/scene.ts (three.js) when the map comes near; without it the map shows its still */
  loadMap?: () => Promise<typeof import("../map/scene")>;
  /** turns a root-relative file path into one the page can fetch (the preview serves relative paths) */
  assetUrl?: (src: string) => string;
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

function run({ gsap, ScrollTrigger, Lenis, loadMap, assetUrl = (src) => src }: MotionDeps): Cleanup {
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
    mapScene(gsap, ScrollTrigger, lenis, cleanups, loadMap, assetUrl);
    marquee(gsap, ScrollTrigger);
    portfolio(gsap, ScrollTrigger, cleanups);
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
/* 3D map: the stage pins while the relief rises and the camera tilts; */
/* then pins open area cards and the camera flies to the area.        */
/* ------------------------------------------------------------------ */

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

function webgl2() {
  try {
    const c = document.createElement("canvas");
    const gl = c.getContext("webgl2");
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    return Boolean(gl);
  } catch {
    return false;
  }
}

function mapScene(
  gsap: MotionDeps["gsap"],
  ScrollTrigger: MotionDeps["ScrollTrigger"],
  lenis: LenisType,
  cleanups: Cleanup[],
  loadMap: MotionDeps["loadMap"],
  assetUrl: (src: string) => string,
) {
  const root = $("[data-map]");
  const stage = root && $("[data-map-stage]", root);
  const host = root && $("[data-map-canvas]", root);
  if (!root || !stage || !host) return;
  if (!loadMap || !webgl2()) {
    root.classList.add("map-fallback");
    return;
  }
  const pins = $$<HTMLButtonElement>("[data-pin]", root);
  const cards = $$("[data-card]", root);
  const mobile = window.matchMedia("(max-width: 767px)").matches;
  const terrain = JSON.parse(root.dataset.terrain!) as TerrainMeta;
  const [au, av] = root.dataset.anchor!.split(",").map(Number);

  let map: MapHandle | null = null;
  let dead = false;
  let loading = false;
  let intro = 0;
  let inView = false;
  let open: string | null = null;
  let openedAt = 0;
  const proxy = { b: 1 };
  let blendTween: ReturnType<typeof gsap.to> | null = null;

  const showPins = (on: boolean) => pins.forEach((p) => p.classList.toggle("is-in", on));

  const load = () => {
    if (loading) return;
    loading = true;
    loadMap()
      .then((mod) =>
        mod.createMap({
          host,
          terrain,
          url: assetUrl,
          mobile,
          anchor: { u: au, v: av },
          pins: pins.map((el): MapPin => ({ key: el.dataset.pin!, el, u: Number(el.dataset.u), v: Number(el.dataset.v) })),
        }),
      )
      .then((m) => {
        if (dead) return m.destroy();
        map = m;
        map.setIntro(intro);
        map.setRunning(inView);
        root.classList.add("is-ready");
      })
      .catch((err) => {
        console.warn("map unavailable", err);
        root.classList.add("map-fallback");
      });
  };

  // intro: the stage pins for 1.4 screens; the relief rises over the first 75% of that.
  // Created before the triggers below so they measure the section with its pin spacing.
  const pinST = ScrollTrigger.create({
    trigger: stage,
    start: "top top",
    end: () => `+=${window.innerHeight * 1.4}`,
    pin: true,
    anticipatePin: 1,
    onUpdate: (self) => {
      intro = clamp(self.progress / 0.75, 0, 1);
      map?.setIntro(intro);
      showPins(intro > 0.62);
    },
  });

  // load ahead of time, a screen and a half before the map is reached
  const near = ScrollTrigger.create({
    trigger: root,
    start: "top bottom+=150%",
    end: "bottom top",
    onToggle: (self) => {
      if (self.isActive) load();
    },
  });
  if (root.getBoundingClientRect().top < window.innerHeight * 2.5) load();

  const view = ScrollTrigger.create({
    trigger: root,
    start: "top bottom",
    end: "bottom top",
    onToggle: (self) => {
      inView = self.isActive;
      map?.setRunning(inView);
    },
  });

  const blendTo = (duration: number) => {
    blendTween?.kill();
    proxy.b = 0;
    map?.setBlend(0);
    blendTween = gsap.to(proxy, { b: 1, duration, ease: "none", onUpdate: () => map?.setBlend(proxy.b) });
  };

  const hideCard = (card: HTMLElement) => {
    if (card.hidden) return;
    card.classList.remove("is-open");
    window.setTimeout(() => {
      if (!card.classList.contains("is-open")) card.hidden = true;
    }, 550);
  };

  const openArea = (key: string) => {
    if (!map) return;
    const card = cards.find((c) => c.dataset.card === key);
    if (!card) return;
    cards.forEach((c) => c !== card && hideCard(c));
    card.hidden = false;
    requestAnimationFrame(() => card.classList.add("is-open"));
    pins.forEach((p) => p.setAttribute("aria-expanded", String(p.dataset.pin === key)));
    root.classList.add("is-focused");
    const room = mobile
      ? { x: 0, y: Math.min(0.62, card.offsetHeight / stage.clientHeight) }
      : { x: (card.offsetWidth + 48) / stage.clientWidth, y: 0 };
    map.setCardRoom(room.x, room.y);
    map.focusTo(key);
    blendTo(open ? 1.4 : 1.9);
    open = key;
    openedAt = lenis.scroll;
    $("h3", card)?.focus({ preventScroll: true });
  };

  const closeArea = (returnFocus: boolean) => {
    if (!open || !map) return;
    const key = open;
    open = null;
    cards.forEach(hideCard);
    pins.forEach((p) => p.setAttribute("aria-expanded", "false"));
    root.classList.remove("is-focused");
    map.focusTo(null);
    blendTo(1.5);
    if (returnFocus) pins.find((p) => p.dataset.pin === key)?.focus({ preventScroll: true });
  };

  pins.forEach((p) => {
    const onClick = () => (open === p.dataset.pin ? closeArea(false) : openArea(p.dataset.pin!));
    p.addEventListener("click", onClick);
    cleanups.push(() => p.removeEventListener("click", onClick));
  });
  $$("[data-card-close]", root).forEach((b) => {
    const onClose = () => closeArea(true);
    b.addEventListener("click", onClose);
    cleanups.push(() => b.removeEventListener("click", onClose));
  });
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "Escape") closeArea(true);
  };
  // a click on the map itself (not a pin or card) closes the card
  const onStageClick = (e: MouseEvent) => {
    if (host.contains(e.target as Node) || e.target === stage) closeArea(false);
  };
  // scrolling on closes the card and hands the camera back to the scroll
  const onScroll = () => {
    if (open && Math.abs(lenis.scroll - openedAt) > 140) closeArea(false);
  };
  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const r = stage.getBoundingClientRect();
    map?.setPointer(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1);
  };
  const onResize = () => map?.resize();
  document.addEventListener("keydown", onKey);
  stage.addEventListener("click", onStageClick);
  stage.addEventListener("pointermove", onMove);
  window.addEventListener("resize", onResize);
  lenis.on("scroll", onScroll);
  cleanups.push(() => {
    dead = true;
    document.removeEventListener("keydown", onKey);
    stage.removeEventListener("click", onStageClick);
    stage.removeEventListener("pointermove", onMove);
    window.removeEventListener("resize", onResize);
    blendTween?.kill();
    near.kill();
    view.kill();
    pinST.kill();
    map?.destroy();
    map = null;
  });
}

/* ------------------------------------------------------------------ */
/* Portfolio: area / type filters, price sort, films on hover          */
/* ------------------------------------------------------------------ */

function portfolio(gsap: MotionDeps["gsap"], ScrollTrigger: MotionDeps["ScrollTrigger"], cleanups: Cleanup[]) {
  const root = $("[data-portfolio]");
  if (!root) return;
  const grid = $("[data-pf-grid]", root)!;
  const cards = $$("[data-pf-card]", root);
  const chips = $$<HTMLButtonElement>("[data-filter]", root);
  const sort = $<HTMLSelectElement>("[data-sort]", root);
  const count = $("[data-pf-count]", root);
  const empty = $("[data-pf-empty]", root);
  const counts = JSON.parse(root.dataset.counts ?? "[]") as string[];
  const state = { area: "all", type: "all", sort: "featured" };

  // ?area=yalikavak (links from the map cards)
  const wanted = new URLSearchParams(window.location.search).get("area");
  if (wanted && chips.some((c) => c.dataset.filter === "area" && c.dataset.value === wanted)) state.area = wanted;

  const price = (el: HTMLElement) => (el.dataset.price ? Number(el.dataset.price) : null);
  const arrange = () => {
    const shown = cards.filter((c) => (state.area === "all" || c.dataset.area === state.area) && (state.type === "all" || c.dataset.type === state.type));
    const order = [...shown].sort((a, b) => {
      if (state.sort === "featured") return Number(a.dataset.order) - Number(b.dataset.order);
      const pa = price(a), pb = price(b);
      if (pa === null) return 1; // price on request goes last
      if (pb === null) return -1;
      return state.sort === "high" ? pb - pa : pa - pb;
    });
    cards.forEach((c) => (c.hidden = !shown.includes(c)));
    order.forEach((c) => grid.appendChild(c));
    chips.forEach((c) => c.setAttribute("aria-pressed", String(state[c.dataset.filter as "area" | "type"] === c.dataset.value)));
    if (count) count.textContent = counts[shown.length] ?? String(shown.length);
    if (empty) empty.hidden = shown.length > 0;
    return order;
  };

  let busy: ReturnType<typeof gsap.timeline> | null = null;
  const update = () => {
    busy?.kill();
    busy = gsap
      .timeline()
      .to(grid, { opacity: 0, y: 12, duration: 0.25, ease: "power2.in" })
      .add(() => {
        const order = arrange();
        gsap.set(grid, { opacity: 1, y: 0 });
        gsap.fromTo(order, { opacity: 0, y: 28 }, { opacity: 1, y: 0, duration: 0.8, ease: "power3.out", stagger: 0.06 });
        ScrollTrigger.refresh();
        const url = new URL(window.location.href);
        if (state.area === "all") url.searchParams.delete("area");
        else url.searchParams.set("area", state.area);
        try {
          window.history.replaceState(null, "", url);
        } catch {
          // sandboxed viewers can refuse address changes; the filter still works
        }
      });
  };

  chips.forEach((c) => {
    const onClick = () => {
      state[c.dataset.filter as "area" | "type"] = c.dataset.value!;
      update();
    };
    c.addEventListener("click", onClick);
    cleanups.push(() => c.removeEventListener("click", onClick));
  });
  const onSort = () => {
    state.sort = sort!.value;
    update();
  };
  sort?.addEventListener("change", onSort);
  cleanups.push(() => sort?.removeEventListener("change", onSort));
  arrange();
  // the chip row scrolls sideways on phones: bring a chosen area into view
  const pressed = chips.find((c) => c.dataset.value !== "all" && c.getAttribute("aria-pressed") === "true");
  const row = pressed?.closest<HTMLElement>(".pf-group");
  if (pressed && row) row.scrollLeft += pressed.getBoundingClientRect().left - row.getBoundingClientRect().left - 24;

  // films play while the pointer rests on a card (desktop, not on data saver)
  const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
  if (saveData || !window.matchMedia("(hover: hover) and (min-width: 768px)").matches) return;
  $$<HTMLVideoElement>("[data-hover-film]", root).forEach((video) => {
    const media = video.parentElement!;
    const on = () => {
      video.preload = "auto";
      video.play().then(() => media.classList.add("is-playing")).catch(() => {});
    };
    const off = () => {
      media.classList.remove("is-playing");
      window.setTimeout(() => !media.classList.contains("is-playing") && video.pause(), 800);
    };
    media.addEventListener("pointerenter", on);
    media.addEventListener("pointerleave", off);
    cleanups.push(() => {
      media.removeEventListener("pointerenter", on);
      media.removeEventListener("pointerleave", off);
      video.pause();
    });
  });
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
