#!/usr/bin/env python3
"""Talaqqi — préparation des illustrations.

Usage :
  python3 tools/img.py add <source.png> <nom> <type> [--cell X0,Y0,X1,Y1] [--keep-bg] [--tol N]
  python3 tools/img.py rebuild        # recrée les .avif manquants et app/img/index.json

Types (taille maximale = taille affichée x 3 pour les écrans haute densité) :
  obj    objet de vocabulaire      -> app/img/w/<nom>   côté max 320 px
  scene  scène / histoire          -> app/img/w/<nom>   largeur max 560 px
  icon   icône d'accueil / outil   -> app/img/w/<nom>   côté max 200 px
  char   personnage récurrent      -> app/img/c/<nom>   hauteur max 640 px
  hero   grande image d'en-tête    -> app/img/w/<nom>   côté max 720 px

Chaque image est écrite en WebP (lu par tous les téléphones) et en AVIF (environ 25 % plus léger,
servi automatiquement par le service worker aux navigateurs qui le prennent en charge).
"""
import sys, os, json, glob, hashlib
from collections import deque
from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "app")
PRESET = {"obj": ("w", 320, 320), "scene": ("w", 560, 560), "icon": ("w", 200, 200),
          "char": ("c", 640, 640), "hero": ("w", 720, 720)}


def remove_white(im, tol=28):
    """Rend transparent le fond blanc relié aux bords (le blanc à l'intérieur du dessin est conservé)."""
    im = im.convert("RGBA")
    w, h = im.size
    px = im.load()
    seen = bytearray(w * h)
    q = deque()
    for x in range(w):
        q.append((x, 0)); q.append((x, h - 1))
    for y in range(h):
        q.append((0, y)); q.append((w - 1, y))
    white = lambda p: p[3] < 10 or (p[0] > 255 - tol and p[1] > 255 - tol and p[2] > 255 - tol)
    while q:
        x, y = q.popleft()
        i = y * w + x
        if seen[i]:
            continue
        seen[i] = 1
        p = px[x, y]
        if not white(p):
            continue
        px[x, y] = (255, 255, 255, 0)
        if x > 0: q.append((x - 1, y))
        if x < w - 1: q.append((x + 1, y))
        if y > 0: q.append((x, y - 1))
        if y < h - 1: q.append((x, y + 1))
    # adoucit le liseré blanc : les pixels clairs au bord deviennent semi-transparents
    a = im.split()[3]
    for y in range(1, h - 1):
        for x in range(1, w - 1):
            p = px[x, y]
            if p[3] and min(p[:3]) > 225 and any(px[x + dx, y + dy][3] == 0 for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                px[x, y] = (p[0], p[1], p[2], 90)
    return im


def save(im, base):
    im.save(base + ".webp", "WEBP", quality=82, method=6)
    im.save(base + ".avif", "AVIF", quality=60, speed=4)
    return os.path.getsize(base + ".webp"), os.path.getsize(base + ".avif")


def add(src, name, kind, cell=None, keep_bg=False, tol=28):
    folder, mw, mh = PRESET[kind]
    im = Image.open(src)
    if cell:
        im = im.crop(tuple(int(v) for v in cell.split(",")))
    im = im.convert("RGBA") if keep_bg else remove_white(im, tol)
    box = im.getbbox()
    if box:
        im = im.crop(box)
    im.thumbnail((mw, mh), Image.LANCZOS)
    base = os.path.join(ROOT, "img", folder, name)
    w, a = save(im, base)
    print(f"{folder}/{name}: {im.size[0]}x{im.size[1]}  webp {w // 1024} Ko  avif {a // 1024} Ko")
    rebuild(quiet=True)


def rebuild(quiet=False):
    files, idx = [], {}
    for f in sorted(glob.glob(os.path.join(ROOT, "img", "*", "*.webp"))):
        base = f[:-5]
        if not os.path.exists(base + ".avif"):
            Image.open(f).save(base + ".avif", "AVIF", quality=60, speed=4)
        rel = os.path.relpath(f, ROOT).replace(os.sep, "/")
        files.append(rel)
        idx[rel] = hashlib.sha1(open(f, "rb").read()).hexdigest()[:8]  # empreinte : le téléphone ne retélécharge que les images changées
    with open(os.path.join(ROOT, "img", "index.json"), "w") as fh:
        json.dump(idx, fh, separators=(",", ":"))
    if not quiet:
        tw = sum(os.path.getsize(os.path.join(ROOT, f)) for f in files)
        ta = sum(os.path.getsize(os.path.join(ROOT, f[:-5] + ".avif")) for f in files)
        print(f"{len(files)} images — WebP {tw // 1024} Ko, AVIF {ta // 1024} Ko")


if __name__ == "__main__":
    a = sys.argv[1:]
    if not a or a[0] not in ("add", "rebuild"):
        sys.exit(__doc__)
    if a[0] == "rebuild":
        rebuild()
    else:
        cell = a[a.index("--cell") + 1] if "--cell" in a else None
        tol = int(a[a.index("--tol") + 1]) if "--tol" in a else 28
        add(a[1], a[2], a[3], cell, "--keep-bg" in a, tol)
