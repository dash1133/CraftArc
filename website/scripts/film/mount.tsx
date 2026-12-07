// The page the film renderer drives (scripts/film/render.mjs). It draws one film at a time, at any film time, and
// pins every CSS animation and transition to that time, so each video frame is drawn exactly and in order.
// render.mjs bundles it with the film's scene, src/components/kit/film/scenes/<id>.tsx, which exports the scene as its
// default and its timeline as `tl`, and may export `poster`, the film time of its poster (1 second in by default).
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import type { ComponentType } from "react";
import { captionsVtt, voiceStart, FPS, type Timeline } from "@/components/kit/film/film";

declare global {
  interface Window { film: unknown }
}

export function mountFilm(Scene: ComponentType<{ t: number }>, tl: Timeline, poster = 1000) {
  const root = createRoot(document.getElementById("film-root") as HTMLElement);
  const started = new WeakMap<Animation, number>();
  const setT = (t: number) => {
    flushSync(() => root.render(<Scene t={t} />));
    for (const a of document.getAnimations()) {
      if (!started.has(a)) started.set(a, t);
      a.pause();
      a.currentTime = t - (started.get(a) as number);
    }
  };
  window.film = {
    total: tl.total,
    fps: FPS,
    poster,
    setT,
    // captions for every voice line, named by speaker (the person's name comes from the script's youName)
    vtt: captionsVtt(tl),
    // every voice line, the agent's and the person's, with when it starts
    cues: tl.beats.filter((b) => b.voiceMs).map((b) => ({ id: b.id, start: Math.round(voiceStart(b)), ms: b.voiceMs })),
    beats: tl.beats.map((b) => ({ id: b.id, start: Math.round(b.start), end: Math.round(b.end) })),
  };
  setT(0);
}
