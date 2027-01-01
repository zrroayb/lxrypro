/**
 * Pictures of a scene, kept small in memory: the files stay compressed, only the frames asked for with need() are decoded
 * (a decoded frame takes 3 to 5 MB). Whatever is no longer needed is let go at once; drop() lets go of all of them.
 */
export class Frames {
  private files = new Map<string, Blob>();
  private open = new Map<string, ImageBitmap | null>();
  private line: string[] = [];
  private busy = 0;
  private over = false;
  constructor(private came: () => void, private signal: AbortSignal, private hands = 5) {}

  get = (url: string) => this.open.get(url) ?? null;
  /** decode these, the most wanted first */
  need(urls: string[]) {
    const want = new Set(urls);
    for (const [u, b] of this.open) if (!want.has(u)) b?.close(), this.open.delete(u);
    this.line = urls.filter((u) => !this.open.has(u));
    this.pump();
  }
  /** fetch these ahead, one after the other, without decoding them */
  async warm(urls: string[]) {
    for (const u of urls) {
      if (this.over) return;
      if (!this.files.has(u)) await fetch(u, { signal: this.signal }).then(async (r) => { if (r.ok) this.files.set(u, await r.blob()); }).catch(() => {});
    }
  }
  drop() { this.need([]); }
  end() { this.over = true; this.drop(); this.files.clear(); }

  private pump() {
    while (!this.over && this.busy < this.hands && this.line.length) {
      const u = this.line.shift()!;
      this.busy++;
      this.open.set(u, null);
      this.load(u).then((b) => { if (this.over || !this.open.has(u)) b.close(); else this.open.get(u)?.close(), this.open.set(u, b), this.came(); }, () => { if (!this.open.get(u)) this.open.delete(u); }).finally(() => { this.busy--; this.pump(); });
    }
  }
  private async load(u: string) {
    let file = this.files.get(u);
    if (!file) {
      const r = await fetch(u, { signal: this.signal });
      if (!r.ok) throw new Error(u);
      this.files.set(u, (file = await r.blob()));
    }
    return createImageBitmap(file);
  }
}
