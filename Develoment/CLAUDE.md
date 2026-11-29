# ARC Development Plan: GIF kit

This folder turns real ARC prototype screens into short animated GIFs (and MP4s) that show how the
Development Plan works. Everything on screen is a real Figma prototype frame. Motion is layered on
top: cursor, click ripple, camera zoom/pan, crossfades, side-panel slide in/out and a caption band.

## Layout

```
storyboard.json          single source of truth: screens, hotspots, scenes, captions, GIF list
screens/                 cropped prototype frames, all 2746x1546
  01_overview.png          Development Plan landing (all competency domains)
  02_domain_activities.png Deal Sourcing & Origination opened, Activity tab
  03_activity_overview.png Activity overview side panel open
  04_goal_details.png      Goals tab with Goal Details side panel open
scripts/render.py        storyboard -> output/*.gif + *.mp4
scripts/preview_hotspots.py  draws hotspots on screens -> previews/ (check coordinates by eye)
scripts/crop_frame.py    crops the frame out of a new full-window Figma screenshot
assets/fonts/            Inter (OFL) for the caption band
output/                  rendered GIFs/MP4s (sample renders included)
```

## Setup

```
pip install pillow numpy
brew install ffmpeg gifsicle        # macOS; apt install ffmpeg gifsicle on Linux
```
ffmpeg gives a good GIF palette and the MP4. gifsicle roughly halves GIF size. Without ffmpeg the
renderer falls back to Pillow (bigger GIF, no MP4).

## Commands

```
python scripts/render.py --validate                     # check every reference in storyboard.json
python scripts/render.py --list                         # GIF names + estimated durations
python scripts/render.py                                # render everything
python scripts/render.py --only arc-devplan-walkthrough --contact-sheet
python scripts/render.py --width 960                    # smaller files
python scripts/preview_hotspots.py activity             # -> previews/hotspots_activity.png
python scripts/crop_frame.py ~/Desktop/shot.png --name 05_tracking
```

## Current GIFs

| name | story | approx |
|---|---|---|
| arc-devplan-walkthrough | Overview -> competency -> activity -> goal, numbered 1/4..4/4 | 28s |
| arc-devplan-1-overview | Where you stand per competency; open Deal Sourcing | 6s |
| arc-devplan-2-competency | Activities, target dates, status; open an activity | 5s |
| arc-devplan-3-activity | Completion evidence, status chips, progress notes | 7s |
| arc-devplan-4-goals | Current behavior, target behavior, arena | 10s |

The walkthrough and the four clips come from the same four scenes, so a caption or timing edit
updates both.

## storyboard.json reference

Coordinates are pixels on the 2746x1546 screen PNGs, boxes are `[x, y, w, h]`, origin top-left.
A reference is `"screen.hotspot"`, a box `[x,y,w,h]` (cursor goes to its centre), a point `[x,y]`, or
`"full"` (camera only).

**screens.<key>**: `file`, `figma_node_id`, `what_it_shows`, `hotspots{}`, optional `panel_x` (left edge
of the side panel; required for a screen used by `panel_in`). Hotspots prefixed `cam_` are camera boxes,
not click targets.

**scenes[]**: `id`, `label` (shown in the pill), `start {screen, cursor, camera?}` (applied only when the
scene opens a GIF; otherwise state carries over from the previous scene), `steps[]`.

**steps** (`s` = seconds):

| do | fields | effect |
|---|---|---|
| caption | text | sets the caption line (crossfades) |
| wait | s | hold |
| move | to, s, camera?, anchor?, arc? | cursor glides on a slight arc; `camera` pans/zooms at the same time; `anchor` [fx,fy] picks a point inside the box |
| click | s? | ripple + cursor press |
| camera | box, s | zoom/pan to a box; `"full"` resets |
| cut_to | screen | instant swap |
| fade_to | screen, s | crossfade |
| zoom_to | screen, focus, s, zoom? | push into `focus`, dip to page colour, settle on the next screen (navigation) |
| panel_in | screen, s | slides the target screen's side panel (x >= panel_x) over the current screen |
| panel_out | screen, s | slides the current panel off, revealing `screen` |

Any step can carry `"handoff": true`: it only plays when another scene follows in the same GIF
(used for closing the activity panel, which a standalone clip doesn't need).

**gifs[]**: `name`, `scenes[]`, `step_numbers` (pill shows 1/4 etc.), `loop_fade` (seconds to blend the
last frame into the first so the loop is seamless).

**output**: `width`, `fps` (render + MP4), `gif_fps`, `gif_dither`, `gif_lossy` (gifsicle), `caption_band`,
`band_height`, `colors`, `also_mp4`.

## Rules

1. Only show real screens. Never paint invented UI, states or data onto a screen. If a story needs a
   state that no screen shows (a status changed, a note added, a list without the panel), stop and ask
   Dash for that screen, listing exactly which frame is needed.
2. Captions are Dash's copy. Keep his operating words. When asked to change one, edit only that line,
   then show old vs new side by side and confirm no key words were lost.
3. Caption wording should match the UI labels it points at (e.g. "completion evidence", "how it's going",
   "current behavior / target behavior / arena").
4. One screen size for all screens. New crops must match 2746x1546 (same browser window size and zoom),
   or every hotspot and transition shifts.
5. After any hotspot change run `preview_hotspots.py` and look at the PNG before rendering.

## Workflow for a request

1. Edit `storyboard.json` (captions, timings, new scene or GIF).
2. `python scripts/render.py --validate`
3. `python scripts/render.py --only <name> --contact-sheet` and open `output/<name>_contact.png`
   to check every phase: cursor lands on the right element, panels line up, caption fits, loop is clean.
   For a closer look use `--keep-frames` and open single frames in `output/frames_<name>/`.
4. Size targets: walkthrough <= 8 MB, clips <= 3 MB. If over: `--width 960`, lower `gif_fps` to 12, raise
   `gif_lossy` to 60, or shorten camera moves (camera motion is what costs the most bytes).
   Prefer the MP4 wherever video is accepted (LinkedIn, slides, web); use GIF for READMEs, Notion, email.

## Adding a screen

1. Screenshot the Figma prototype in presentation view at the same window size as before.
2. `python scripts/crop_frame.py <shot.png> --name 05_<name>` (prints the detected box; pass `--box` if
   detection fails, e.g. a dark frame or a screenshot thumbnail overlapping the frame).
3. Open the crop and check nothing sits on top of the UI (macOS screenshot thumbnail, tooltips).
4. Add it under `screens` with `figma_node_id`, `what_it_shows`, hotspots and `panel_x` if it has a side panel.
5. Preview hotspots, add steps, render, check the contact sheet.

Higher-fidelity option: if the Figma MCP server is connected, export the frames by node id instead of
screenshots (ids below). Keep the export size identical across screens.

## Figma source

File key (read off a screenshot, verify against the real URL): `0blZz16jNl7jeyXvR3tV4o`

| screen | node id |
|---|---|
| overview | 3875:23099 |
| domain | 4046:27077 |
| activity | 3895:24448 |
| goal | 3891:23965 |

## Screens that would improve the GIFs (not yet captured)

- Goals tab with no panel open, so Goal Details can slide in like the activity panel (today it crossfades).
- Activity overview after choosing a different status (e.g. Completed) and after a note is added, to show
  progress being logged rather than only pointed at.
- AI Executive Coach mid-conversation about the plan.
- Tracking tab, Review suggestions, Add Activity, Export plan.
- Overview scrolled to the fifth competency row.

## Content in the prototype that shows up in the GIFs (fix in Figma, not here)

- Activity list: four of five rows read "Schedule intro calls with three bankers outside Marcus's network".
- Each goal shows "9 activities" (36 total) while the domain shows 4 of 8 activities done.
- Every target date is 11 Nov 2026 and most are "On track"; a viewer after that date will read them as overdue.
- AI coach empty state says "the competency you're rating" on a Development Plan page.
