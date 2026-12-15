"""Add a bielinvest.com listing to the site with one command.

Usage:
  python3 scripts/add-listing.py <bielinvest.com listing link or slug> [--cover 03.jpg] [--visualization]

What it does:
  1. Reads the listing in Turkish, English and Russian from bielinvest.com, saves its photos
     (2560px max, no EXIF/location) under public/properties/<slug>/ and its text in
     content/properties.json.
  2. Adds it to the end of content/collection.json, with the first photo as its cover unless
     --cover names another. --visualization marks a rendered (not photographed) cover.
     Running it again for a listing that is already in, refreshes its text and photos.
  3. Checks its area against content/regions.json: a known area gets a pin on the home map
     (or grows the existing pin); an unknown area is still listed on the Portfolio page and
     the script says how to put it on the map.

Then: npm run build (and node scripts/build-preview.mjs for the shareable preview).
A moving image (public/film/<slug>.mp4) is optional and made separately; without one the
card shows the cover photo.
"""
import argparse, importlib.util, json, os, re, sys, unicodedata

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
COLLECTION = os.path.join(ROOT, "content/collection.json")
REGIONS = os.path.join(ROOT, "content/regions.json")

spec = importlib.util.spec_from_file_location("fetch_content", os.path.join(ROOT, "scripts/fetch-content.py"))
fetcher = importlib.util.module_from_spec(spec)
spec.loader.exec_module(fetcher)


def slug_of(arg):
    """https://bielinvest.com/en/portfoy/<slug>?x=1 -> <slug>; a bare slug passes through."""
    m = re.search(r"/portfoy/([^/?#]+)", arg)
    slug = m.group(1) if m else arg.strip().strip("/")
    if not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", slug):
        sys.exit(f"Not a bielinvest.com listing link or slug: {arg}")
    return slug


def norm(s):
    # same as lib/content.ts: Turkish lower case, accents off, dotless i to i
    s = s.replace("I", "ı").replace("İ", "i").lower()
    s = unicodedata.normalize("NFD", s)
    s = "".join(c for c in s if not unicodedata.combining(c))
    return s.replace("ı", "i").strip()


def main():
    ap = argparse.ArgumentParser(description="Add a bielinvest.com listing to the site.")
    ap.add_argument("listing", help="bielinvest.com listing link, or its slug")
    ap.add_argument("--cover", help="photo file name to use as the cover, e.g. 03.jpg (default: the first)")
    ap.add_argument("--visualization", action="store_true", help="the cover is a rendering, label it as such")
    args = ap.parse_args()

    slug = slug_of(args.listing)
    rec = fetcher.fetch(slug)
    if not rec["images"]:
        sys.exit("The listing has no photos the site could download; nothing was added.")
    names = [os.path.basename(i["src"]) for i in rec["images"]]
    cover = args.cover or names[0]
    if cover not in names:
        sys.exit(f"--cover {cover} is not one of its photos: {', '.join(names)}")
    fetcher.save([rec])

    collection = json.load(open(COLLECTION, encoding="utf-8"))
    entry = next((r for r in collection["residences"] if r["slug"] == slug), None)
    if entry:
        print(f"Already in the collection: text and photos refreshed, cover {entry['cover']} kept.")
        if args.cover:
            entry["cover"] = cover
        if args.visualization:
            entry["visualization"] = True
    else:
        entry = {"slug": slug, "cover": cover}
        if args.visualization:
            entry["visualization"] = True
        collection["residences"].append(entry)
        print(f"Added as No. {len(collection['residences']):02d}, cover {cover}.")
    with open(COLLECTION, "w", encoding="utf-8") as f:
        json.dump(collection, f, ensure_ascii=False, indent=2)
        f.write("\n")

    en = rec["i18n"]["en"]
    print(f"  {en['title']}\n  {en['area']} · {en['type']} · {en['price']}")
    regions = json.load(open(REGIONS, encoding="utf-8"))["regions"]
    areas = {norm(l["area"]) for l in rec["i18n"].values()}
    region = next((r for r in regions if any(norm(m) in areas for m in r["match"])), None)
    if region:
        print(f"  Map: pin '{region['key']}'.")
    else:
        names = " / ".join(dict.fromkeys(l["area"] for l in rec["i18n"].values()))
        print(
            f"  Map: no pin yet for '{names}'. It is on the Portfolio page; to show it on the map,\n"
            f"  add the area to content/regions.json with the area centre's lat/lon and these names\n"
            f"  in 'match' (only areas inside the Bodrum map appear on it)."
        )
    print("Next: npm run build")


if __name__ == "__main__":
    main()
