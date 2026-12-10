"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Play, X } from "lucide-react";
import { CTA } from "@/content/copy";
import { getSlot } from "@/content/imageSlots";
import ImageSlot from "./ImageSlot";
import StepVisual from "./StepVisual";

/** videoPoster: the lightbox video's own poster. interim: the film passed is a stand-in until the 60-second film is
 *  ready (since issue 031, the Assess step 1 film), so review mode still marks the slot as a placeholder. */
type Props = { src?: string; poster?: string; captionsSrc?: string; videoPoster?: string; interim?: boolean };

/** The hero visual: a 16:9 video slot (copy: "the 60-second explainer video, with a poster frame until the film is
 *  ready"). The poster is image slot hero-video: since the redesign of 2 Dec 2026, the Self-assessment screen (Assess
 *  step 1, sample data) held still under a navy gradient, with a square-cornered play button. "Watch the 60s Story" and the play button open a lightbox, which
 *  plays the film once `src` (and `captionsSrc`) are passed, and shows the same poster until then. */
export default function HeroDemoVideo({ src, poster, captionsSrc, videoPoster, interim }: Props) {
  const dlg = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const posterSrc = poster ?? getSlot("hero-video").src;
  const posterVisual = posterSrc ? undefined : <StepVisual id="hero-video" label={getSlot("hero-video").alt ?? ""} still />;

  useEffect(() => {
    const d = dlg.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  const close = useCallback(() => { setOpen(false); trigger.current?.focus(); }, []);

  useEffect(() => {
    const onWatch = () => setOpen(true);
    window.addEventListener("craftarc:watch", onWatch);
    return () => window.removeEventListener("craftarc:watch", onWatch);
  }, []);

  return (
    <div id="video" data-anchor className="relative">
      <div className="relative rounded-[22px] bg-white p-2 shadow-[0_40px_80px_-36px_rgba(24,42,79,0.45)] ring-1 ring-[#dce4f3] sm:p-2.5">
        <ImageSlot id="hero-video" src={posterSrc} eager visual={posterVisual} className="rounded-[14px]" />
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
      </div>
      {(!src || interim) && (
        <p className="mt-3 text-center" data-placeholder="">
          <span className="ph-badge">{src ? "Interim: the Assess step 1 film plays here until the 60-second film is ready" : "Placeholder: the 60-second film plays here when it is ready"}</span>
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
              {captionsSrc && <track kind="captions" src={captionsSrc} srcLang="en" label="English" default />}
            </video>
          )
          : <ImageSlot id="hero-video" src={posterSrc} tone="dark" className="rounded-none" visual={posterSrc ? undefined : <StepVisual id="hero-video" label={getSlot("hero-video").alt ?? ""} still />} />)}
      </dialog>
    </div>
  );
}
