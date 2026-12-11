"use client";
// A How it works step as a product film (Dash, 6 Dec 2026. Assess step 1 was the pilot, and since issue 029 every
// step is a film). The film shows the app in its standard frame, with a camera that moves in on each feature, and the
// CraftArc Agent and the person speaking their own lines (ARC Visual System, section 10). On the page it plays as a
// silent loop while it is on screen and its step is the active one. The sound button starts it again from the
// beginning with the voices, and when it ends it goes back to the silent loop.
// Issue 033 (Jason's review of 8 Dec 2026, comment 11, after the light agentic theme design): no title bar and no
// white card around the film. The film shows on its own, and the sound button and the "Illustrative Sample Data"
// badge sit in a plain row above it, as in the design. The step's title is the active step in the list beside it.
// Captions (issue 031, filmCue.tsx): the line being spoken shows over the bottom of the film in the silent loop.
// Issue 037 (Dash, 11 Dec 2026: "switch off CC in the play mode"): with sound the captions are off, and a CC button
// beside Sound off turns them back on for anyone who needs them.
// With reduced motion it shows the poster until the visitor presses the button. The slot stays marked data-sample.
import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { speaker, useFilmCue } from "./filmCue";

type Props = { film: { src: string; poster: string; captions: string }; label: string };

export default function StepFilm({ film, label }: Props) {
  const video = useRef<HTMLVideoElement>(null);
  const [sound, setSound] = useState(false);
  const [cc, setCc] = useState(false);
  const inView = useRef(false);
  const reduce = useRef(false);
  const cue = useFilmCue(video);

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    v.muted = true;
    reduce.current = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    // On desktop the inactive steps of a part stay laid out (hidden, to fade between steps), so being on screen is
    // not enough: the film plays only while its step is the active one. Leaving the step also ends the sound.
    const panel = v.closest<HTMLElement>("[data-step-panel]");
    let onScreen = false;
    const update = () => {
      const on = onScreen && panel?.dataset.active !== "false";
      inView.current = on;
      if (!on) {
        v.pause();
        if (!v.muted) { v.muted = true; v.loop = true; setSound(false); }
      } else if (!reduce.current && v.muted) v.play().catch(() => {});
    };
    const io = new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; update(); }, { threshold: 0.35 });
    io.observe(v);
    const mo = new MutationObserver(update);
    if (panel) mo.observe(panel, { attributes: true, attributeFilter: ["data-active"] });
    return () => { io.disconnect(); mo.disconnect(); };
  }, []);

  /** Back to the silent loop, or to the poster with reduced motion. */
  const toLoop = (restart: boolean) => {
    const v = video.current;
    if (!v) return;
    setSound(false);
    v.muted = true;
    v.loop = true;
    if (reduce.current) { v.pause(); v.load(); return; }
    if (restart) v.currentTime = 0;
    if (inView.current) v.play().catch(() => {});
  };

  const toggle = () => {
    const v = video.current;
    if (!v) return;
    if (sound) { toLoop(false); return; }
    setSound(true);
    setCc(false);
    v.loop = false;
    v.muted = false;
    v.currentTime = 0;
    v.play().catch(() => toLoop(true));
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="film-bar">
        <span className="film-ctl">
          <button
            type="button"
            onClick={toggle}
            data-film-sound=""
            className="inline-flex shrink-0 items-center gap-1.5 rounded-[8px] border border-[#bfd3fb] bg-[#eff6ff] px-3 py-1.5 text-[13px] font-semibold text-[#0045d1] transition hover:border-[#245de5] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245de5]"
          >
            {sound ? <VolumeX className="h-3.5 w-3.5" aria-hidden="true" /> : <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />}
            {sound ? "Sound off" : "Play with sound"}
          </button>
          {sound && (
            <button type="button" onClick={() => setCc((c) => !c)} aria-pressed={cc} aria-label="CC captions" data-film-cc-toggle="" className="film-cc-btn">
              CC
            </button>
          )}
        </span>
        <span className="film-sample">Illustrative Sample Data</span>
      </div>
      <div className="film-box relative" style={{ aspectRatio: "16 / 9" }}>
        <video
          ref={video}
          className="absolute inset-0 block h-full w-full bg-[#eef2f7] object-cover"
          poster={film.poster}
          muted
          loop
          playsInline
          preload="none"
          aria-label={label}
          data-film-video=""
          data-sound={sound ? "on" : "off"}
          onEnded={() => toLoop(true)}
        >
          <source src={film.src} type="video/mp4" />
          <track kind="captions" src={film.captions} srcLang="en" label="English" />
        </video>
        {cue && (!sound || cc) && <p className="film-cc" data-film-cc="" aria-hidden="true">{speaker(cue)}</p>}
      </div>
    </div>
  );
}
