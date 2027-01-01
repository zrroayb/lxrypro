/**
 * The first screen as a drone film. The still of its first moment is there at once, the film starts over it as soon as it can
 * play and stops on its last view; there a still picture, sharper than any film, takes its place. Choosing another time of day shows that same view as a picture of that time.
 * If the film may not or cannot play, the last view is shown. A slow line gets a lighter film (film-hafif.mp4, same size, smaller file);
 * should that still stop twice on its way, the picture takes over at once.
 */
const WAIT = 7000; // a slow line gets the last view instead of a late film

/** Was the first picture slow to come? In Mbit/s, over the time its bytes took; other files share the line then, so the line itself is about twice as fast. */
function slow(need: number) {
  const e = (performance.getEntriesByType("resource") as PerformanceResourceTiming[]).find((r) => /\/acilis\/ilk/.test(r.name));
  return !!e?.transferSize && !!e.encodedBodySize && (e.encodedBodySize * 8) / 1000 / Math.max(1, e.responseEnd - e.responseStart) < need;
}

export function startFilm(el: HTMLElement): () => void {
  const film = el.querySelector("video")!, set = (state: string) => (el.dataset.film = state);
  let started = false;
  const still = () => { clearTimeout(late); film.pause(); set("still"); };
  const late = window.setTimeout(() => { if (!started) still(); }, WAIT);
  // the last view as a picture: fetched while the film runs, shown once it is ready
  const last = [...el.querySelectorAll<HTMLImageElement>(".rise-aksam img")];
  const seen = () => { if (!started && film.currentTime > 0 && !film.error && el.dataset.film !== "still") { started = true; clearTimeout(late); set("plays"); last.forEach((i) => (i.loading = "eager")); } };
  const end = () => { set("over"); Promise.all(last.map((i) => i.decode())).then(() => el.dataset.film === "over" && el.setAttribute("data-sharp", ""), () => {}); };
  let stops = 0;
  const waits = () => { if (started && film.readyState < 3 && !film.ended && el.dataset.film === "plays" && ++stops > 1) { film.pause(); end(); } };
  const turned = () => { if (!film.ended) film.pause(); };
  if (window.scrollY > window.innerHeight * 0.5) { still(); return () => {}; }
  film.addEventListener("timeupdate", seen);
  film.addEventListener("ended", end);
  film.addEventListener("waiting", waits);
  film.addEventListener("error", still);
  window.addEventListener("mode", still);
  const tall = window.matchMedia("(max-aspect-ratio: 9/10)").matches, src = tall ? film.dataset.tall! : film.dataset.wide!;
  // the first picture comes whole before the film asks for its share of the line
  const go = () => { if (el.dataset.film === "still") return; film.src = slow(tall ? 1.8 : 6) ? src.replace(".mp4", "-hafif.mp4") : src; film.play().catch(still); };
  el.querySelector<HTMLImageElement>(".rise-ilk img")!.decode().catch(() => {}).then(() => setTimeout(go));
  // out of sight it rests
  const eye = new IntersectionObserver(([e]) => { if (el.dataset.film !== "plays" || film.ended) return; if (e.isIntersecting) film.play().catch(still); else turned(); });
  eye.observe(el);
  return () => { eye.disconnect(); still(); film.removeEventListener("timeupdate", seen); film.removeEventListener("ended", end); film.removeEventListener("waiting", waits); film.removeEventListener("error", still); window.removeEventListener("mode", still); };
}
