# Narration with ElevenLabs (Dash's request, 30 Dec 2026): one request per paragraph, stitched with previous and next text,
# with character timestamps for captions and cues. The key is read from a private file and never printed.
import json, base64, sys, os, urllib.request, subprocess
D = os.path.dirname(os.path.abspath(__file__))
KEY = open(os.path.join(D, "secret/el_key")).read().strip()
VOICE = sys.argv[1] if len(sys.argv) > 1 else "ng1feAdwUzicMm7ZWpgV"
only = [int(x) for x in sys.argv[2].split(",")] if len(sys.argv) > 2 else None
paras = [p.strip() for p in open(os.path.join(D, "vo/script.txt")).read().strip().split("\n\n")]
for i, t in enumerate(paras):
    if only and i not in only: continue
    t = t.replace("CraftArc", "Craft Arc")
    body = {"text": t, "model_id": "eleven_multilingual_v2",
            "voice_settings": {"stability": 0.5, "similarity_boost": 0.8, "style": 0.15, "use_speaker_boost": True, "speed": 1.0},
            "previous_text": " ".join(paras[:i]).replace("CraftArc", "Craft Arc")[-600:] or None, "next_text": " ".join(paras[i+1:]).replace("CraftArc", "Craft Arc")[:600] or None}
    req = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE}/with-timestamps?output_format=mp3_44100_128",
        data=json.dumps(body).encode(), headers={"xi-api-key": KEY, "Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=120) as r:
        d = json.load(r)
    mp3 = os.path.join(D, f"vo/p{i}.mp3")
    open(mp3, "wb").write(base64.b64decode(d["audio_base64"]))
    json.dump(d.get("alignment"), open(os.path.join(D, f"vo/p{i}.align.json"), "w"))
    dur = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", mp3], capture_output=True, text=True).stdout.strip()
    print(i, f"{float(dur):.2f}s", len(t.split()), "words")
