/** The house in the chosen wall and timber: the new picture is laid over the old one and fades in once it is there. */
export function startFacade(el: HTMLElement): () => void {
  const view = el.querySelector<HTMLElement>("[data-view]")!, form = el.querySelector("form")!, stop = new AbortController(), { signal } = stop;
  const phone = window.matchMedia("(max-width: 767px)").matches;
  const src = (wall: string, timber: string) => `/koleksiyon/cephe/${wall}-${timber}${document.documentElement.dataset.mode === "day" ? "" : "-ay"}${phone ? "-small" : ""}.webp`;
  const get = (k: string) => form.querySelector<HTMLInputElement>(`input[name=${k}]:checked`)!.value;
  let turn = 0;
  const change = async () => {
    const mine = ++turn, img = new Image();
    img.src = src(get("wall"), get("timber"));
    img.alt = view.querySelector("img")!.alt;
    try { await img.decode(); } catch { return; }
    if (mine !== turn || signal.aborted) return;
    img.className = "facade-new";
    view.append(img);
    void img.offsetWidth;
    img.classList.add("is-in");
    setTimeout(() => { [...view.querySelectorAll("img")].slice(0, -1).forEach((old) => { if (old.compareDocumentPosition(img) & Node.DOCUMENT_POSITION_FOLLOWING) old.remove(); }); }, 1000);
  };
  form.addEventListener("change", change, { signal });
  form.addEventListener("submit", (e) => e.preventDefault(), { signal });
  window.addEventListener("mode", change, { signal });
  // the first look at a choice should not wait: fetch the neighbours once the section is near
  const near = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    near.disconnect();
    form.querySelectorAll<HTMLInputElement>("input[name=wall]").forEach((i) => { new Image().src = src(i.value, get("timber")); });
    form.querySelectorAll<HTMLInputElement>("input[name=timber]").forEach((i) => { new Image().src = src(get("wall"), i.value); });
  }, { rootMargin: "40% 0px" });
  near.observe(el);
  // the choices hop one after another: these are buttons
  const show = new IntersectionObserver(([e]) => { if (e.isIntersecting) show.disconnect(), form.classList.add("is-hinting"); }, { threshold: 0.8 });
  show.observe(form);
  return () => { stop.abort(); near.disconnect(); show.disconnect(); };
}
