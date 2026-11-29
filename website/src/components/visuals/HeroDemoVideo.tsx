"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Play, X } from "lucide-react";
import { CTA } from "@/content/copy";
import { getSlot } from "@/content/imageSlots";
import ImageSlot from "./ImageSlot";

type Props = { src?: string; poster?: string; captionsSrc?: string };

/** The hero visual: a 16:9 video slot (copy: "the 60-second explainer video, with a poster frame until the film is
 *  ready"). The poster is image slot hero-video. "Watch the 60s Story" and the play button open a lightbox, which
 *  plays the film once `src` (and `captionsSrc`) are passed, and shows the same poster until then. */
export default function HeroDemoVideo({ src, poster, captionsSrc }: Props) {
  const dlg = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const posterSrc = poster ?? getSlot("hero-video").src;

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
      <div className="relative rounded-[20px] bg-white p-1.5 shadow-[0_30px_80px_-30px_rgba(15,23,42,0.35)] ring-1 ring-slate-200">
        <ImageSlot id="hero-video" src={posterSrc} eager />
        <div className="absolute inset-0 grid place-items-center">
          <button
            ref={trigger}
            type="button"
            data-cta="watch-pill"
            aria-label={CTA.watch}
            onClick={() => setOpen(true)}
            className="grid h-[72px] w-[72px] place-items-center rounded-full bg-ink text-white shadow-2xl ring-[10px] ring-white/70 transition hover:scale-105 hover:bg-slate-800 sm:h-20 sm:w-20"
          >
            <Play size={26} strokeWidth={1.5} fill="currentColor" className="ml-1" />
          </button>
        </div>
      </div>
      {!src && (
        <p className="mt-3 text-center" data-placeholder="">
          <span className="ph-badge">Placeholder: the 60-second film plays here when it is ready</span>
        </p>
      )}

      <dialog
        ref={dlg}
        id="story"
        aria-modal="true"
        aria-label={CTA.watch}
        onCancel={(e) => { e.preventDefault(); close(); }}
        onClick={(e) => { if (e.target === dlg.current) close(); }}
        className="w-[min(1080px,calc(100vw-24px))] overflow-hidden rounded-2xl bg-ink p-0 text-white shadow-2xl"
      >
        <button type="button" onClick={close} aria-label="Close" className="absolute right-3 top-3 z-10 rounded-full bg-white/10 p-2 text-white hover:bg-white/20">
          <X size={18} strokeWidth={1.5} />
        </button>
        {open && (src
          ? (
            <video controls autoPlay playsInline poster={posterSrc} className="aspect-video w-full bg-black">
              <source src={src} type="video/mp4" />
              {captionsSrc && <track kind="captions" src={captionsSrc} srcLang="en" label="English" default />}
            </video>
          )
          : <ImageSlot id="hero-video" src={posterSrc} tone="dark" className="rounded-none" />)}
      </dialog>
    </div>
  );
}
