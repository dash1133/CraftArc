import { ArrowRight, ShieldCheck } from "lucide-react";
import { CTA, HERO, PARTS } from "@/content/copy";
import { getSlot } from "@/content/imageSlots";
import { BriefingButton } from "../BriefingModal";
import HeroDemoVideo from "../visuals/HeroDemoVideo";
import HeroTestBeacon from "../visuals/HeroTestBeacon";
import WatchButton from "./WatchButton";

/** Sets one phrase of the headline in the brand blue (redesign of 2 Dec 2026). The words are unchanged. */
function highlight(text: string, phrase: string) {
  const i = text.indexOf(phrase);
  if (i < 0) return text;
  return <>{text.slice(0, i)}<span className="text-brand">{phrase}</span>{text.slice(i + phrase.length)}</>;
}

/** 1. Hero, top to bottom (Dash, 29 Nov 2026: "The video is central to the page", just below the bridge line): the
 *  security labels, the headline, the bridge line, the 16:9 video, the four parts, then the two buttons. Phones keep
 *  the same order. Dash, 1 Dec 2026: on desktop all of it fits the first screen (the video takes the height left,
 *  .hero-video in globals.css). Redesign of 2 Dec 2026: a real product screen as the poster, the four parts as a small
 *  animated cycle of steps 1 to 4, and a blue primary button. Light agentic theme (5 Dec 2026): the same order in the
 *  design's look (the bold part names light up in turn, larger buttons). Its two-line headline is not used: Dash, 5 Dec
 *  2026, kept the rule that the whole hero fits the first screen with the headline on one line. The redesign's two-column hero is not used, because it
 *  would move the video beside the text instead of under the bridge line. On desktop the headline stays on one line
 *  (Dash, 1 Dec 2026), so its size is set to fit the content width.
 *  Headline test (Dash, 10 Dec 2026): the headline and the line under it hold both versions in HERO.variants, each in
 *  a span marked data-hero-variant. The script in <head> (src/lib/heroTest.ts) picks one per visitor before the page
 *  paints, and globals.css hides the other. The short "bridge" version is set larger. Review mode names the version.
 *  Until the 60-second film is ready, "Watch the 60s Story" plays the Assess step 1 film, which runs 60 seconds and
 *  whose still is already the poster (issue 031, from the reader review of 10 Dec 2026). */
export default function HeroSection() {
  const [soc2, iso] = HERO.security;
  const story = getSlot("how-assess-1").film;
  return (
    <section id="top" className="relative border-b border-slate-200 bg-canvas">
      <div className="dot-grid pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,#000,transparent_85%)]" aria-hidden="true" />
      <div className="relative mx-auto max-w-[1200px] px-5 pb-12 pt-8 sm:px-8 lg:pb-6 lg:pt-5">
        <div className="mx-auto max-w-[1136px] text-center">
          <p className="inline-flex items-center gap-2 rounded-lg bg-white px-3 py-1 text-[13px] font-medium text-ink-2 ring-1 ring-slate-200">
            <ShieldCheck size={14} strokeWidth={1.75} className="text-brand" aria-hidden="true" />
            <span>{soc2}</span>
            <span aria-hidden="true" className="text-slate-400">·</span>
            <span data-placeholder="">{iso}</span>
            <span className="ph-badge">Confirm ISO 27001</span>
          </p>
          <h1 className="mt-5 font-display text-[2.2rem] leading-[1.08] text-ink sm:text-[2.9rem] lg:mt-3 lg:whitespace-nowrap lg:text-[2rem] xl:text-[2.375rem]">
            {HERO.variants.map((v) => (
              <span key={v.id} data-hero-variant={v.id} className={v.id === "bridge" ? "hero-lead-short" : undefined}>{highlight(v.headline, v.highlight)}</span>
            ))}
          </h1>
          <p className="mx-auto mt-5 max-w-[880px] text-[16.5px] leading-relaxed text-ink-2 sm:text-[17px] lg:mt-3 lg:text-[16px] lg:leading-normal">
            {HERO.variants.map((v) => (
              <span key={v.id} data-hero-variant={v.id} className={v.id === "bridge" ? "hero-sub-short" : undefined}>{v.bridge}</span>
            ))}
          </p>
          {HERO.variants.map((v) => (
            <span key={v.id} data-hero-variant={v.id} className="ph-badge mt-2">{`Headline test: the ${v.id === "bridge" ? "Bridge" : "Board"} version (add ?hero=${v.id === "bridge" ? "board" : "bridge"} for the other)`}</span>
          ))}
          <HeroTestBeacon />
        </div>

        <div className="hero-video mx-auto mt-8 max-w-[1136px] sm:mt-10 lg:mt-5" data-hero-video>
          <HeroDemoVideo src={story?.src} captionsSrc={story?.captions} videoPoster={story?.poster} interim />
        </div>

        <ul className="hero-cycle mx-auto mt-10 grid max-w-[1136px] grid-cols-1 gap-x-6 gap-y-5 sm:mt-12 sm:grid-cols-2 lg:mt-5 lg:grid-cols-4" aria-label="The four parts">
          <span className="cy-track" aria-hidden="true"><i /></span>
          {PARTS.map((p, i) => (
            <li key={p.name} className="text-left" style={{ "--i": i } as React.CSSProperties}>
              <p className="flex items-center text-[17px] font-bold text-ink lg:text-[16px]">
                <span className="cy-dot" data-n={i + 1} aria-hidden="true" /><span className="cy-name relative z-[1] bg-canvas pl-3 pr-3 font-display font-bold">{p.name}</span>
              </p>
              <p className="mt-1.5 pr-3 text-[15px] leading-snug text-[#55617a] lg:mt-1 lg:text-[13.5px]">{p.line}</p>
            </li>
          ))}
        </ul>

        <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row lg:mt-5">
          <BriefingButton from="hero" variant="brand" className="h-[52px] w-full gap-2.5 px-7 text-[16px] shadow-[0_12px_28px_-12px_rgba(36,93,229,0.7)] sm:w-auto">{CTA.primary}<ArrowRight size={17} strokeWidth={2} aria-hidden="true" /></BriefingButton>
          <WatchButton>{CTA.watch}</WatchButton>
        </div>
      </div>
    </section>
  );
}
