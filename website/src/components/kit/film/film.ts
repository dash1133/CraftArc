// Product films for How it works (Dash, 6 Dec 2026: "start with the right frame and use zoom to show features", and
// "Convert GIF to video. We need to be able to use agent voice"). The standard frame is the ARC Visual System's
// (Draft 5, section 10): the whole app at 1536 x 864 CSS pixels, drawn at 125% into a 1920 x 1080 video, as on a common
// laptop screen. Each film opens on the whole app, then a camera zooms into the feature the agent is talking about.
// At each handoff between the agent and the person the camera pulls back to the whole app, then moves in on the new
// speaker (Dash, 7 Dec 2026: "zoom out occasionally ... especially at point of handoff between agent and user").
// A film is a list of beats. The agent's and the person's beats last as long as their voice lines (Dash, 7 Dec 2026:
// the person speaks too). This file holds the timeline and the camera math, shared by the scenes, the renderer
// (scripts/film) and the tests.

/** The video, in pixels. */
export const FILM_W = 1920;
export const FILM_H = 1080;
/** The app, in CSS pixels, drawn at FILM_W / APP_W = 125%. */
export const APP_W = 1536;
export const APP_H = 864;
export const APP_SCALE = FILM_W / APP_W;
/** Frames per second of the rendered video. */
export const FPS = 30;
/** The camera never zooms in further than this, so the app around the feature stays in view. */
export const MAX_ZOOM = 2;
/** How long the camera takes to move to a new feature, in milliseconds. */
export const CAMERA_MS = 1000;
/** At a handoff the camera starts to pull back this long before the new speaker's turn, as the last voice ends, */
export const HANDOFF_OUT_MS = 600;
/** and starts to move in on the new speaker this long after their turn starts (so it holds the whole app for about a
 *  second while they begin to speak). */
export const HANDOFF_IN_MS = 1400;

export type Beat =
  /** The CraftArc Agent's turn appears and it speaks `text`, the same words (`say` only respells a word for the voice). */
  | { id: string; kind: "agent"; text: string; say?: string; cam?: string; tail?: number }
  /** The person speaks `text` in their own voice, and it shows as their turn while the orb listens. */
  | { id: string; kind: "you"; text: string; say?: string; cam?: string; tail?: number }
  /** Something happens on screen for `ms` milliseconds (a menu, a toast), or the film holds on the whole app. */
  | { id: string; kind: "action" | "hold"; ms: number; cam?: string };

export type Voice = { voice: string; speed: number; lang: string };
/** `voice` is the CraftArc Agent's, `youVoice` the person's. */
export type FilmScript = { id: string; title: string; voice: Voice; youVoice?: Voice; beats: Beat[] };
/** A beat's `cam` names one or more `data-cam` targets joined by "+", or "whole" for the whole app. No `cam` keeps the
 *  camera where it is. */
export const camTargets = (cam: string) => cam.split("+").map((x) => x.trim()).filter(Boolean);
/** Voice line lengths in milliseconds, by beat id, written by scripts/film/make_voice.py. */
export type VoiceTiming = Record<string, number>;
export type TimedBeat = Beat & { start: number; end: number; voiceMs?: number };
/** A camera move: from `at` ms the camera moves to `cam` (targets, or "whole") over CAMERA_MS. */
export type Shot = { at: number; cam: string };
export type Timeline = { beats: TimedBeat[]; shots: Shot[]; total: number };

/** Words per second for a turn of the person's that has no voice line (a calm speaking pace). */
const YOU_WPS = 2.8;
const talks = (b: Beat) => b.kind === "agent" || b.kind === "you";

export function buildTimeline(script: FilmScript, voice: VoiceTiming): Timeline {
  let t = 0;
  const beats: TimedBeat[] = script.beats.map((b) => {
    let ms: number;
    let voiceMs: number | undefined;
    if (b.kind === "agent") {
      voiceMs = voice[b.id];
      if (!voiceMs) throw new Error(`No voice line for beat ${b.id}: run scripts/film/make_voice.py`);
      ms = 450 + voiceMs + (b.tail ?? 700);
    } else if (b.kind === "you") {
      voiceMs = voice[b.id];
      ms = voiceMs ? 450 + voiceMs + (b.tail ?? 600) : 500 + (b.text.split(/\s+/).length / YOU_WPS) * 1000 + (b.tail ?? 600);
    } else ms = b.ms;
    const tb = { ...b, start: t, end: t + ms, voiceMs } as TimedBeat;
    t += ms;
    return tb;
  });
  return { beats, shots: buildShots(beats), total: Math.round(t) };
}

/** The camera moves: each beat's `cam` when it starts, and at each handoff between the agent and the person, a pull
 *  back to the whole app before the new speaker's camera. */
function buildShots(beats: TimedBeat[]): Shot[] {
  const shots: Shot[] = [];
  let lastTalk: TimedBeat | undefined;
  for (const b of beats) {
    const handoff = talks(b) && lastTalk && lastTalk.kind !== b.kind;
    if (handoff) shots.push({ at: b.start - HANDOFF_OUT_MS, cam: "whole" });
    if (b.cam && !(handoff && b.cam === "whole")) shots.push({ at: handoff ? b.start + HANDOFF_IN_MS : b.start, cam: b.cam });
    if (talks(b)) lastTalk = b;
  }
  return shots.sort((a, b) => a.at - b.at);
}

/** When a beat's voice starts: a short pause after its turn appears. */
export const voiceStart = (b: TimedBeat) => b.start + 450;

export function beatAt(tl: Timeline, t: number): TimedBeat {
  return tl.beats.find((b) => t < b.end) ?? tl.beats[tl.beats.length - 1];
}
/** True once beat `id` has started. */
export function reached(tl: Timeline, t: number, id: string) {
  const b = tl.beats.find((x) => x.id === id);
  return !!b && t >= b.start;
}
/** Milliseconds since beat `id` started (negative before it). */
export function since(tl: Timeline, t: number, id: string) {
  const b = tl.beats.find((x) => x.id === id);
  return b ? t - b.start : -Infinity;
}

export type Box = { x: number; y: number; w: number; h: number };
export type Cam = { s: number; cx: number; cy: number };
export const WHOLE: Cam = { s: 1, cx: APP_W / 2, cy: APP_H / 2 };

/** The camera that frames `box` (app pixels) with some room around it, zoomed in no more than MAX_ZOOM. */
export function camFor(box: Box | null, pad = 48): Cam {
  if (!box) return WHOLE;
  const w = box.w + pad * 2;
  const h = box.h + pad * 2;
  return clampCam({ s: Math.min(APP_W / w, APP_H / h), cx: box.x + box.w / 2, cy: box.y + box.h / 2 });
}

/** Keeps the camera inside the app, so the frame never shows past its edges. */
export function clampCam(c: Cam): Cam {
  const s = Math.max(1, Math.min(MAX_ZOOM, c.s));
  const halfW = APP_W / s / 2;
  const halfH = APP_H / s / 2;
  return { s, cx: Math.min(APP_W - halfW, Math.max(halfW, c.cx)), cy: Math.min(APP_H - halfH, Math.max(halfH, c.cy)) };
}

const ease = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
export function mixCam(a: Cam, b: Cam, p: number): Cam {
  const e = ease(Math.min(1, Math.max(0, p)));
  // Zoom moves on a log scale, so zooming in and out feel the same speed. On a long move the camera eases out a
  // little on the way, so the viewer sees where it goes.
  const dist = Math.hypot(b.cx - a.cx, b.cy - a.cy);
  const dip = Math.min(0.3, dist / APP_W);
  const s = Math.exp(Math.log(a.s) + (Math.log(b.s) - Math.log(a.s)) * e) * (1 - dip * Math.sin(Math.PI * e));
  return clampCam({ s, cx: a.cx + (b.cx - a.cx) * e, cy: a.cy + (b.cy - a.cy) * e });
}

/** The CSS transform that shows camera `c` of the app in the film frame (applied to the app at its own size). */
export function camTransform(c: Cam) {
  const k = APP_SCALE * c.s;
  const tx = FILM_W / 2 - c.cx * k;
  const ty = FILM_H / 2 - c.cy * k;
  return `translate(${tx}px, ${ty}px) scale(${k})`;
}

/** The camera at film time `t`: each shot moves on from wherever the camera was when it began, so a move that starts
 *  before the last one ends never jumps. `resolve` turns a shot's targets into a camera. */
export function cameraAt(tl: Timeline, t: number, resolve: (cam: string) => Cam): Cam {
  let from = WHOLE;
  let to = WHOLE;
  let at = 0;
  for (const s of tl.shots) {
    if (s.at > t) break;
    from = mixCam(from, to, (s.at - at) / CAMERA_MS);
    to = resolve(s.cam);
    at = s.at;
  }
  return mixCam(from, to, (t - at) / CAMERA_MS);
}

/** WebVTT captions for the voice lines: the CraftArc Agent's and, where they speak, the person's (`youName`). */
export function captionsVtt(tl: Timeline, youName = "You") {
  const ts = (ms: number) => {
    const d = new Date(Math.max(0, Math.round(ms)));
    return `${String(d.getUTCHours()).padStart(2, "0")}:${String(d.getUTCMinutes()).padStart(2, "0")}:${String(d.getUTCSeconds()).padStart(2, "0")}.${String(d.getUTCMilliseconds()).padStart(3, "0")}`;
  };
  const cues = tl.beats.filter((b) => talks(b) && b.voiceMs).map((b) => {
    const s = voiceStart(b);
    const text = (b as { text: string }).text;
    return `${ts(s)} --> ${ts(s + (b.voiceMs ?? 0))}\n${b.kind === "agent" ? "CraftArc Agent" : youName}: ${text}`;
  });
  return `WEBVTT\n\n${cues.join("\n\n")}\n`;
}
