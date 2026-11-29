#!/usr/bin/env python3
"""Draw every hotspot from storyboard.json onto its screen so coordinates can be checked by eye.

Usage:
    python scripts/preview_hotspots.py            # all screens -> previews/hotspots_<screen>.png
    python scripts/preview_hotspots.py activity   # one screen
"""
import json
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent


def font(size):
    for p in [ROOT / "assets/fonts/Inter-SemiBold.otf", "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"]:
        try:
            return ImageFont.truetype(str(p), size)
        except OSError:
            continue
    return ImageFont.load_default()


def main():
    sb = json.loads((ROOT / "storyboard.json").read_text())
    only = sys.argv[1:] or list(sb["screens"].keys())
    out_dir = ROOT / "previews"
    out_dir.mkdir(exist_ok=True)
    f = font(26)
    for key in only:
        scr = sb["screens"][key]
        im = Image.open(ROOT / scr["file"]).convert("RGB")
        d = ImageDraw.Draw(im, "RGBA")
        if "panel_x" in scr:
            x = scr["panel_x"]
            d.line([(x, 0), (x, im.height)], fill=(0, 170, 90, 255), width=4)
            d.text((x + 8, im.height - 40), "panel_x", fill=(0, 140, 70, 255), font=f)
        for name, (x, y, w, h) in scr.get("hotspots", {}).items():
            cam = name.startswith("cam_")
            color = (230, 120, 0) if cam else (220, 20, 60)
            d.rectangle([x, y, x + w, y + h], outline=color + (255,), width=4)
            if not cam:
                d.rectangle([x, y, x + w, y + h], fill=color + (30,))
                cx, cy = x + w / 2, y + h / 2
                d.ellipse([cx - 7, cy - 7, cx + 7, cy + 7], fill=color + (255,))
            d.text((x + 6, y - 32 if y > 40 else y + h + 4), name, fill=color + (255,), font=f)
        dst = out_dir / f"hotspots_{key}.png"
        im.save(dst)
        print(dst)


if __name__ == "__main__":
    main()
