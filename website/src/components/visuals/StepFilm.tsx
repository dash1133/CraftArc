"use client";
// A How it works step as a product film (Dash, 6 Dec 2026. Assess step 1 was the pilot, and since issue 029 every
// step is a film). The film shows the app in its standard frame, with a camera that moves in on each feature, and the
// CraftArc Agent and the person speaking their own lines (ARC Visual System, section 10). On the page it plays as a
// silent loop while it is on screen and its step is the active one. The sound
// button in the title bar (so it never covers the film) starts it again from the beginning with the agent's voice,
// and when it ends it goes back to the silent loop.
// Captions (issue 031): the line being spoken shows over the bottom of the film, in the silent loop too, so the films
// can be followed without sound and on a phone, where the app's own text is too small to read. They come from the
// film's .vtt track (kept hidden, so the browser does not draw its own), with the speaker's name in bold.
// With reduced motion it shows the poster until the visitor presses the button. Like the other step images it carries
// the step's title bar and the "Illustrative Sample Data" badge, and the slot is marked data-sample.
import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { stepHeading } from "@/components/kit/parts";
import type { PartName } from "@/content/copy";

type Props = { part: PartName; step: number; film: { src: string; poster: string; captions: string }; label: string };

/** "CraftArc Agent: Hello" as the name in bold, then the words. A cue without a name stays as it is. */
function speaker(text: string) {
  const m = /^([^:\n]{2,40}):\s+([\s\S]*)$/.exec(text);
  return m ? <><b>{m[1]}</b> {m[2]}</> : text;
}

export default function StepFilm({ part, step, film, label }: Props) {
  const video = useRef<HTMLVideoElement>(null);
  const [sound, setSound] = useState(false);
  const inView = useRef(false);
  const reduce = useRef(false);
  const [cue, setCue] = useState("");

  useEffect(() => {
    const t = video.current?.textTracks?.[0];
    if (!t) return;
    t.mode = "hidden";
    const onCue = () => {
      const c = t.activeCues?.[0] as VTTCue | undefined;
      setCue(c ? c.text : "");
    };
    t.addEventListener("cuechange", onCue);
    return () => t.removeEventListener("cuechange", onCue);
  }, []);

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
    v.loop = false;
    v.muted = false;
    v.currentTime = 0;
    v.play().catch(() => toLoop(true));
  };

  return (
    <div className="ck flex h-full flex-col bg-white">
      <div className="ck-step-head">
        <b>{stepHeading(part, step).title}</b>
        <button
          type="button"
          onClick={toggle}
          data-film-sound=""
          className="inline-flex shrink-0 items-center gap-1.5 rounded-[8px] border border-[#bfd3fb] bg-[#eff6ff] px-2.5 py-1 text-[12.5px] font-semibold text-[#0045d1] transition hover:border-[#245de5] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245de5]"
        >
          {sound ? <VolumeX className="h-3.5 w-3.5" aria-hidden="true" /> : <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />}
          {sound ? "Sound off" : "Play with sound"}
        </button>
        <span className="ck-step-sample">Illustrative Sample Data</span>
      </div>
      <div className="relative" style={{ aspectRatio: "16 / 9" }}>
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
        {cue && <p className="film-cc" data-film-cc="" aria-hidden="true">{speaker(cue)}</p>}
      </div>
    </div>
  );
}
