"use client";
// Film captions, shared by the step films (StepFilm) and the hero film (HeroDemoVideo). The line being spoken shows
// over the bottom of the film, in the silent loop too, so a film can be followed without sound (issue 031). It comes
// from the film's .vtt track, kept hidden so the browser does not draw its own, with the speaker's name in bold.
import { useEffect, useState, type RefObject } from "react";

/** "CraftArc Agent: Hello" as the name in bold, then the words. A cue without a name stays as it is. */
export function speaker(text: string) {
  const m = /^([^:\n]{2,40}):\s+([\s\S]*)$/.exec(text);
  return m ? <><b>{m[1]}</b> {m[2]}</> : text;
}

/** The text of the cue being spoken in the video's first text track, or "" between lines. `on` re-runs the hook when
 *  the video is mounted later (the hero film appears after the page loads). */
export function useFilmCue(video: RefObject<HTMLVideoElement | null>, on = true) {
  const [cue, setCue] = useState("");
  useEffect(() => {
    const t = video.current?.textTracks?.[0];
    if (!on || !t) return;
    t.mode = "hidden";
    const onCue = () => {
      const c = t.activeCues?.[0] as VTTCue | undefined;
      setCue(c ? c.text : "");
    };
    t.addEventListener("cuechange", onCue);
    return () => t.removeEventListener("cuechange", onCue);
  }, [video, on]);
  return cue;
}
