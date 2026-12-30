# Transcribes each narration part with ElevenLabs speech to text and compares it word by word with the script.
import json, os, subprocess, re, difflib
D = os.path.dirname(os.path.abspath(__file__)); K = open(D + "/secret/el_key").read().strip()
paras = [p.strip() for p in open(D + "/vo/script.txt").read().strip().split("\n\n")]
norm = lambda s: re.sub(r"[^a-z0-9' ]", " ", s.lower().replace("’", "'")).split()
for i, ref in enumerate(paras):
    r = subprocess.run(["curl", "-s", "--max-time", "120", "-H", "xi-api-key: " + K, "-F", "model_id=scribe_v1", "-F", f"file=@{D}/vo/p{i}.mp3",
                        "https://api.elevenlabs.io/v1/speech-to-text"], capture_output=True, text=True).stdout
    try: hyp = json.loads(r)["text"]
    except Exception: print(i, "STT failed:", r[:200]); continue
    a, b = norm(ref), norm(hyp)
    diffs = [(op, " ".join(a[i1:i2]), " ".join(b[j1:j2])) for op, i1, i2, j1, j2 in difflib.SequenceMatcher(None, a, b).get_opcodes() if op != "equal"]
    print(f"p{i}: {len(a)} words, {len(diffs)} differences", diffs[:8])
