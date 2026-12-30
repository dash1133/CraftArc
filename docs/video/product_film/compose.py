# Renders the product film from edl.json: frames (plates, site films, cards) with camera moves, crossfades and
# overlays, piped to ffmpeg; then the audio mix and the captions.
# Usage: compose.py out.mp4 [--badge] [--sheet N] [--from S --to E]
import json, os, sys, bisect, subprocess, math
from multiprocessing import Pool
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__))
E = json.load(open(f"{D}/edl.json"))
FPS, W, H = 30, 1920, 1080
FILMS = os.path.normpath(os.path.join(D, "../../../website/public/films"))
args = sys.argv[1:]; OUT = args[0]; BADGE = "--badge" in args; SITE = "--site" in args  # site: the website's film encode (CRF 23, AAC 96 kbps mono)
SHEET = int(args[args.index("--sheet") + 1]) if "--sheet" in args else 0

def smooth(k): return k * k * (3 - 2 * k)
def cam_at(cam, t):
    if t <= cam[0][0]: return cam[0][1]
    for (t0, r0), (t1, r1) in zip(cam, cam[1:]):
        if t0 <= t <= t1:
            k = smooth((t - t0) / (t1 - t0)) if t1 > t0 else 1
            return tuple(a + (b - a) * k for a, b in zip(r0, r1))
    return cam[-1][1]

# ---- sources
_plates = {}
def plate(d):
    if d not in _plates:
        L = json.load(open(f"{D}/{d}/log.json")); fr = [f for f in L["frames"] if "f" in f]
        _plates[d] = ([f["vt"] / 1000 for f in fr], [f"{D}/{d}/{f['f']}" for f in fr], L["dpr"])
    return _plates[d]

def seg_dir(s): return f"{D}/sf/{s['src']}_{s['src0']:.2f}_{s['dur']:.2f}"
def extract_films():
    for s in E["shots"]:
        if s["kind"] != "film": continue
        d = seg_dir(s)
        if os.path.exists(d + "/done"): continue
        os.makedirs(d, exist_ok=True)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{s['src0']:.3f}", "-i", f"{FILMS}/{s['src']}.mp4", "-t", f"{s['dur'] + 0.2:.3f}",
                        "-vf", "fps=30", "-q:v", "2", f"{d}/%05d.jpg"], check=True)
        open(d + "/done", "w").close()

_cache = {}
def load(p, draft=None):
    key = (p, draft)
    if key in _cache: return _cache[key]
    im = Image.open(p)
    if draft: im.draft("RGB", draft)
    im = im.convert("RGB")
    if len(_cache) > 6: _cache.clear()
    _cache[key] = im; return im

def clamp(x, y, w, W0, H0):
    w = min(w, W0, H0 * 16 / 9); h = w * 9 / 16
    return min(max(0, x), W0 - w), min(max(0, y), H0 - h), w

def render_shot(s, t):
    """Frame of shot s at film time t (inside the shot)."""
    lt = t - s["film"]; st = s["src0"] + lt
    if s["kind"] == "card":
        n = len([f for f in os.listdir(f"{D}/{s['src']}") if f.endswith(".jpg")])
        return load(f"{D}/{s['src']}/{min(n - 1, int(round(lt * FPS))):05d}.jpg").copy()
    if s["kind"] == "film":
        d = seg_dir(s); n = len([f for f in os.listdir(d) if f.endswith(".jpg")])
        im = load(f"{d}/{min(n, int(lt * FPS) + 1):05d}.jpg")
        cam = s["cam"]
        if len(cam) == 1 and list(cam[0][1]) == [0, 0, 1536]:
            k = lt / max(s["dur"], 0.1); w = 1920 - 70 * k; x = (1920 - w) / 2; y = (1080 - w * 9 / 16) / 2  # a slow push
        else:
            x, y, w = cam_at(cam, lt)
        x, y, w = clamp(x, y, w, 1920, 1080)
        return im.resize((W, H), Image.BICUBIC, box=(x, y, x + w, y + w * 9 / 16))
    times, files, dpr = plate(s["src"])
    i = max(0, bisect.bisect_right(times, st + 1e-4) - 1)
    x, y, w = clamp(*cam_at(s["cam"], lt), 1536, 864); sc = dpr
    draft = (1920, 1080) if w * sc >= 3800 else None
    im = load(files[i], draft)
    f = im.width / 1536
    return im.resize((W, H), Image.BICUBIC, box=(x * f, y * f, (x + w) * f, (y + w * 9 / 16) * f))

OVER = {}
def overlay(name):
    if name not in OVER: OVER[name] = Image.open(f"{D}/cards/{name}/still.png").convert("RGBA")
    return OVER[name]

def frame(n):
    t = n / FPS
    act = [s for s in E["shots"] if s["film"] <= t < s["film"] + s["dur"]]
    act.sort(key=lambda s: s["film"])
    im = None
    for s in act:
        fr = render_shot(s, t)
        if im is None: im = fr; continue
        k = min(1.0, (t - s["film"]) / max(s["xf"], 1e-3))
        im = Image.blend(im, fr, smooth(k))
    if im is None: im = Image.new("RGB", (W, H), "white")
    product = any(s["kind"] != "card" for s in act) and not any(s["kind"] == "card" and t - s["film"] >= s["xf"] for s in act)
    im = im.convert("RGBA")
    if BADGE and product: im.alpha_composite(overlay("badge"))
    for lo in E["lowers"]:
        lt = t - lo["film"]
        if 0 <= lt <= lo["dur"]:
            a = min(1, lt / 0.35, (lo["dur"] - lt) / 0.35)
            ov = overlay(lo["id"]).copy(); ov.putalpha(ov.getchannel("A").point(lambda v: int(v * a)))
            im.alpha_composite(ov)
    return im.convert("RGB")

def frame_bytes(n): return frame(n).tobytes()

def vtt():
    def ts(x): h, r = divmod(x, 3600); m, s = divmod(r, 60); return f"{int(h):02d}:{int(m):02d}:{s:06.3f}"
    out = ["WEBVTT", ""]
    for c in E["caps"]: out += [f"{ts(c['start'])} --> {ts(c['end'])}", c["text"], ""]
    open(OUT.replace(".mp4", ".vtt"), "w").write("\n".join(out))

def lufs(p):
    r = subprocess.run(["ffmpeg", "-nostats", "-hide_banner", "-i", p, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
    return float([l for l in r.splitlines() if l.strip().startswith("I:")][-1].split()[1])

def mix(wav):
    ins, flt = [], []
    for k, a in enumerate(E["audio"]):
        g = -18.0 - lufs(f"{D}/{a['file']}")
        ins += ["-i", f"{D}/{a['file']}"]
        flt.append(f"[{k}:a]aresample=48000,aformat=channel_layouts=mono,atrim=start={a['from']:.3f}:duration={a['dur']:.3f},asetpts=PTS-STARTPTS,"
                   f"afade=t=in:d=0.02,afade=t=out:st={max(0, a['dur'] - 0.06):.3f}:d=0.06,volume={g:.2f}dB,adelay={int(a['at'] * 1000)}[a{k}]")
    n = len(E["audio"])
    flt.append("".join(f"[a{k}]" for k in range(n)) + f"amix=inputs={n}:normalize=0:dropout_transition=0,apad=whole_dur={E['total']:.3f},atrim=duration={E['total']:.3f}[m]")
    subprocess.run(["ffmpeg", "-v", "error", "-y", *ins, "-filter_complex", ";".join(flt), "-map", "[m]", "-ar", "48000", f"{wav}.raw.wav"], check=True)
    g = -16.0 - lufs(f"{wav}.raw.wav")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{wav}.raw.wav", "-af", f"volume={g:.2f}dB,alimiter=limit=0.79:level=false", wav], check=True)
    print("audio", f"{lufs(wav):.1f} LUFS")

if __name__ == "__main__":
    extract_films()
    N = int(E["total"] * FPS)
    if SHEET:
        ts = [i * E["total"] / SHEET for i in range(SHEET)] if "--at" not in args else [float(x) for x in args[args.index("--at") + 1].split(",")]
        with Pool(4) as p: ims = p.map(frame, [int(t * FPS) for t in ts])
        c = 4; S = Image.new("RGB", (480 * c, 270 * math.ceil(len(ims) / c)), "white")
        from PIL import ImageDraw
        for i, (im, t) in enumerate(zip(ims, ts)):
            im = im.resize((480, 270)); d = ImageDraw.Draw(im); d.rectangle([0, 0, 64, 18], fill="black"); d.text((4, 3), f"{t:.1f}s", fill="white")
            S.paste(im, ((i % c) * 480, (i // c) * 270))
        S.save(OUT, quality=85); sys.exit()
    wav = OUT.replace(".mp4", ".wav"); mix(wav); vtt()
    enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-i", wav,
                            "-c:v", "libx264", "-preset", "medium", "-crf", "23" if SITE else "20", "-pix_fmt", "yuv420p", "-movflags", "+faststart",
                            "-c:a", "aac", "-ac", "1", "-b:a", "96k" if SITE else "160k", "-shortest", OUT], stdin=subprocess.PIPE)
    with Pool(4) as p:
        for k, b in enumerate(p.imap(frame_bytes, range(N), chunksize=8)):
            enc.stdin.write(b)
            if k % 600 == 0: print(f"{k / FPS:.0f}s", flush=True)
    enc.stdin.close(); enc.wait()
    print("done", OUT)
