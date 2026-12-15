"""Build the 3D map's terrain files (public/terrain/) from open elevation data.

Usage: python3 scripts/terrain.py
Needs numpy, scipy and Pillow. Tiles are cached in .cache/terrain/ (git-ignored).

Source: AWS Terrain Tiles (Mapzen "terrarium" encoding; SRTM and other public datasets),
https://registry.opendata.aws/terrain-tiles/ . The site credits it in the footer.

Each output PNG packs one sample per pixel:
  R,G  height in metres * 50 (16 bit), 0 at sea
  B    distance from the coast out to sea, 0..4 km -> 0..255 (0 on land)
"""
import io, json, math, os, urllib.request
import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CACHE = os.path.join(ROOT, ".cache/terrain")
OUT = os.path.join(ROOT, "public/terrain")
URL = "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png"

Z = 12
# Area: Bodrum peninsula and the Gulf of Güllük (Kazıklı on its north shore)
NORTH, WEST, SOUTH, EAST = 37.40, 27.19, 36.955, 27.645
SIZES = {"desktop": 1280, "mobile": 640}  # samples along the longer side
SEA_KM = 4.0


def tile_xy(lat, lon):
    n = 2 ** Z
    return (lon + 180) / 360 * n, (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * n


def tile(x, y):
    path = os.path.join(CACHE, f"{Z}_{x}_{y}.png")
    if not os.path.exists(path):
        os.makedirs(CACHE, exist_ok=True)
        with urllib.request.urlopen(URL.format(z=Z, x=x, y=y), timeout=60) as r:
            data = r.read()
        with open(path, "wb") as f:
            f.write(data)
    a = np.asarray(Image.open(path).convert("RGB")).astype(np.float32)
    return a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768


def main():
    fx0, fy0 = tile_xy(NORTH, WEST)
    fx1, fy1 = tile_xy(SOUTH, EAST)
    tx0, ty0, tx1, ty1 = int(fx0), int(fy0), int(fx1), int(fy1)
    mosaic = np.zeros(((ty1 - ty0 + 1) * 256, (tx1 - tx0 + 1) * 256), np.float32)
    for x in range(tx0, tx1 + 1):
        for y in range(ty0, ty1 + 1):
            mosaic[(y - ty0) * 256:(y - ty0 + 1) * 256, (x - tx0) * 256:(x - tx0 + 1) * 256] = tile(x, y)
    # crop to the area, in tile pixels
    px0, py0 = round((fx0 - tx0) * 256), round((fy0 - ty0) * 256)
    px1, py1 = round((fx1 - tx0) * 256), round((fy1 - ty0) * 256)
    h = ndimage.gaussian_filter(mosaic[py0:py1, px0:px1], 0.7)
    lat_mid = (NORTH + SOUTH) / 2
    m_per_px = 156543.034 * math.cos(math.radians(lat_mid)) / 2 ** Z
    W, H = h.shape[1], h.shape[0]
    meta = {
        "source": "AWS Terrain Tiles (Mapzen terrarium; SRTM and other public datasets)",
        "zoom": Z,
        "origin": [tx0 * 256 + px0, ty0 * 256 + py0],  # global pixel position of the top-left sample at this zoom
        "pixels": [W, H],
        "km": [round(W * m_per_px / 1000, 3), round(H * m_per_px / 1000, 3)],
        "maxHeight": round(float(h.max()), 1),
        "files": {},
    }
    os.makedirs(OUT, exist_ok=True)
    for name, long_side in SIZES.items():
        s = long_side / max(W, H)
        w, hh = round(W * s), round(H * s)
        hs = np.asarray(Image.fromarray(h).resize((w, hh), Image.BICUBIC))
        land = hs > 1.0
        land = ndimage.binary_closing(ndimage.binary_opening(land))
        # sea specks inside land (and land specks at sea) become land / sea
        lab, n = ndimage.label(~land)
        if n:
            sizes = ndimage.sum(np.ones_like(lab), lab, range(1, n + 1))
            for i, sz in enumerate(sizes, 1):
                if sz < 20 * s * s * 4:
                    land[lab == i] = True
        height = np.where(land, np.maximum(hs, 2.0), 0)
        sea = ndimage.distance_transform_edt(~land) * (m_per_px / s) / (SEA_KM * 1000) * 255
        v = np.clip(height * 50, 0, 65535).astype(np.uint16)
        img = np.dstack([(v >> 8).astype(np.uint8), (v & 255).astype(np.uint8), np.clip(sea, 0, 255).astype(np.uint8)])
        file = f"terrain-{name}.png"
        Image.fromarray(img, "RGB").save(os.path.join(OUT, file), optimize=True)
        meta["files"][name] = {"src": f"/terrain/{file}", "size": [w, hh]}
        print(file, w, hh, os.path.getsize(os.path.join(OUT, file)) // 1024, "KB")
    meta["seaKm"] = SEA_KM
    with open(os.path.join(OUT, "terrain.json"), "w") as f:
        json.dump(meta, f, indent=1)


if __name__ == "__main__":
    main()
