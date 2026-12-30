"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Play, Volume2, X } from "lucide-react";
import { CTA } from "@/content/copy";
import { getSlot } from "@/content/imageSlots";
import ImageSlot from "./ImageSlot";
import StepVisual from "./StepVisual";
import { speaker, useFilmCue } from "./filmCue";

/** videoPoster: the film's own poster. label: the film's label for screen readers. interim: the film passed is a
 *  stand-in until the hero's own film is ready, so review mode still marks the slot as a placeholder (from issue 031
 *  to 039 the Assess step 1 film stood in; since issue 040 the product film plays, with no interim). */
type Props = { src?: string; poster?: string; captionsSrc?: string; videoPoster?: string; label?: string; interim?: boolean };

/** The hero visual: a 16:9 video slot (copy: "the 60-second explainer video, with a poster frame until the film is
 *  ready"; since issue 039, Dash, 29 Dec 2026, a product film, which arrived in issue 040). The poster is image slot hero-video: since the redesign of 2 Dec 2026, the Self-assessment screen (Assess
 *  step 1, sample data) held still under a navy gradient, with a square-cornered play button. "Watch the 90s Story" and the play button open a lightbox, which
 *  plays the film once `src` (and `captionsSrc`) are passed, and shows the same poster until then.
 *  Issue 033 (Jason's review of 8 Dec 2026, comment 5: "Video should be auto play"): once the page has loaded, the film
 *  plays in the slot by itself, muted and on a loop, with its captions, while it is on screen. Browsers only start a
 *  film by itself without sound, so "Play with sound" (bottom left) opens the lightbox, which plays it from the start
 *  with sound. With reduced motion, or without JavaScript, the slot keeps the still poster and its play button. */
export default function HeroDemoVideo({ src, poster, captionsSrc, videoPoster, label, interim }: Props) {
  const dlg = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const live = useRef<HTMLVideoElement>(null);
  const [open, setOpen] = useState(false);
  const [autoplay, setAutoplay] = useState(false);
  const cue = useFilmCue(live, autoplay);
  const posterSrc = poster ?? getSlot("hero-video").src;
  const posterVisual = posterSrc ? undefined : <StepVisual id="hero-video" label={getSlot("hero-video").alt ?? ""} still />;

  useEffect(() => {
    const d = dlg.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  const close = useCallback(() => { setOpen(false); trigger.current?.focus(); }, []);

  // Autoplay only after the page loads, and never with reduced motion.
  useEffect(() => {
    if (src && !(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false)) setAutoplay(true);
  }, [src]);

  // The muted loop plays while the slot is on screen and the lightbox is closed.
  useEffect(() => {
    const v = live.current;
    if (!autoplay || !v) return;
    v.muted = true;
    let onScreen = false;
    const update = () => { if (onScreen && !open) v.play().catch(() => {}); else v.pause(); };
    const io = new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; update(); }, { threshold: 0.25 });
    io.observe(v);
    return () => io.disconnect();
  }, [autoplay, open]);

  return (
    <div id="video" data-anchor className="relative">
      <div className="relative rounded-[22px] bg-white p-2 shadow-[0_40px_80px_-36px_rgba(24,42,79,0.45)] ring-1 ring-[#dce4f3] sm:p-2.5">
        <ImageSlot id="hero-video" src={posterSrc} eager visual={posterVisual} className="rounded-[14px]" />
        {autoplay && src ? (
          <div className="hero-film absolute inset-2 overflow-hidden rounded-[14px] bg-white sm:inset-2.5" data-sample="" data-hero-film="">
            <video
              ref={live}
              className="block h-full w-full cursor-pointer object-cover"
              poster={videoPoster}
              muted
              loop
              autoPlay
              playsInline
              preload="auto"
              aria-label={label}
              onClick={() => setOpen(true)}
            >
              <source src={src} type="video/mp4" />
              {captionsSrc && <track kind="captions" src={captionsSrc} srcLang="en" label="English" />}
            </video>
            {cue && <p className="film-cc hero-cc" data-film-cc="" aria-hidden="true">{speaker(cue)}</p>}
            <button
              ref={trigger}
              type="button"
              data-cta="watch-pill"
              onClick={() => setOpen(true)}
              className="hero-film-sound inline-flex items-center gap-1.5 rounded-[8px] bg-white px-3 py-2 text-[13px] font-semibold text-[#0045d1] shadow-[0_6px_18px_-6px_rgba(17,30,58,0.45)] ring-1 ring-[#bfd3fb] transition hover:ring-[#245de5]"
            >
              <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />Play with sound
            </button>
            <span className="film-sample hero-film-badge">Illustrative Sample Data</span>
          </div>
        ) : (
          <>
            <div className="pointer-events-none absolute inset-2 rounded-[14px] bg-gradient-to-b from-[#182a4f]/15 to-[#182a4f]/75 sm:inset-2.5" aria-hidden="true" />
            <div className="absolute inset-0 grid place-items-center">
              <button
                ref={trigger}
                type="button"
                data-cta="watch-pill"
                aria-label={CTA.watch}
                onClick={() => setOpen(true)}
                className="grid h-16 w-16 place-items-center rounded-[14px] bg-white text-brand shadow-[0_0_0_10px_rgba(255,255,255,0.18),0_12px_30px_rgba(17,30,58,0.4)] transition hover:scale-105 sm:h-[76px] sm:w-[76px]"
              >
                <Play size={26} strokeWidth={1.5} fill="currentColor" className="ml-1" />
              </button>
            </div>
          </>
        )}
      </div>
      {(!src || interim) && (
        <p className="mt-3 text-center" data-placeholder="">
          <span className="ph-badge">{src ? "Interim: a stand-in film plays here until the product film is ready" : "Placeholder: the product film plays here when it is ready"}</span>
        </p>
      )}

      <dialog
        ref={dlg}
        id="story"
        aria-modal="true"
        aria-label={CTA.watch}
        onCancel={(e) => { e.preventDefault(); close(); }}
        onClick={(e) => { if (e.target === dlg.current) close(); }}
        className="w-[min(1080px,calc(100vw-24px))] overflow-hidden rounded-xl bg-ink p-0 text-white shadow-2xl"
      >
        <button type="button" onClick={close} aria-label="Close" className="absolute right-3 top-3 z-10 rounded-lg bg-ink/70 p-2 text-white hover:bg-ink">
          <X size={18} strokeWidth={1.5} />
        </button>
        {open && (src
          ? (
            <video controls autoPlay playsInline poster={videoPoster ?? posterSrc} data-story-video="" className="aspect-video w-full bg-black">
              <source src={src} type="video/mp4" />
              {/* With sound the captions start off (issue 037, Dash: "switch off CC in the play mode"). The player's own CC
                  button turns them on. */}
              {captionsSrc && <track kind="captions" src={captionsSrc} srcLang="en" label="English" />}
            </video>
          )
          : <ImageSlot id="hero-video" src={posterSrc} tone="dark" className="rounded-none" visual={posterSrc ? undefined : <StepVisual id="hero-video" label={getSlot("hero-video").alt ?? ""} still />} />)}
      </dialog>
    </div>
  );
}
