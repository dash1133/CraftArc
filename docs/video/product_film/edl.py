# The product film's edit: shots, camera moves, narration and the prototype's own voice lines, captions.
# Writes edl.json for compose.py. Times in seconds. Plate cameras are in app CSS pixels (1536 x 864), site-film
# cameras in film pixels (1920 x 1080); a camera rect is (x, y, w) with the height at 16:9.
import json, re, os
D = os.path.dirname(os.path.abspath(__file__))
REC = json.load(open(f"{D}/rec/durations.json")); TXT = json.load(open(f"{D}/rec/texts.json"))
VO = {i: json.load(open(f"{D}/vo/p{i}.align.json")) for i in range(7)}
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
    # a take may spell the name so the voice says it right ("Craft Ark"), the captions always say CraftArc
    return [(a, b, t.replace("Craft Ark", "CraftArc")) for a, b, t in out]

def sents(i):
    """Start times of the sentences of narration part i, and its length."""
    a = VO[i]; s = "".join(a["characters"]); st = a["character_start_times_seconds"]; out, b = [], 0
    for m in re.finditer(r"[.?!](\s|$)", s):
        seg = s[b:m.start() + 1]; out.append(st[b + len(seg) - len(seg.lstrip())]); b = m.end()
    return out, a["character_end_times_seconds"][-1]

def word(i, w):
    """Start time of the first word w in narration part i."""
    a = VO[i]; s = "".join(a["characters"]); m = re.search(r"\b" + re.escape(w) + r"\b", s)
    return a["character_start_times_seconds"][m.start()]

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

# Every time below follows from the narration's own timing, so a new voice or take re-times the edit.
S, L = {}, {}
for i in range(7): S[i], L[i] = sents(i)

# A. Hook card
B = 0.6 + L[0] + 0.2
cards.append({"id": "hook", "dur": B + 0.3, "cues": {"hook1": 0.6, "hook2": 0.6 + S[0][1]}, "out": "cards/hook"})
shot("cards/hook", 0.0, 0, B + 0.3, kind="card", xf=0)
narr(0, 0.6)

# B. What CraftArc is: the home screen
C1 = B + 0.5 + L[1] + 0.5
d = C1 - B + 0.35
shot("plates/home", B, 1.0, d, cam=[[0, WHOLE], [1.0, WHOLE], [d - 0.5, (20, 80, 1300)]], xf=0.4)
narr(1, B + 0.5)

# C. The gap: Plan, the agent's briefing, then the questions, then Morgan asks by voice (0.6s after the narration)
P0 = 38.7
F0 = C1 + 0.3 + L[2] + 0.6 - (44.88 - P0)
shot("plates/plan", C1, 0.5, F0 - C1 + 0.3, cam=[[0, (150, 60, 1250)], [F0 - C1, (360, 140, 820)]], xf=0.35)
narr(2, C1 + 0.3)
shot("plates/plan", F0, P0, 60.3 - P0, xf=0.3, cam=[
    [0, (338, 268, 860)], [4.4, (338, 268, 860)], [5.5, WHOLE], [6.0, WHOLE], [7.0, (0, 140, 1067)],
    [12.1, (0, 140, 1067)], [13.6, (440, 200, 1080)], [21.6, (455, 210, 1050)]])
voice("uc698d820", 44.88, F0, P0, "Morgan Hale")
voice("aa2c90704", 51.62, F0, P0, "CraftArc Agent")
lowers.append({"id": "low_morgan", "text": "<b>Morgan Hale</b>, a Partner, <span class=s>speaks with the CraftArc Agent</span>", "film": F0 + 5.6, "dur": 3.0})

# D. Reviews: the site's Assess films, each on the words it shows, then the firm-size card
T3 = F0 + 22.2
c = [T3 - 0.4, T3 + S[3][2] - 0.4, T3 + word(3, "colleagues") - 0.3, T3 + word(3, "drafts") - 0.2, T3 + S[3][4] - 0.3, T3 + S[3][5] - 0.2]
shot("assess-7", c[0], 0.6, c[1] - c[0] + 0.3, kind="film", xf=0.4)
shot("assess-1", c[1], 46.0, c[2] - c[1] + 0.3, kind="film", xf=0.3, cam=[[0, (240, 90, 1440)], [c[2] - c[1] + 0.3, (270, 100, 1400)]])
shot("assess-3", c[2], 9.5, c[3] - c[2] + 0.3, kind="film", xf=0.3)
shot("assess-4", c[3], 27.5, c[4] - c[3] + 0.3, kind="film", xf=0.3)
shot("assess-3", c[4], 19.6, c[5] - c[4] + 0.4, kind="film", xf=0.3)
pd = T3 + L[3] + 0.8 - c[5]
cards.append({"id": "proof", "dur": pd, "cues": {"p0": 0.2, "p1": T3 + word(3, "five") - c[5]}, "out": "cards/proof"})
shot("cards/proof", c[5], 0, pd, kind="card", xf=0.4)
narr(3, T3)

# E. Development: Grow, Jordan asks by voice and the agent books Helen, then what the assistant keeps doing
E0 = c[5] + pd - 0.4
narr(4, E0 + 0.5, 0.0, S[4][1] - 0.1)
G0 = 29.95
H0 = E0 + max(3.6, 0.5 + S[4][1] + 0.4 - (30.80 - G0))
shot("plates/grow", E0, 0.6, H0 - E0 + 0.3, cam=[[0, (150, 60, 1250)], [H0 - E0 + 0.3, (360, 140, 860)]], xf=0.4)
shot("plates/grow", H0, G0, 47.45 - G0, xf=0.3, cam=[
    [0, WHOLE], [0.5, WHOLE], [1.6, (0, 140, 1067)], [6.0, (0, 140, 1067)], [7.4, (440, 200, 1080)],
    [14.0, (440, 200, 1080)], [15.2, (0, 90, 1320)]])
voice("uf7f66764", 30.80, H0, G0, "Jordan Ellis")
voice("ad3dac6d5", 35.76, H0, G0, "CraftArc Agent")
voice("aa4faa37d", 44.11, H0, G0, "CraftArc Agent")
lowers.append({"id": "low_jordan", "text": "<b>Jordan Ellis</b>, a Principal, <span class=s>speaks with the CraftArc Agent</span>", "film": H0 + 0.5, "dur": 3.0})
G1, H1 = 48.9, H0 + 17.3
c2 = S[4][2] - S[4][1]
D2 = 9.0 + c2 + 0.5
shot("plates/grow", H1, G1, D2, xf=0.3, cam=[
    [0, (0, 200, 1067)], [4.1, (0, 200, 1067)], [5.3, (440, 176, 1096)], [10.5, (440, 176, 1096)], [max(D2, 12.5), (60, 34, 1476)]])
voice("u6464ad16", 50.29, H1, G1, "Jordan Ellis")
voice("ab9223e38", 53.69, H1, G1, "CraftArc Agent")
narr(4, H1 + 9.0, S[4][1] - 0.1, S[4][2] - 0.1)
R = H1 + D2 - 0.2
narr(4, R, S[4][2] - 0.1, L[4] + 0.05)
g = [R - 0.3] + [R + S[4][k] - S[4][2] - 0.3 for k in (3, 4, 5)] + [R + L[4] - S[4][2] + 0.7]
shot("grow-2", g[0], 44.5, g[1] - g[0] + 0.3, kind="film", xf=0.3)
shot("grow-3", g[1], 13.6, g[2] - g[1] + 0.3, kind="film", xf=0.3)
shot("grow-3", g[2], 43.0, g[3] - g[2] + 0.3, kind="film", xf=0.3)
shot("assess-7", g[3], 21.5, g[4] - g[3] + 0.4, kind="film", xf=0.3)

# F. AI and change: Define, the new standard carried into every conversation, then the learning loop
F = R + L[4] - S[4][2] + 1.1
G = F + L[5] + 0.3
f = [F - 0.7, F + word(5, "nuance") - 0.9, F + S[5][1] - 0.2]
shot("define-6", f[0], 0.6, f[1] - f[0] + 0.3, kind="film", xf=0.4)
shot("define-6", f[1], 33.6, f[2] - f[1] + 0.3, kind="film", xf=0.3)
# define-5 shows how many conversations it read in one sample cycle; the frame stays below that row.
shot("define-5", f[2], 19.5, G - f[2] + 0.4, kind="film", xf=0.3, cam=[[0, (560, 315, 1360)], [G - f[2] + 0.4, (590, 330, 1330)]])
narr(5, F)

# G. Close
ed = 0.6 + L[6] + 2.6
cards.append({"id": "end", "dur": ed, "cues": {"e1": 0.6, "e2": 0.6 + S[6][1], "e3": 0.6 + S[6][2], "e4": 0.6 + S[6][3]}, "out": "cards/end"})
shot("cards/end", G, 0, ed, kind="card", xf=0.4)
narr(6, G + 0.6)

total = max(s["film"] + s["dur"] for s in shots)
caps.sort(key=lambda c: c["start"])
json.dump({"total": total, "shots": shots, "audio": audio, "caps": caps, "lowers": lowers, "cards": cards}, open(f"{D}/edl.json", "w"), indent=1)
print(f"total {total:.1f}s, {len(shots)} shots, {len(audio)} audio clips, {len(caps)} captions")
# overlaps between voices?
spans = sorted((a["at"], a["at"] + a["dur"], a["file"]) for a in audio)
for x, y in zip(spans, spans[1:]):
    if y[0] < x[1] - 0.05: print("OVERLAP", x, y)
    elif y[0] - x[1] > 2.5: print("gap %.1fs before %s at %.1f" % (y[0] - x[1], y[2], y[0]))
