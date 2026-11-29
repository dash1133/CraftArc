#!/usr/bin/env python3
"""Render ARC flow GIFs (and MP4s) from storyboard.json.

Everything you see in the output is a real prototype screen; motion is added on top
(cursor, click ripple, camera zoom/pan, crossfades, side-panel slide-in/out, caption band).

Usage:
    python scripts/render.py                          # every GIF listed in storyboard.json
    python scripts/render.py --only arc-devplan-walkthrough
    python scripts/render.py --width 960 --no-mp4     # smaller GIFs, skip MP4
    python scripts/render.py --contact-sheet          # also save a frame grid for visual QA
    python scripts/render.py --validate               # check storyboard references only
    python scripts/render.py --list                   # list GIFs and estimated durations

Requires: Python 3.9+, Pillow, numpy. Recommended: ffmpeg (GIF palette + MP4) and gifsicle
(GIF size). Falls back to Pillow-only GIF encoding when ffmpeg is missing.
"""
import argparse
import json
import math
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent.parent

# ----------------------------------------------------------------------------- helpers


def ease_in_out(t):
    t = min(max(t, 0.0), 1.0)
    return 4 * t ** 3 if t < 0.5 else 1 - (-2 * t + 2) ** 3 / 2


def ease_out(t):
    t = min(max(t, 0.0), 1.0)
    return 1 - (1 - t) ** 3


def ease_in(t):
    t = min(max(t, 0.0), 1.0)
    return t ** 3


def smoothstep(a, b, t):
    if b == a:
        return 1.0 if t >= b else 0.0
    x = min(max((t - a) / (b - a), 0.0), 1.0)
    return x * x * (3 - 2 * x)


def lerp(a, b, t):
    return a + (b - a) * t


def lerp_box(a, b, t):
    return tuple(lerp(x, y, t) for x, y in zip(a, b))


def hex_rgb(h):
    h = h.lstrip("#")
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def load_font(names, size):
    for n in names:
        for p in [ROOT / "assets/fonts" / n, Path("/usr/share/fonts/opentype/inter") / n]:
            if p.exists():
                return ImageFont.truetype(str(p), size)
    for p in ["/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", "/Library/Fonts/Arial.ttf",
              "C:/Windows/Fonts/arial.ttf"]:
        if Path(p).exists():
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


# ----------------------------------------------------------------------------- storyboard


class StoryError(Exception):
    pass


class Story:
    def __init__(self, path):
        self.path = Path(path)
        self.sb = json.loads(self.path.read_text())
        self.screens = {}
        size = None
        for key, scr in self.sb["screens"].items():
            im = Image.open(ROOT / scr["file"]).convert("RGB")
            if size is None:
                size = im.size
            elif im.size != size:
                print(f"warning: {scr['file']} is {im.size}, expected {size}; resizing", file=sys.stderr)
                im = im.resize(size, Image.LANCZOS)
            self.screens[key] = im
        self.W, self.H = size
        self.scenes = {s["id"]: s for s in self.sb["scenes"]}

    # refs: "screen.hotspot" | [x, y] | [x, y, w, h] | "full"
    def box(self, ref):
        if ref == "full":
            return (0.0, 0.0, float(self.W), float(self.H))
        if isinstance(ref, (list, tuple)):
            if len(ref) == 4:
                return tuple(float(v) for v in ref)
            if len(ref) == 2:
                return (float(ref[0]), float(ref[1]), 0.0, 0.0)
        if isinstance(ref, str) and "." in ref:
            scr, name = ref.split(".", 1)
            try:
                return tuple(float(v) for v in self.sb["screens"][scr]["hotspots"][name])
            except KeyError:
                pass
        raise StoryError(f"cannot resolve reference {ref!r}")

    def point(self, ref, anchor=None):
        x, y, w, h = self.box(ref)
        ax, ay = anchor if anchor else (0.5, 0.5)
        return (x + w * ax, y + h * ay)

    def validate(self):
        errors = []
        for gif in self.sb["gifs"]:
            for sid in gif["scenes"]:
                if sid not in self.scenes:
                    errors.append(f"gif {gif['name']}: unknown scene {sid!r}")
        known = {"caption", "wait", "move", "click", "camera", "cut_to", "fade_to", "zoom_to",
                 "panel_in", "panel_out"}
        for s in self.sb["scenes"]:
            st = s.get("start", {})
            if st.get("screen") not in self.screens:
                errors.append(f"scene {s['id']}: start.screen {st.get('screen')!r} unknown")
            try:
                self.point(st.get("cursor", [self.W / 2, self.H / 2]))
            except StoryError as e:
                errors.append(f"scene {s['id']}: start.cursor {e}")
            for i, step in enumerate(s["steps"]):
                where = f"scene {s['id']} step {i} ({step.get('do')})"
                if step.get("do") not in known:
                    errors.append(f"{where}: unknown action")
                    continue
                for k in ("to", "focus", "box", "camera"):
                    if k in step:
                        try:
                            self.box(step[k])
                        except StoryError as e:
                            errors.append(f"{where}: {e}")
                if "screen" in step and step["screen"] not in self.screens:
                    errors.append(f"{where}: unknown screen {step['screen']!r}")
                if step["do"] == "panel_in" and "panel_x" not in self.sb["screens"].get(step.get("screen"), {}):
                    errors.append(f"{where}: target screen needs panel_x")
        return errors


# ----------------------------------------------------------------------------- renderer


class Renderer:
    def __init__(self, story, width, fps, frames_dir, gif_cfg):
        self.st = story
        out = story.sb["output"]
        self.fps = fps
        self.dt = 1.0 / fps
        self.out_w = width
        self.view_h = int(round(width * story.H / story.W / 2) * 2)
        self.scale = width / 1280.0
        self.band = out.get("caption_band", True)
        self.band_h = int(round(out.get("band_height", 64) * self.scale / 2) * 2) if self.band else 0
        c = out.get("colors", {})
        self.c_band = hex_rgb(c.get("band", "#1C2A4C"))
        self.c_accent = hex_rgb(c.get("accent", "#345CDD"))
        self.c_text = hex_rgb(c.get("text", "#FFFFFF"))
        self.c_ripple = hex_rgb(c.get("ripple", "#345CDD"))
        self.frames_dir = Path(frames_dir)
        self.n = 0
        self.first = None
        self.last = None
        self.gif_cfg = gif_cfg
        self._view_cache = {}
        self._band_cache = {}
        self._build_cursor()
        # state
        self.screen = None
        self.img = None
        self.cam = self.full_cam()
        self.cursor = (story.W / 2, story.H / 2)
        self.cursor_alpha = 1.0
        self.press = 0
        self.ripples = []
        self.caption = ""
        self.prev_caption = None
        self.cap_age = 99.0
        self.label = ""

    # ---- camera
    def full_cam(self):
        return (0.0, 0.0, float(self.st.W), float(self.st.H))

    def fit_cam(self, box):
        x, y, w, h = box
        if w <= 0 or h <= 0:
            return self.full_cam()
        aspect = self.out_w / self.view_h
        cx, cy = x + w / 2, y + h / 2
        if w / h > aspect:
            h = w / aspect
        else:
            w = h * aspect
        w, h = min(w, self.st.W), min(h, self.st.H)
        x = min(max(cx - w / 2, 0), self.st.W - w)
        y = min(max(cy - h / 2, 0), self.st.H - h)
        return (x, y, w, h)

    def cam_from(self, ref):
        return self.full_cam() if ref == "full" else self.fit_cam(self.st.box(ref))

    # ---- drawing
    def _build_cursor(self):
        pts = [(0, 0), (0, 17), (4.2, 13.2), (7, 19.5), (9.6, 18.4), (6.9, 12.3), (12.3, 12.3)]
        target_h = 27 * self.scale
        ss = 4
        k = target_h / 19.5 * ss
        pad = int(4 * k)
        size = (int(13 * k) + 2 * pad, int(20 * k) + 2 * pad)

        def sprite(scale):
            kk = k * scale
            P = [(pad + x * kk, pad + y * kk) for x, y in pts]
            shadow = Image.new("L", size, 0)
            ImageDraw.Draw(shadow).polygon([(x + 1.2 * kk, y + 1.8 * kk) for x, y in P], fill=110)
            shadow = shadow.filter(ImageFilter.GaussianBlur(1.4 * kk))
            im = Image.new("RGBA", size, (0, 0, 0, 0))
            im.paste((0, 0, 0, 255), (0, 0), shadow)
            d = ImageDraw.Draw(im)
            d.polygon(P, fill=(255, 255, 255, 255))
            d.line(P + [P[0]], fill=(0, 0, 0, 255), width=max(1, int(1.25 * kk)), joint="curve")
            small = im.resize((size[0] // ss, size[1] // ss), Image.LANCZOS)
            return small, pad / ss

        self.cur_sprite, self.cur_off = sprite(1.0)
        self.cur_sprite_press, _ = sprite(0.86)

    def view(self, img, cam):
        key = (id(img), tuple(round(v, 2) for v in cam))
        v = self._view_cache.get(key)
        if v is None:
            x, y, w, h = cam
            v = img.resize((self.out_w, self.view_h), Image.LANCZOS, box=(x, y, x + w, y + h))
            if len(self._view_cache) > 64:
                self._view_cache.clear()
            self._view_cache[key] = v
        return v

    def to_out(self, p, cam):
        x, y, w, h = cam
        return ((p[0] - x) * self.out_w / w, (p[1] - y) * self.view_h / h)

    def band_img(self, caption, label):
        key = (caption, label)
        if key in self._band_cache:
            return self._band_cache[key]
        s = self.scale
        im = Image.new("RGB", (self.out_w, self.band_h), self.c_band)
        d = ImageDraw.Draw(im)
        x = int(22 * s)
        if label:
            f = load_font(["Inter-SemiBold.otf"], int(13 * s))
            text = label.upper()
            tw = d.textlength(text, font=f)
            ph = int(28 * s)
            pw = int(tw + 24 * s)
            py = (self.band_h - ph) // 2
            d.rounded_rectangle([x, py, x + pw, py + ph], radius=ph // 2, fill=self.c_accent)
            d.text((x + pw / 2, py + ph / 2), text, font=f, fill=self.c_text, anchor="mm")
            x += pw + int(18 * s)
        avail = self.out_w - x - int(22 * s)
        if caption:
            for size in (21, 20, 19, 18, 17):
                f = load_font(["Inter-Medium.otf"], int(size * s))
                if d.textlength(caption, font=f) <= avail:
                    d.text((x, self.band_h / 2), caption, font=f, fill=self.c_text, anchor="lm")
                    break
            else:
                f = load_font(["Inter-Medium.otf"], int(16 * s))
                words, lines, cur = caption.split(), [], ""
                for wd in words:
                    trial = (cur + " " + wd).strip()
                    if d.textlength(trial, font=f) <= avail or not cur:
                        cur = trial
                    else:
                        lines.append(cur)
                        cur = wd
                lines.append(cur)
                lh = int(20 * s)
                y0 = self.band_h / 2 - lh * (len(lines[:2]) - 1) / 2
                for i, ln in enumerate(lines[:2]):
                    d.text((x, y0 + i * lh), ln, font=f, fill=self.c_text, anchor="lm")
        self._band_cache[key] = im
        return im

    # ---- frame output
    def emit(self, v=None, cam_for_cursor=None):
        cam = cam_for_cursor or self.cam
        v = (v if v is not None else self.view(self.img, cam)).convert("RGBA")
        overlay = Image.new("RGBA", v.size, (0, 0, 0, 0))
        d = ImageDraw.Draw(overlay)
        dur = 0.55
        for r in self.ripples:
            p = self.to_out((r[0], r[1]), cam)
            k = r[2] / dur
            rad = (8 + 30 * ease_out(k)) * self.scale
            a = int(150 * (1 - k))
            d.ellipse([p[0] - rad, p[1] - rad, p[0] + rad, p[1] + rad], fill=self.c_ripple + (a // 3,),
                      outline=self.c_ripple + (a,), width=max(2, int(3 * self.scale)))
        v = Image.alpha_composite(v, overlay)
        if self.cursor_alpha > 0.01:
            spr = self.cur_sprite_press if self.press > 0 else self.cur_sprite
            if self.cursor_alpha < 0.99:
                spr = spr.copy()
                spr.putalpha(spr.getchannel("A").point(lambda a: int(a * self.cursor_alpha)))
            p = self.to_out(self.cursor, cam)
            v.alpha_composite(spr, (int(round(p[0] - self.cur_off)), int(round(p[1] - self.cur_off))))
        frame = Image.new("RGB", (self.out_w, self.view_h + self.band_h), self.c_band)
        frame.paste(v.convert("RGB"), (0, 0))
        if self.band:
            b = self.band_img(self.caption, self.label)
            if self.prev_caption is not None and self.cap_age < 0.3:
                b = Image.blend(self.band_img(self.prev_caption, self.label), b, smoothstep(0, 0.3, self.cap_age))
            frame.paste(b, (0, self.view_h))
        self.write(frame)
        # advance time
        self.cap_age += self.dt
        self.press = max(0, self.press - 1)
        self.ripples = [(x, y, a + self.dt) for x, y, a in self.ripples if a + self.dt < dur]

    def write(self, frame):
        if self.first is None:
            self.first = frame
        self.last = frame
        frame.save(self.frames_dir / f"f_{self.n:05d}.png", compress_level=1)
        self.n += 1

    def frames_for(self, s):
        return max(1, int(round(s * self.fps)))

    # ---- actions
    def start_scene(self, scene, first):
        self.label = scene.get("label", "")
        if first:
            st = scene["start"]
            self.screen = st["screen"]
            self.img = self.st.screens[self.screen]
            self.cam = self.cam_from(st.get("camera", "full"))
            self.cursor = self.st.point(st.get("cursor", [self.st.W * 0.6, self.st.H * 0.9]))
            self.cursor_alpha = 1.0

    def do(self, step):
        a = step["do"]
        getattr(self, "a_" + a)(step)

    def a_caption(self, step):
        if step.get("text", "") != self.caption:
            self.prev_caption = self.caption if self.n > 0 else None  # first caption appears instantly
            self.caption = step.get("text", "")
            self.cap_age = 0.0

    def a_wait(self, step):
        for _ in range(self.frames_for(step.get("s", 1.0))):
            self.emit()

    def a_move(self, step):
        p0 = self.cursor
        p1 = self.st.point(step["to"], step.get("anchor"))
        cam0 = self.cam
        cam1 = self.cam_from(step["camera"]) if "camera" in step else cam0
        dx, dy = p1[0] - p0[0], p1[1] - p0[1]
        dist = math.hypot(dx, dy)
        bend = step.get("arc", 0.12)
        ctrl = ((p0[0] + p1[0]) / 2 - dy * bend, (p0[1] + p1[1]) / 2 + dx * bend) if dist else p0
        n = self.frames_for(step.get("s", 0.8))
        for i in range(1, n + 1):
            t = ease_in_out(i / n)
            u = 1 - t
            self.cursor = (u * u * p0[0] + 2 * u * t * ctrl[0] + t * t * p1[0],
                           u * u * p0[1] + 2 * u * t * ctrl[1] + t * t * p1[1])
            self.cam = lerp_box(cam0, cam1, t)
            self.emit()

    def a_click(self, step):
        self.ripples.append((self.cursor[0], self.cursor[1], 0.0))
        self.press = 3
        for _ in range(self.frames_for(step.get("s", 0.25))):
            self.emit()

    def a_camera(self, step):
        cam0, cam1 = self.cam, self.cam_from(step["box"])
        n = self.frames_for(step.get("s", 0.8))
        for i in range(1, n + 1):
            self.cam = lerp_box(cam0, cam1, ease_in_out(i / n))
            self.emit()

    def _set_screen(self, key):
        self.screen = key
        self.img = self.st.screens[key]

    def a_cut_to(self, step):
        self._set_screen(step["screen"])
        self.emit()

    def a_fade_to(self, step):
        A = self.view(self.img, self.cam)
        nxt = self.st.screens[step["screen"]]
        B = self.view(nxt, self.cam)
        n = self.frames_for(step.get("s", 0.5))
        for i in range(1, n + 1):
            self.emit(Image.blend(A, B, ease_in_out(i / n)))
        self._set_screen(step["screen"])

    def a_zoom_to(self, step):
        """Camera pushes into `focus` on the current screen, dips to the page background colour,
        then the next screen settles from the same zoom back to full view (reads as navigation)."""
        zoom = step.get("zoom", 1.6)
        fx, fy = self.st.point(step["focus"])
        Z = self.fit_cam((fx - self.st.W / zoom / 2, fy - self.st.H / zoom / 2, self.st.W / zoom, self.st.H / zoom))
        cam0, full = self.cam, self.full_cam()
        A, B = self.img, self.st.screens[step["screen"]]
        dip = Image.new("RGB", (self.out_w, self.view_h), tuple(step.get("dip_color", (242, 245, 249))))
        n = self.frames_for(step.get("s", 1.0))
        for i in range(1, n + 1):
            t = i / n
            if t <= 0.5:
                cam = lerp_box(cam0, Z, ease_in_out(t / 0.5))
                v = Image.blend(self.view(A, cam), dip, smoothstep(0.2, 0.5, t))
            else:
                cam = lerp_box(Z, full, ease_in_out((t - 0.5) / 0.5))
                v = Image.blend(self.view(B, cam), dip, 1 - smoothstep(0.5, 0.8, t))
            self.cursor_alpha = 1 - smoothstep(0.1, 0.35, t) + smoothstep(0.75, 1.0, t)
            self.emit(v, cam_for_cursor=cam)
        self.cursor_alpha = 1.0
        self.cam = full
        self._set_screen(step["screen"])

    def _slide(self, base_img, panel_img, px, n, progress):
        W, H = self.st.W, self.st.H
        base = np.asarray(base_img).astype(np.float32)
        strip = np.asarray(panel_img)[:, px:, :]
        sw = int(48 * self.st.W / 2746)
        cols = np.arange(sw, dtype=np.float32)
        for i in range(1, n + 1):
            e = progress(i / n)
            xl = int(round(px + (W - px) * (1 - e)))
            arr = base.copy()
            if xl < W:
                a0 = max(0, xl - sw)
                g = ((cols[sw - (xl - a0):] + 1) / sw) ** 2 * 0.10
                arr[:, a0:xl, :] *= (1 - g)[None, :, None]
                arr[:, xl:, :] = strip[:, : W - xl, :]
            self.emit(self.view(Image.fromarray(arr.astype(np.uint8)), self.cam))

    def a_panel_in(self, step):
        tgt = step["screen"]
        px = int(self.st.sb["screens"][tgt]["panel_x"])
        n = self.frames_for(step.get("s", 0.5))
        self._slide(self.img, self.st.screens[tgt], px, n, ease_out)
        self._set_screen(tgt)
        self.emit()

    def a_panel_out(self, step):
        px = int(self.st.sb["screens"][self.screen].get("panel_x", self.st.W))
        n = self.frames_for(step.get("s", 0.45))
        self._slide(self.st.screens[step["screen"]], self.img, px, n, lambda t: 1 - ease_in(t))
        self._set_screen(step["screen"])
        self.emit()

    def loop_fade(self, s):
        if not s or self.first is None:
            return
        A, B = self.last, self.first
        n = self.frames_for(s)
        for i in range(1, n + 1):
            self.write(Image.blend(A, B, ease_in_out(i / n)))


# ----------------------------------------------------------------------------- encode


def encode(frames_dir, fps, out_base, cfg, want_mp4):
    """GIF: ffmpeg two-stage palette at cfg gif_fps, then gifsicle -O3 --lossy if available.
    MP4: H.264 at the full render fps (smaller and smoother; use it wherever video is accepted)."""
    pattern = str(Path(frames_dir) / "f_%05d.png")
    gif = out_base.with_suffix(".gif")
    mp4 = out_base.with_suffix(".mp4")
    gif_fps = min(cfg.get("gif_fps", fps), fps)
    dither = cfg.get("gif_dither", "none")
    if shutil.which("ffmpeg"):
        vf = (f"fps={gif_fps},split[a][b];[a]palettegen=max_colors=256[p];"
              f"[b][p]paletteuse=dither={dither}:diff_mode=rectangle")
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-framerate", str(fps), "-i", pattern,
                        "-vf", vf, "-loop", "0", str(gif)], check=True)
        if want_mp4:
            subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-framerate", str(fps), "-i", pattern,
                            "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", "-preset", "slow",
                            "-movflags", "+faststart", str(mp4)], check=True)
    else:
        print("ffmpeg not found: using Pillow GIF encoder (larger files, no MP4)", file=sys.stderr)
        files = sorted(Path(frames_dir).glob("f_*.png"))[:: max(1, round(fps / gif_fps))]
        ims = [Image.open(f).convert("RGB").quantize(colors=256, method=Image.MEDIANCUT) for f in files]
        ims[0].save(gif, save_all=True, append_images=ims[1:], duration=int(1000 / gif_fps), loop=0, optimize=True)
        want_mp4 = False
    lossy = cfg.get("gif_lossy", 0)
    if shutil.which("gifsicle"):
        cmd = ["gifsicle", "-O3", "--no-warnings"] + ([f"--lossy={lossy}"] if lossy else []) + [str(gif), "-o", str(gif)]
        subprocess.run(cmd, check=True)
    elif lossy:
        print("tip: install gifsicle (brew/apt install gifsicle) to shrink GIFs ~50%", file=sys.stderr)
    return gif, (mp4 if want_mp4 and mp4.exists() else None)


def contact_sheet(frames_dir, dst, cols=4, rows=4, thumb_w=480):
    files = sorted(Path(frames_dir).glob("f_*.png"))
    k = cols * rows
    picks = [files[round(i * (len(files) - 1) / (k - 1))] for i in range(k)]
    first = Image.open(picks[0])
    th = int(first.height * thumb_w / first.width)
    sheet = Image.new("RGB", (cols * thumb_w + (cols + 1) * 8, rows * (th + 24) + (rows + 1) * 8), (235, 235, 235))
    d = ImageDraw.Draw(sheet)
    f = load_font(["Inter-Medium.otf"], 14)
    for i, p in enumerate(picks):
        r, c = divmod(i, cols)
        x, y = 8 + c * (thumb_w + 8), 8 + r * (th + 24 + 8)
        sheet.paste(Image.open(p).convert("RGB").resize((thumb_w, th), Image.LANCZOS), (x, y + 20))
        d.text((x, y + 2), p.stem, font=f, fill=(60, 60, 60))
    sheet.save(dst)
    return dst


# ----------------------------------------------------------------------------- main


def estimate(story, gif, fps):
    total = 0.0
    for sid in gif["scenes"]:
        for step in story.scenes[sid]["steps"]:
            total += {"caption": 0, "cut_to": 1 / fps}.get(step["do"], step.get("s", 0.25 if step["do"] == "click" else 0.8))
    return total + gif.get("loop_fade", 0)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--storyboard", default=str(ROOT / "storyboard.json"))
    ap.add_argument("--only", nargs="*", help="GIF names to render (default: all)")
    ap.add_argument("--width", type=int, help="output width in px (default from storyboard)")
    ap.add_argument("--fps", type=int)
    ap.add_argument("--out", default=str(ROOT / "output"))
    ap.add_argument("--no-mp4", action="store_true")
    ap.add_argument("--contact-sheet", action="store_true", help="save a 4x4 frame grid per GIF for QA")
    ap.add_argument("--keep-frames", action="store_true", help="keep PNG frames in output/frames_<name>/")
    ap.add_argument("--validate", action="store_true")
    ap.add_argument("--list", action="store_true")
    args = ap.parse_args()

    story = Story(args.storyboard)
    errors = story.validate()
    if errors:
        print("storyboard problems:\n  " + "\n  ".join(errors), file=sys.stderr)
        sys.exit(1)
    out_cfg = story.sb["output"]
    fps = args.fps or out_cfg.get("fps", 20)
    width = args.width or out_cfg.get("width", 1280)
    if args.validate:
        print("storyboard OK")
        return
    if args.list:
        for g in story.sb["gifs"]:
            print(f"{g['name']:32s} scenes={','.join(g['scenes'])}  ~{estimate(story, g, fps):.1f}s")
        return

    out_dir = Path(args.out)
    out_dir.mkdir(parents=True, exist_ok=True)
    gifs = [g for g in story.sb["gifs"] if not args.only or g["name"] in args.only]
    if args.only and len(gifs) != len(args.only):
        known = [g["name"] for g in story.sb["gifs"]]
        sys.exit(f"unknown GIF name in --only; known: {known}")

    for g in gifs:
        tmp = Path(tempfile.mkdtemp(prefix=f"frames_{g['name']}_"))
        r = Renderer(story, width, fps, tmp, g)
        n_sc = len(g["scenes"])
        for i, sid in enumerate(g["scenes"]):
            scene = story.scenes[sid]
            r.start_scene(scene, first=(i == 0))
            if g.get("step_numbers") and n_sc > 1:
                r.label = f"{i + 1}/{n_sc} · {scene.get('label', '')}"
            is_last = i == n_sc - 1
            for step in scene["steps"]:
                if step.get("handoff") and is_last:
                    continue  # hand-off steps only play when another scene follows in this GIF
                r.do(step)
        r.loop_fade(g.get("loop_fade", 0))
        base = out_dir / g["name"]
        gif, mp4 = encode(tmp, fps, base, out_cfg, out_cfg.get("also_mp4", True) and not args.no_mp4)
        msg = f"{g['name']}: {r.n} frames, {r.n / fps:.1f}s, {r.out_w}x{r.view_h + r.band_h}, GIF {gif.stat().st_size / 1e6:.1f} MB"
        if mp4:
            msg += f", MP4 {mp4.stat().st_size / 1e6:.1f} MB"
        if args.contact_sheet:
            contact_sheet(tmp, out_dir / f"{g['name']}_contact.png")
            msg += f", contact sheet saved"
        print(msg)
        if args.keep_frames:
            dst = out_dir / f"frames_{g['name']}"
            shutil.rmtree(dst, ignore_errors=True)
            shutil.move(str(tmp), dst)
        else:
            shutil.rmtree(tmp, ignore_errors=True)


if __name__ == "__main__":
    main()
