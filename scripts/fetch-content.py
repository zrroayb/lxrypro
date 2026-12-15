"""Refresh content/properties.json and public/properties/* from bielinvest.com.

Usage: python3 scripts/fetch-content.py            every residence in content/collection.json
       python3 scripts/fetch-content.py <slug>...  only these; the others stay as they are
Photos are resized to 2560px max and saved without EXIF/location data. Images the source
site cannot serve are skipped. To add a new listing, use scripts/add-listing.py.
"""
import re, html, json, os, io, time, urllib.request, urllib.error
from PIL import Image, ImageOps

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = "https://bielinvest.com"
UA = {"User-Agent": "Mozilla/5.0"}
PROPERTIES = os.path.join(ROOT, "content/properties.json")

def get(url, tries=6):
    # bielinvest.com intermittently answers 500 for photos that do exist: retry with backoff
    for attempt in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60) as r:
                return r.read()
        except urllib.error.HTTPError as e:
            if e.code < 500 or attempt == tries - 1:
                raise
            time.sleep(1.5 * (attempt + 1))

# Source photos with baked-in frame strips: pixels to cut (left, top, right, bottom)
CROPS = {
    "/properties/silence-of-the-forest-peace-of-the-sea/01.jpg": (24, 0, 12, 0),
    "/properties/silence-of-the-forest-peace-of-the-sea/03.jpg": (24, 7, 24, 7),
}

def texts(seg):
    return [html.unescape(t).strip() for t in re.split(r"<[^>]+>", seg) if html.unescape(t).strip()]

def parse(slug, lang):
    s = get(f"{BASE}{'' if lang == 'tr' else '/' + lang}/portfoy/{slug}").decode("utf-8")
    b = s[s.find("<body"):]
    b = re.sub(r"<script.*?</script>", "", b, flags=re.S)
    h1 = b.find("<h1")
    title = texts(b[h1:b.find("</h1>", h1)])[0]
    pre = texts(b[:h1])
    area, ptype, status = pre[-5], pre[-3], pre[-1]
    rest = b[h1:]
    h2s = [m.start() for m in re.finditer(r"<h2", rest)]
    top = texts(rest[:h2s[0]])[1:]
    price = top[1]
    # facts: label/value pairs after the gallery ("Enlarge" / "+" / count)
    i = max(k for k, t in enumerate(top) if t in ("Enlarge", "Увеличить", "Büyüt") or t == "+")
    facts_raw = top[i+1:]
    facts = [{"label": facts_raw[k], "value": facts_raw[k+1]} for k in range(0, len(facts_raw)-1, 2)]
    ov = rest[h2s[0]:h2s[1]]
    ov_items = re.findall(r"<li\b[^>]*>(.*?)</li>", ov, flags=re.S)
    highlights = [" ".join(texts(x)) for x in ov_items]
    ov_noli = re.sub(r"<ul\b.*?</ul>", "", ov, flags=re.S)
    m = re.search(r'<div class="[^"]*whitespace-pre-wrap[^"]*">(.*?)</div>', ov_noli, flags=re.S)
    paras = [html.unescape(x).strip() for x in re.split(r"\n\s*\n", m.group(1))] if m else []
    paras = [x for x in paras if x]
    spec_seg = rest[h2s[1]:]
    spec_seg = spec_seg[:spec_seg.find("<button")] if "<button" in spec_seg else spec_seg
    chips = re.findall(r'<span class="chip">(.*?)</span>', spec_seg, flags=re.S)
    specs = [" ".join(texts(c)) for c in chips]
    ref = re.search(r"(?:Reference|Referans|Референс)[^0-9]{0,80}?(\d{2,5})", " ".join(texts(rest)))
    imgs = sorted(set(re.findall(rf"/properties/{re.escape(slug)}/[^\"&?\s]+?\.(?:jpg|jpeg|png|webp)", s)))
    return {"title": title, "area": area, "type": ptype, "status": status, "price": price,
            "facts": facts, "overview": paras, "highlights": highlights, "specs": specs,
            "reference": ref.group(1) if ref else None, "images": imgs}

def fetch(slug):
    """One listing in all three languages, with its photos saved under public/properties/<slug>/."""
    rec = {"slug": slug, "source": f"{BASE}/en/portfoy/{slug}", "i18n": {}}
    for lang in ("tr", "en", "ru"):
        rec["i18n"][lang] = parse(slug, lang)
    paths = rec["i18n"]["en"]["images"]
    for lang in rec["i18n"]:
        rec["i18n"][lang].pop("images")
    rec["images"] = []
    for path in paths:
        try:
            im = ImageOps.exif_transpose(Image.open(io.BytesIO(get(BASE + path)))).convert("RGB")
        except (urllib.error.HTTPError, OSError) as e:
            print("skip", path, e)
            continue
        if path in CROPS:
            l, t, r, b = CROPS[path]
            im = im.crop((l, t, im.width - r, im.height - b))
        im.thumbnail((2560, 2560), Image.LANCZOS)
        dst = os.path.join(ROOT, "public", path.lstrip("/"))
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        im.save(dst, "JPEG", quality=86, optimize=True, progressive=True)  # no exif written
        rec["images"].append({"src": path, "w": im.width, "h": im.height})
    print(slug, len(rec["images"]), "images")
    return rec

def save(records):
    """Write fetched listings into properties.json, replacing the same slugs and keeping the rest."""
    current = json.load(open(PROPERTIES, encoding="utf-8")) if os.path.exists(PROPERTIES) else []
    fresh = {r["slug"]: r for r in records}
    merged = [fresh.pop(r["slug"], r) for r in current] + list(fresh.values())
    with open(PROPERTIES, "w", encoding="utf-8") as f:
        json.dump(merged, f, ensure_ascii=False, indent=2)

if __name__ == "__main__":
    import sys
    slugs = sys.argv[1:] or [r["slug"] for r in json.load(open(os.path.join(ROOT, "content/collection.json")))["residences"]]
    save([fetch(slug) for slug in slugs])
