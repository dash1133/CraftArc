# Generates several takes of one line in the Dash voice, checks each with speech to text, and reports how the brand
# name was heard and how long the take is. Usage: takes.py <name> <para index> <n takes> [first sentence only]
import json, base64, sys, os, re, urllib.request, subprocess
D = os.path.dirname(os.path.abspath(__file__)); KEY = open(D + "/secret/el_key").read().strip()
name, i, n = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); first = len(sys.argv) > 4
paras = [p.strip() for p in open(D + "/vo/script.txt").read().strip().split("\n\n")]
t = paras[i]; nxt = " ".join(paras[i + 1:])[:600]
SAY = os.environ.get("SAY")  # a spelling that guides the pronunciation, such as "Craft Ark"
if SAY: t = t.replace("CraftArc", SAY)
if first:
    s = re.split(r"(?<=[.?!])\s+", t); t = s[0]; nxt = (" ".join(s[1:]) + " " + nxt)[:600]
os.makedirs(D + "/vo/takes", exist_ok=True)
for k in range(n):
    body = {"text": t, "model_id": "eleven_multilingual_v2", "seed": 1000 + k,
            "voice_settings": {"stability": 0.5, "similarity_boost": 0.8, "style": 0.15, "use_speaker_boost": True, "speed": 1.0},
            "previous_text": " ".join(paras[:i])[-600:] or None, "next_text": nxt or None}
    req = urllib.request.Request("https://api.elevenlabs.io/v1/text-to-speech/" + os.environ.get("VOICE", "kJKMPwrIKzwVkMKOfRtr") + "/with-timestamps?output_format=mp3_44100_128",
                                 data=json.dumps(body).encode(), headers={"xi-api-key": KEY, "Content-Type": "application/json"})
    d = json.load(urllib.request.urlopen(req, timeout=120))
    mp3 = f"{D}/vo/takes/{name}_{k}.mp3"; open(mp3, "wb").write(base64.b64decode(d["audio_base64"]))
    json.dump(d["alignment"], open(mp3.replace(".mp3", ".align.json"), "w"))
    dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", mp3], capture_output=True, text=True).stdout)
    r = subprocess.run(["curl", "-s", "--max-time", "120", "-H", "xi-api-key: " + KEY, "-F", "model_id=scribe_v1", "-F", f"file=@{mp3}",
                        "https://api.elevenlabs.io/v1/speech-to-text"], capture_output=True, text=True).stdout
    heard = [w for w in re.findall(r"[\w']+(?: arch| ark| arc| art)?", json.loads(r)["text"].lower()) if w.startswith("craft")]
    print(name, k, f"{dur:.2f}s", heard)
