# CraftArc product film

This folder rebuilds the product film from Dash's script (`../CraftArc_Product_Film_90s_Script.md`, draft 7). The film runs 2:32 at 1920 x 1080 and 30 fps. Since 30 Dec 2026 (website issue 040) it plays in the website's hero as `website/public/films/product-film.mp4`. Dash asked for it on 30 Dec 2026: "generate the voice using eleven lab api ... the visuals are from the attached html or general imagery or what you have used on website. show features of the product where appropriarte. It is a voice first application - it should come through."

## What is in the film

- **Narration.** Dash's script, word for word, read by Ken Franson, a stock voice on Dash's ElevenLabs account, with `eleven_multilingual_v2` (Dash, 30 Dec 2026: "use another person voice"). The files are in `vo/`. Part 5 is a take generated from "Craft Ark", so the voice says the name right, and its captions still say CraftArc. The first cut used Dash's own voice clone (`ng1feAdwUzicMm7ZWpgV`, commit 322525f).
- **The product speaking.** Two flows from Dash's prototype (`CraftArc.html`), captured frame by frame with their own recorded voices: Morgan Hale asks where the gaps are (Plan), and Jordan Ellis asks for a mentor and the agent books Helen Park (Grow). The recordings are in `rec/`.
- **Site films.** Short cuts from the How it works films in `website/public/films` (Assess, Grow and Define steps).
- **Cards.** The opening question, the "$5B+ in assets under management" figure from the Proof section and the close with "Request Discovery Call" (`cards/cards.html`).
- **Captions.** `craftarc_film.vtt`. They are not burned into the picture.
- **Sample data.** The standalone film carries "Illustrative Sample Data" on every product shot (`--badge`). The website version leaves it out, because the hero slot already shows the badge.

## Rebuild it

The ElevenLabs key is never in this folder. Put it in `secret/el_key` (mode 600) before running `gen_vo.py`, `takes.py` or `stt_check.py`. `gen_vo.py [voice id] [parts]` writes the narration. Everything else runs offline. Run each step from this folder.

1. Split the prototype into its modules: `node extract_mods.cjs <path to CraftArc.html> proto`.
2. Pull out the recorded voices and build the silent stand-in for audio: `node extract_voices.cjs proto/plan.html proto/grow.html`.
3. Capture the plates (about 3 GB of frames at 3840 x 2160):
   - `node capture2.cjs "file://$PWD/proto/plan.html" '{"wins":[[0,13],[36,62]],"acts":[{"at":44.0,"click":"Are our Principals"}]}' plates/plan`
   - `node capture2.cjs "file://$PWD/proto/grow.html" '{"wins":[[0,14],[29.5,66]],"acts":[{"at":30.2,"click":"Find me a mentor"},{"at":49.3,"click":"Yes, ask Helen"}]}' plates/grow`
   - `node capture2.cjs "file://<path to CraftArc.html>" '{"wins":[[0,14]],"acts":[]}' plates/home`
4. Write the edit: `python3 edl.py` (writes `edl.json`). Every time in the edit follows from the narration's own sentence and word timings, so a new voice or take re-times the film.
5. Render the cards and overlays. Build the jobs from `edl.json` (its `cards`, plus `{"id":"badge","still":1,"out":"cards/badge"}` and one `{"id":"lower","still":1,"extra":<text>,"out":"cards/<id>"}` per entry in `lowers`), then run `node render_cards.cjs '<jobs JSON>'`.
6. Check it on a contact sheet: `python3 compose.py sheet.jpg --sheet 40`.
7. Render it: `python3 compose.py out/film.mp4 --badge` for the standalone film, or `python3 compose.py out/product-film.mp4 --site` for the website (no badge, CRF 23, AAC 96 kbps mono, like the other films). For the website, copy the film, its captions (`.vtt`) and a poster (a frame of the opening card, `ffmpeg -ss 5 -i out/product-film.mp4 -frames:v 1 -q:v 3 product-film.jpg`) into `website/public/films/`, then rebuild the site. This also writes the mixed audio (about −16 LUFS, peaks under −1.5 dB) and the captions.

`stt_check.py` transcribes the narration and compares it with the script, word by word. `VOICE=<id> SAY="Craft Ark" python3 takes.py <name> <part> <n>` makes extra takes of one part (add `first` for its first sentence only) and reports how each one says the brand name.
