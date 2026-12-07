"""The voices for a product film, made offline with Kokoro (no text leaves the machine): the CraftArc Agent's
(the script's "voice") and the person's ("youVoice", Dash, 7 Dec 2026: the person speaks too).

For each agent or person beat in src/components/kit/film/scripts/<id>.json it writes .film/voice/<id>/<beat>.wav (24 kHz mono,
silence trimmed, not committed) and the length of each line, in milliseconds, to
src/components/kit/film/scripts/<id>.voice.json (committed, so the timeline can be rebuilt without the model).
A line is only made again when its words change.

Model files (kokoro-v1.0.onnx, voices-v1.0.bin) come from
https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0. Point KOKORO_DIR at their folder.
Run from website/:  KOKORO_DIR=/path/to/models python3 scripts/film/make_voice.py assess-1 [assess-2 ...]
"""
import hashlib
import json
import os
import sys
from pathlib import Path

import numpy as np
import soundfile as sf

SITE = Path(__file__).resolve().parents[2]
SCRIPTS = SITE / "src" / "components" / "kit" / "film" / "scripts"
SR = 24000


def trim_silence(x, thresh=0.004, pad=0.05):
    idx = np.where(np.abs(x) > thresh)[0]
    if len(idx) == 0:
        return x
    a = max(idx[0] - int(pad * SR), 0)
    b = min(idx[-1] + int(pad * SR), len(x))
    return x[a:b]


def make(film_id):
    script = json.loads((SCRIPTS / f"{film_id}.json").read_text())
    voices = {"agent": script["voice"], "you": script.get("youVoice")}
    out_dir = SITE / ".film" / "voice" / film_id
    out_dir.mkdir(parents=True, exist_ok=True)
    kokoro = None
    timing = {}
    for beat in script["beats"]:
        # a beat may carry its own voice, such as the same question in another language
        voice = beat.get("voice") or voices.get(beat["kind"])
        if voice is None:
            continue
        words = beat.get("say", beat["text"]).replace("\u2019", "'")
        key = hashlib.sha1(json.dumps([words, voice], sort_keys=True).encode()).hexdigest()[:12]
        wav = out_dir / f"{beat['id']}.wav"
        stamp = out_dir / f"{beat['id']}.key"
        if not (wav.exists() and stamp.exists() and stamp.read_text() == key):
            if kokoro is None:
                from kokoro_onnx import Kokoro
                kdir = Path(os.environ.get("KOKORO_DIR", "."))
                kokoro = Kokoro(str(kdir / "kokoro-v1.0.onnx"), str(kdir / "voices-v1.0.bin"))
            audio, sr = kokoro.create(words, voice=voice["voice"], speed=voice["speed"], lang=voice["lang"])
            assert sr == SR, sr
            sf.write(wav, trim_silence(audio.astype(np.float32)), SR)
            stamp.write_text(key)
            print(f"  voiced {beat['id']}")
        info = sf.info(wav)
        timing[beat["id"]] = round(info.frames / info.samplerate * 1000)
    (SCRIPTS / f"{film_id}.voice.json").write_text(json.dumps(timing, indent=2) + "\n")
    total = sum(timing.values()) / 1000
    print(f"{film_id}: {len(timing)} voice lines, {total:.1f}s of voice")


if __name__ == "__main__":
    for film_id in sys.argv[1:] or ["assess-1"]:
        make(film_id)
