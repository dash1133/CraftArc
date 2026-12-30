# The product film's edit: shots, camera moves, narration and the prototype's own voice lines, captions.
# Writes edl.json for compose.py. Times in seconds. Plate cameras are in app CSS pixels (1536 x 864), site-film
# cameras in film pixels (1920 x 1080); a camera rect is (x, y, w) with the height at 16:9.
import json, re, os
D = os.path.dirname(os.path.abspath(__file__))
REC = json.load(open(f"{D}/rec/durations.json")); TXT = json.load(open(f"{D}/rec/texts.json"))
VO = {i: json.load(open(f"{D}/vo/p{i}.align.json")) for i in [*range(7), "4a"]}  # 4a: a separate take of part 4's first sentence
WHOLE = (0, 0, 1536)
shots, audio, caps, lowers, cards = [], [], [], [], []

def sentences(i, lo=0, hi=1e9):
    a = VO[i]; s = "".join(a["characters"]); st = a["character_start_times_seconds"]; en = a["character_end_times_seconds"]
    out, b = [], 0
    for m in re.finditer(r"[.?!](\s|$)", s):
        e = m.start(); seg = s[b:e + 1]; i0 = b + len(seg) - len(seg.lstrip())
        if lo <= st[i0] < hi:
            # a long sentence becomes two captions, split at the comma nearest its middle
            txt = seg.strip(); cut = None
            if len(txt) > 84:
                commas = [k for k, c in enumerate(s[i0:e]) if c == ","]
                if commas: cut = min(commas, key=lambda k: abs(k - len(txt) / 2))
            if cut is None: out.append((st[i0], en[e], txt))
            else:
                j = i0 + cut
                out.append((st[i0], en[j], s[i0:j + 1].strip()))
                k = j + 1
                while s[k] == " ": k += 1
                out.append((st[k], en[e], s[k:e + 1].strip()))
        b = m.end()
    return out

def narr(i, at, lo=0.0, hi=None):
    """Narration part i (or the clip lo..hi of it) starting at film time `at`."""
    dur = VO[i]["character_end_times_seconds"][-1] + 0.05 if hi is None else hi - lo
    audio.append({"file": f"vo/p{i}.mp3", "at": at, "from": lo, "dur": dur, "kind": "narration"})
    for t0, t1, txt in sentences(i, lo, lo + dur):
        caps.append({"start": at + t0 - lo, "end": at + t1 - lo, "text": txt})
    return at + dur

def voice(key, src_t, shot_film, shot_src, who):
    at = shot_film + (src_t - shot_src)
    audio.append({"file": f"rec/{key}.mp3", "at": at, "from": 0, "dur": REC[key], "kind": "product"})
    # one caption per sentence, timed by its share of the line's characters (the recording has a short lead-in)
    parts = [x for x in re.split(r"(?<=[.?!])\s+", TXT[key]) if x]
    groups, cur = [], ""
    for x in parts:
        if cur and len(cur) + len(x) > 70: groups.append(cur); cur = x
        else: cur = (cur + " " + x).strip()
    groups.append(cur)
    n = sum(len(g) for g in groups); t = at + 0.15; span = REC[key] - 0.3
    for g in groups:
        d = span * len(g) / n
        caps.append({"start": t, "end": t + d, "text": f"{who}: {g}"}); t += d

def shot(src, film, src0, dur, cam=None, kind="plate", xf=0.35, **kw):
    shots.append({"src": src, "kind": kind, "film": film, "src0": src0, "dur": dur, "cam": cam or [[0, WHOLE]], "xf": xf, **kw})
    return film + dur

# A. Hook card
cards.append({"id": "hook", "dur": 7.9, "cues": {"hook1": 0.6, "hook2": 0.6 + 4.33}, "out": "cards/hook"})
shot("cards/hook", 0.0, 0, 7.9, kind="card", xf=0)
narr(0, 0.6)

# B. What CraftArc is: the home screen
shot("plates/home", 7.6, 1.0, 12.5, cam=[[0, WHOLE], [1.0, WHOLE], [12.0, (20, 80, 1300)]], xf=0.4)
narr(1, 8.1)

# C. The gap: Plan, the agent's briefing, then the questions, then Morgan asks by voice
shot("plates/plan", 19.8, 0.5, 5.8, cam=[[0, (150, 60, 1250)], [5.6, (360, 140, 820)]], xf=0.35)
narr(2, 20.1)
P0, F0 = 38.7, 25.4
shot("plates/plan", F0, P0, 60.3 - P0, xf=0.3, cam=[
    [0, (338, 268, 860)], [4.4, (338, 268, 860)], [5.5, WHOLE], [6.0, WHOLE], [7.0, (0, 140, 1067)],
    [12.1, (0, 140, 1067)], [13.6, (440, 200, 1080)], [21.6, (455, 210, 1050)]])
voice("uc698d820", 44.88, F0, P0, "Morgan Hale")
voice("aa2c90704", 51.62, F0, P0, "CraftArc Agent")
lowers.append({"id": "low_morgan", "text": "<b>Morgan Hale</b>, a Partner, <span class=s>speaks with the CraftArc Agent</span>", "film": F0 + 5.6, "dur": 3.0})

# D. Reviews: the site's Assess films, then the firm-size card
T3 = 47.6
shot("assess-7", 47.2, 0.6, 8.3, kind="film", xf=0.4)
shot("assess-1", 55.3, 46.0, 5.3, kind="film", xf=0.3, cam=[[0, (240, 90, 1440)], [5.3, (270, 100, 1400)]])
shot("assess-3", 60.4, 9.5, 3.0, kind="film", xf=0.3)
shot("assess-4", 63.2, 27.5, 3.0, kind="film", xf=0.3)
shot("assess-3", 66.0, 19.6, 5.7, kind="film", xf=0.3)
proof_at = 71.5
cards.append({"id": "proof", "dur": 10.1, "cues": {"p0": T3 + 24.1 - proof_at, "p1": T3 + 26.83 - proof_at}, "out": "cards/proof"})
shot("cards/proof", proof_at, 0, 10.1, kind="card", xf=0.4)
narr(3, T3)

# E. Development: Grow, Jordan asks by voice and the agent books Helen
shot("plates/grow", 81.3, 0.6, 4.6, cam=[[0, (150, 60, 1250)], [4.6, (360, 140, 860)]], xf=0.4)
narr("4a", 81.8)
G0, H0 = 29.95, 85.7
shot("plates/grow", H0, G0, 47.45 - G0, xf=0.3, cam=[
    [0, WHOLE], [0.5, WHOLE], [1.6, (0, 140, 1067)], [6.0, (0, 140, 1067)], [7.4, (440, 200, 1080)],
    [14.0, (440, 200, 1080)], [15.2, (0, 90, 1320)]])
voice("uf7f66764", 30.80, H0, G0, "Jordan Ellis")
voice("ad3dac6d5", 35.76, H0, G0, "CraftArc Agent")
voice("aa4faa37d", 44.11, H0, G0, "CraftArc Agent")
lowers.append({"id": "low_jordan", "text": "<b>Jordan Ellis</b>, a Principal, <span class=s>speaks with the CraftArc Agent</span>", "film": H0 + 0.5, "dur": 3.0})
G1, H1 = 48.9, 103.0
shot("plates/grow", H1, G1, 65.9 - G1, xf=0.3, cam=[
    [0, (0, 200, 1067)], [4.1, (0, 200, 1067)], [5.3, (440, 176, 1096)], [10.5, (440, 176, 1096)], [17.0, (60, 34, 1476)]])
voice("u6464ad16", 50.29, H1, G1, "Jordan Ellis")
voice("ab9223e38", 53.69, H1, G1, "CraftArc Agent")
narr(4, 112.0, 3.80, 11.68)
narr(4, 120.1, 11.68, 28.80)
shot("grow-2", 119.8, 44.5, 5.2, kind="film", xf=0.3)
shot("grow-3", 124.8, 13.6, 4.2, kind="film", xf=0.3)
shot("grow-3", 128.8, 43.0, 4.3, kind="film", xf=0.3)
shot("assess-7", 132.9, 21.5, 4.9, kind="film", xf=0.3)

# F. AI and change: Define, the new standard carried into every conversation, then the learning loop
shot("define-6", 137.6, 0.6, 6.4, kind="film", xf=0.4)
shot("define-6", 143.8, 33.6, 4.6, kind="film", xf=0.3)
# define-5 shows how many conversations it read in one sample cycle; the frame stays below that row.
shot("define-5", 148.2, 19.5, 8.6, kind="film", xf=0.3, cam=[[0, (560, 315, 1360)], [8.6, (590, 330, 1330)]])
narr(5, 138.3)

# G. Close
cards.append({"id": "end", "dur": 15.4, "cues": {"e1": 0.6, "e2": 0.6 + 5.72, "e3": 0.6 + 7.81, "e4": 0.6 + 10.38}, "out": "cards/end"})
shot("cards/end", 156.6, 0, 15.4, kind="card", xf=0.4)
narr(6, 157.2)

total = max(s["film"] + s["dur"] for s in shots)
caps.sort(key=lambda c: c["start"])
json.dump({"total": total, "shots": shots, "audio": audio, "caps": caps, "lowers": lowers, "cards": cards}, open(f"{D}/edl.json", "w"), indent=1)
print(f"total {total:.1f}s, {len(shots)} shots, {len(audio)} audio clips, {len(caps)} captions")
# overlaps between voices?
spans = sorted((a["at"], a["at"] + a["dur"], a["file"]) for a in audio)
for x, y in zip(spans, spans[1:]):
    if y[0] < x[1] - 0.05: print("OVERLAP", x, y)
    elif y[0] - x[1] > 2.5: print("gap %.1fs before %s at %.1f" % (y[0] - x[1], y[2], y[0]))
