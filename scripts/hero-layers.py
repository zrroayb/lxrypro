"""Split a daytime photo into two layers so a title can sit *behind* the building.

  back.webp   the sky alone (photo where it is sky, a fitted sky gradient elsewhere)
  front.webp  everything that is not sky, with a soft alpha edge

The page stacks: back -> title -> front. Because the back layer holds no building,
the layers can drift against each other (mouse / scroll) without ghosting.

Only the sky is modelled; nothing on the property is painted or changed.

Usage: python3 scripts/hero-layers.py <source image> <out dir> [original]
  The source may be an upscaled copy of a public/properties photo; crops are given
  as fractions of the source, so they work for any scale. When the original photo is
  given too, the upscale is clamped to the original's local colour range first
  (anti-ringing), which removes the bright rims an AI upscaler draws along edges.
"""
import os
import sys
from collections import deque

import numpy as np
from PIL import Image, ImageFilter

# Crops as (left, top, right, bottom) fractions of the source, plus the output width.
CROPS = {
    "desktop": ((0.0, 0.14, 1.0, 0.14 + (1.0 * 9 / 16) * (1024 / 1366)), 2560),
    "mobile": ((0.0, 0.0, 1.0, 0.86), 1170),
}

# Sky seed: clearly blue pixels connected to the top edge
def seed_mask(a):
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    sky = (b > r + 35) & (b > g + 8) & (b > 110)
    h, w = sky.shape
    mask = np.zeros_like(sky)
    q = deque((0, x) for x in range(w) if sky[0, x])
    for y, x in q:
        mask[y, x] = True
    while q:
        y, x = q.popleft()
        for ny, nx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
            if 0 <= ny < h and 0 <= nx < w and sky[ny, nx] and not mask[ny, nx]:
                mask[ny, nx] = True
                q.append((ny, nx))
    return mask


def box(x, r, axis):
    """Box filter of radius r along one axis (edge-padded), via cumulative sums."""
    pad = [(0, 0)] * x.ndim
    pad[axis] = (r + 1, r)
    c = np.cumsum(np.pad(x, pad, mode="edge"), axis=axis)
    hi = np.take(c, np.arange(2 * r + 1, c.shape[axis]), axis=axis)
    lo = np.take(c, np.arange(0, c.shape[axis] - 2 * r - 1), axis=axis)
    return (hi - lo) / (2 * r + 1)


def gauss(x, sigma):
    """Three box passes per axis approximate a gaussian blur on float data."""
    r = max(1, round(sigma * 0.85))
    for _ in range(3):
        x = box(box(x, r, 0), r, 1)
    return x


def fit_sky(a, mask, step=4):
    """Quadratic colour model of the sky over (x, y), fitted on seed pixels."""
    h, w = mask.shape
    ys, xs = np.nonzero(mask[::step, ::step])
    ys, xs = ys * step, xs * step
    X, Y = xs / w, ys / h
    A = np.stack([np.ones_like(X), X, Y, X * X, X * Y, Y * Y], 1)
    coef = [np.linalg.lstsq(A, a[ys, xs, c], rcond=None)[0] for c in range(3)]
    gy, gx = np.mgrid[0:h, 0:w]
    GX, GY = gx / w, gy / h
    basis = np.stack([np.ones_like(GX), GX, GY, GX * GX, GX * GY, GY * GY], -1)
    return np.stack([basis @ c for c in coef], -1)


def antiring(im, original, margin=6):
    """Clamp each upscaled pixel to the min/max of the original's 3x3 neighbourhood."""
    ref = Image.open(original).convert("RGB")
    lo = ref.filter(ImageFilter.MinFilter(3)).resize(im.size, Image.BILINEAR)
    hi = ref.filter(ImageFilter.MaxFilter(3)).resize(im.size, Image.BILINEAR)
    a = np.asarray(im).astype(np.int16)
    lo = np.asarray(lo).astype(np.int16) - margin
    hi = np.asarray(hi).astype(np.int16) + margin
    return Image.fromarray(np.clip(a, lo, hi).clip(0, 255).astype(np.uint8), "RGB")


def layers(src, original=None):
    im = Image.open(src).convert("RGB")
    if original:
        im = antiring(im, original)
    # work at ~1400px on the long side for the mask, apply at full size
    a = np.asarray(im).astype(np.float32)
    h, w, _ = a.shape
    scale = max(h, w) / 1400
    small = im.resize((round(w / scale), round(h / scale)), Image.LANCZOS) if scale > 1 else im
    sa = np.asarray(small).astype(np.float32)
    seed_s = seed_mask(sa)
    seed = np.asarray(Image.fromarray((seed_s * 255).astype(np.uint8)).resize((w, h), Image.BILINEAR)) > 127
    sky_global = fit_sky(a, seed)
    # local sky colour (normalised convolution of the seed), so haze near the treeline keys out too
    rad = 14 * scale
    sf = seed.astype(np.float32)
    def blur(x):
        return gauss(x.astype(np.float32), rad)
    wsum = blur(sf)
    local = np.stack([blur(a[..., c] * sf) for c in range(3)], -1) / np.maximum(wsum, 1e-4)[..., None]
    wl = np.clip(wsum * 4, 0, 1)[..., None]
    sky = wl * local + (1 - wl) * sky_global

    # soft key: how close each pixel is to the sky colour, only near the seeded sky
    d = np.linalg.norm(a - sky, axis=-1)
    key = np.clip((52.0 - d) / (52.0 - 16.0), 0, 1)
    near = Image.fromarray((seed * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(2 * round(3 * scale) + 1))
    near = np.asarray(near.filter(ImageFilter.GaussianBlur(1.5 * scale))).astype(np.float32) / 255
    alpha_sky = np.clip(np.maximum(key * near, seed.astype(np.float32)), 0, 1)
    # choke the foreground edge by ~1px so no sky-coloured rim stays opaque
    fg = Image.fromarray(((1 - alpha_sky) * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(2 * max(1, round(0.75 * scale)) + 1))
    fg = fg.filter(ImageFilter.GaussianBlur(0.7 * scale))
    alpha_sky = 1 - np.asarray(fg).astype(np.float32) / 255

    # front: remove the sky's colour from the soft edge so it does not halo over the title
    k = alpha_sky[..., None]
    front_rgb = np.where(k < 0.98, (a - k * sky) / np.maximum(1 - k, 1e-3), a)
    front_rgb = np.clip(front_rgb, 0, 255)
    # where the pixel is mostly sky that estimate turns noisy (warm fringes on foliage),
    # so lean on the colour of the nearby solid foreground instead
    wf = (1 - alpha_sky) ** 2
    rf = max(1.0, 1.5 * scale)
    den = gauss(wf, rf)
    near_fg = np.stack([gauss(a[..., c] * wf, rf) for c in range(3)], -1) / np.maximum(den, 1e-4)[..., None]
    front_rgb = (1 - k) * front_rgb + k * near_fg
    front = np.dstack([front_rgb, (1 - alpha_sky) * 255]).astype(np.uint8)
    back = np.clip(k * a + (1 - k) * sky, 0, 255).astype(np.uint8)
    return Image.fromarray(back, "RGB"), Image.fromarray(front, "RGBA"), Image.fromarray((alpha_sky * 255).astype(np.uint8))


def main(src, out, original=None):
    os.makedirs(out, exist_ok=True)
    back, front, mask = layers(src, original)
    W, H = back.size
    for name, ((l, t, r, b), width) in CROPS.items():
        box = (round(l * W), round(t * H), round(r * W), round(b * H))
        size = (width, round(width * (box[3] - box[1]) / (box[2] - box[0])))
        bk = back.crop(box).resize(size, Image.LANCZOS)
        fr = front.crop(box).resize(size, Image.LANCZOS)
        bk.save(os.path.join(out, f"{name}-back.webp"), "WEBP", quality=80, method=6)
        fr.save(os.path.join(out, f"{name}-front.webp"), "WEBP", quality=84, method=6)
        # flat version for social cards and no-JS fallbacks
        flat = bk.copy()
        flat.paste(fr, (0, 0), fr)
        flat.convert("RGB").save(os.path.join(out, f"{name}.jpg"), "JPEG", quality=84, optimize=True, progressive=True)
        print(name, size, box)
    mask.save(os.path.join(out, "_mask.png"))


if __name__ == "__main__":
    main(*sys.argv[1:4])
