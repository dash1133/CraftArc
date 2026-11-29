import { ShieldCheck } from "lucide-react";
import { CTA, HERO, PARTS } from "@/content/copy";
import { BriefingButton } from "../BriefingModal";
import HeroDemoVideo from "../visuals/HeroDemoVideo";
import { PartIcon } from "../visuals/ui";
import WatchButton from "./WatchButton";

/** 1. Hero: security labels, the headline, the bridge line into the four parts, two buttons, the video slot. */
export default function HeroSection() {
  const [soc2, iso] = HERO.security;
  return (
    <section id="top" className="border-b border-slate-200 bg-gradient-to-b from-canvas via-white to-white">
      <div className="mx-auto max-w-[1200px] px-5 pb-16 pt-12 sm:px-8 sm:pb-24 sm:pt-16">
        <div className="mx-auto max-w-[920px] text-center">
          <p className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1 text-[13px] font-medium text-ink-2 ring-1 ring-slate-200">
            <ShieldCheck size={14} strokeWidth={1.75} className="text-ink" aria-hidden="true" />
            <span>{soc2}</span>
            <span aria-hidden="true" className="text-slate-400">·</span>
            <span data-placeholder="">{iso}</span>
            <span className="ph-badge">Confirm ISO 27001</span>
          </p>
          <h1 className="mt-6 font-serif text-[2.55rem] leading-[1.04] tracking-tight text-ink sm:text-6xl lg:text-[4.35rem]">{HERO.headline}</h1>
          <p className="mx-auto mt-6 max-w-[760px] text-[17px] leading-relaxed text-ink-2 sm:text-[19px]">{HERO.bridge}</p>
        </div>

        <ul className="mx-auto mt-9 grid max-w-[1080px] grid-cols-1 gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-4" aria-label="The four parts">
          {PARTS.map((p) => (
            <li key={p.name} className="border-t border-slate-200 pt-4 text-left">
              <p className="flex items-center gap-2 text-[15px] font-semibold text-ink">
                <PartIcon part={p.name} size={15} className="text-ink-2" />
                {p.name}
              </p>
              <p className="mt-1.5 text-[15.5px] leading-snug text-ink">{p.line}</p>
            </li>
          ))}
        </ul>

        <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <BriefingButton from="hero" className="h-12 w-full px-6 sm:w-auto">{CTA.primary}</BriefingButton>
          <WatchButton>{CTA.watch}</WatchButton>
        </div>

        <div className="mx-auto mt-14 max-w-[1040px] sm:mt-16">
          <HeroDemoVideo />
        </div>
      </div>
    </section>
  );
}
