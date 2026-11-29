#!/usr/bin/env python3
"""Crop the prototype frame out of a full-window screenshot of a Figma prototype (browser + Figma chrome).

Figma's presentation view puts the frame on a black canvas; this finds that canvas, then the frame
inside it, and saves just the frame. Check the result by eye: a macOS screenshot thumbnail or a
hover tooltip inside the frame will be kept.

Usage:
    python scripts/crop_frame.py ~/Desktop/Screenshot.png --name 05_tracking
    python scripts/crop_frame.py shot.png --name 05_tracking --box 576 489 3322 2035   # manual box
    python scripts/crop_frame.py shot.png --detect-only                                  # print the box

Output goes to screens/<name>.png. Then add the screen + hotspots to storyboard.json and run
scripts/preview_hotspots.py <screen_key> to check coordinates.
"""
import argparse
import sys
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent


def longest_bounded_gap(mask):
    """Longest run of False that has a True run on both sides (i.e. enclosed by black)."""
    m = list(mask)
    best, i, n = None, 0, len(m)
    while i < n:
        if not m[i]:
            j = i
            while j < n and not m[j]:
                j += 1
            if i > 0 and j < n and (best is None or j - i > best[1] - best[0]):
                best = (i, j)
            i = j
        else:
            i += 1
    return best


def detect(im):
    """Frame = the largest non-black block enclosed by Figma's black canvas, first by rows then columns."""
    a = np.asarray(im.convert("RGB")).astype(np.int16)
    black = a.max(axis=2) < 14
    rows = longest_bounded_gap(black.mean(axis=1) > 0.5)
    if not rows:
        sys.exit("could not find black canvas above and below the frame; pass --box X0 Y0 X1 Y1")
    cols = longest_bounded_gap(black[rows[0]:rows[1]].mean(axis=0) > 0.5)
    if not cols:
        sys.exit("could not find black canvas left and right of the frame; pass --box X0 Y0 X1 Y1")
    return (cols[0], rows[0], cols[1], rows[1])


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("screenshot")
    ap.add_argument("--name", help="output name without extension, e.g. 05_tracking")
    ap.add_argument("--box", nargs=4, type=int, metavar=("X0", "Y0", "X1", "Y1"))
    ap.add_argument("--detect-only", action="store_true")
    args = ap.parse_args()

    im = Image.open(args.screenshot).convert("RGB")
    box = tuple(args.box) if args.box else detect(im)
    w, h = box[2] - box[0], box[3] - box[1]
    print(f"frame box {box} -> {w}x{h}")
    if args.detect_only:
        return
    if not args.name:
        sys.exit("--name is required to save")
    existing = sorted((ROOT / "screens").glob("*.png"))
    if existing:
        ew, eh = Image.open(existing[0]).size
        if abs(ew - w) > 2 or abs(eh - h) > 2:
            print(f"warning: existing screens are {ew}x{eh}; this crop is {w}x{h}. "
                  f"Take the screenshot at the same window size/zoom, or pass --box. "
                  f"render.py will resize it, which can blur text.", file=sys.stderr)
    dst = ROOT / "screens" / f"{args.name}.png"
    im.crop(box).save(dst, optimize=True)
    print(dst)


if __name__ == "__main__":
    main()
