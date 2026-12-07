// The page the film renderer drives (scripts/film/render.mjs). It draws one film at a time, at any film time, and
// pins every CSS animation and transition to that time, so each video frame is drawn exactly and in order.
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import type { ComponentType } from "react";
import { AssessFilm1, ASSESS_1 } from "@/components/kit/film/AssessFilm1";
import { captionsVtt, voiceStart, FPS, type Timeline } from "@/components/kit/film/film";
import { SUBJECT } from "@/content/sampleProduct";

const FILMS: Record<string, { Scene: ComponentType<{ t: number }>; tl: Timeline }> = {
  "assess-1": { Scene: AssessFilm1, tl: ASSESS_1 },
};

declare global {
  interface Window { FILM_ID: string; film: unknown }
}

const { Scene, tl } = FILMS[window.FILM_ID];
const root = createRoot(document.getElementById("film-root") as HTMLElement);
const started = new WeakMap<Animation, number>();

function setT(t: number) {
  flushSync(() => root.render(<Scene t={t} />));
  for (const a of document.getAnimations()) {
    if (!started.has(a)) started.set(a, t);
    a.pause();
    a.currentTime = t - (started.get(a) as number);
  }
}

window.film = {
  total: tl.total,
  fps: FPS,
  setT,
  vtt: captionsVtt(tl, SUBJECT.name),
  // every voice line, the agent's and the person's, with when it starts
  cues: tl.beats.filter((b) => b.voiceMs).map((b) => ({ id: b.id, start: Math.round(voiceStart(b)), ms: b.voiceMs })),
  beats: tl.beats.map((b) => ({ id: b.id, start: Math.round(b.start), end: Math.round(b.end) })),
};
setT(0);
