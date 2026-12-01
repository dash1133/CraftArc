import { ShieldCheck } from "lucide-react";
import { CTA, HERO, PARTS } from "@/content/copy";
import { BriefingButton } from "../BriefingModal";
import HeroDemoVideo from "../visuals/HeroDemoVideo";
import { PartIcon } from "../visuals/ui";
import WatchButton from "./WatchButton";

/** 1. Hero, top to bottom (Dash, 29 Nov 2026: "The video is central to the page"): the security labels, the
 *  headline, the bridge line, the 16:9 video slot, the four parts, then the two buttons. Phones keep the same order.
 *  Dash, 1 Dec 2026: "we need to see the video and the four boxes below that and the two buttons". So on desktop the
 *  whole hero fits the first screen: the headline sits on one line, and the video takes the height that is left
 *  (.hero-video in globals.css). */
export default function HeroSection() {
  const [soc2, iso] = HERO.security;
  return (
    <section id="top" className="border-b border-slate-200 bg-gradient-to-b from-canvas via-white to-white">
      <div className="mx-auto max-w-[1200px] px-5 pb-12 pt-8 sm:px-8 lg:pb-6 lg:pt-5">
        <div className="mx-auto max-w-[1140px] text-center">
          <p className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1 text-[13px] font-medium text-ink-2 ring-1 ring-slate-200">
            <ShieldCheck size={14} strokeWidth={1.75} className="text-ink" aria-hidden="true" />
            <span>{soc2}</span>
            <span aria-hidden="true" className="text-slate-400">·</span>
            <span data-placeholder="">{iso}</span>
            <span className="ph-badge">Confirm ISO 27001</span>
          </p>
          <h1 className="mt-5 font-serif text-[2.4rem] leading-[1.04] tracking-tight text-ink sm:text-[3.2rem] lg:mt-3 lg:text-[2.75rem] xl:text-[3rem]">{HERO.headline}</h1>
          <p className="mx-auto mt-5 max-w-[900px] text-[16.5px] leading-relaxed text-ink-2 sm:text-[17px] lg:mt-3 lg:text-[16px] lg:leading-normal">{HERO.bridge}</p>
        </div>

        <div className="hero-video mx-auto mt-8 max-w-[1136px] sm:mt-10 lg:mt-5" data-hero-video>
          <HeroDemoVideo />
        </div>

        <ul className="mx-auto mt-10 grid max-w-[1136px] grid-cols-1 gap-x-8 gap-y-5 sm:mt-12 sm:grid-cols-2 lg:mt-5 lg:grid-cols-4 lg:gap-x-6" aria-label="The four parts">
          {PARTS.map((p) => (
            <li key={p.name} className="border-t border-slate-200 pt-4 text-left lg:pt-2.5">
              <p className="flex items-center gap-2 text-[15px] font-semibold text-ink">
                <PartIcon part={p.name} size={15} className="text-ink-2" />
                {p.name}
              </p>
              <p className="mt-1.5 text-[15.5px] leading-snug text-ink lg:mt-1 lg:text-[14px]">{p.line}</p>
            </li>
          ))}
        </ul>

        <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row lg:mt-5">
          <BriefingButton from="hero" className="h-12 w-full px-6 sm:w-auto">{CTA.primary}</BriefingButton>
          <WatchButton>{CTA.watch}</WatchButton>
        </div>
      </div>
    </section>
  );
}
