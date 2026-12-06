"use client";
// A How it works step as a product film (Dash, 6 Dec 2026; the pilot is Assess step 1). The film shows the app in its
// standard frame, with a camera that moves in on each feature, and the CraftArc Agent speaking its own lines
// (ARC Visual System, Draft 5, section 10). On the page it plays as a silent loop while it is on screen. The sound
// button in the title bar (so it never covers the film) starts it again from the beginning with the agent's voice,
// and when it ends it goes back to the silent loop.
// With reduced motion it shows the poster until the visitor presses the button. Like the other step images it carries
// the step's title bar and the "Illustrative Sample Data" badge, and the slot is marked data-sample.
import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { stepHeading } from "@/components/kit/parts";
import type { PartName } from "@/content/copy";

type Props = { part: PartName; step: number; film: { src: string; poster: string; captions: string }; label: string };

export default function StepFilm({ part, step, film, label }: Props) {
  const video = useRef<HTMLVideoElement>(null);
  const [sound, setSound] = useState(false);
  const inView = useRef(false);
  const reduce = useRef(false);

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    v.muted = true;
    reduce.current = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    const io = new IntersectionObserver(([e]) => {
      inView.current = e.isIntersecting;
      if (!e.isIntersecting) v.pause();
      else if (!reduce.current && v.muted) v.play().catch(() => {});
    }, { threshold: 0.35 });
    io.observe(v);
    return () => io.disconnect();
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
          preload="metadata"
          aria-label={label}
          data-film-video=""
          data-sound={sound ? "on" : "off"}
          onEnded={() => toLoop(true)}
        >
          <source src={film.src} type="video/mp4" />
          <track kind="captions" src={film.captions} srcLang="en" label="English" />
        </video>
      </div>
    </div>
  );
}
