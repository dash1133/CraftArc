import { ShieldCheck } from "lucide-react";
import { HERO, PARTS } from "@/content/copy";
import { getSlot } from "@/content/imageSlots";
import HeroDemoVideo from "../visuals/HeroDemoVideo";
import HeroTestBeacon from "../visuals/HeroTestBeacon";
import { PART_ICON } from "../visuals/ui";

/** Sets one phrase of the headline in the brand blue (redesign of 2 Dec 2026). The words are unchanged. */
function highlight(text: string, phrase: string) {
  const i = text.indexOf(phrase);
  if (i < 0) return text;
  return <>{text.slice(0, i)}<span className="text-brand">{phrase}</span>{text.slice(i + phrase.length)}</>;
}

/** Sets the given phrases of the line under the headline in bold (issue 035, Dash, 10 Dec 2026: "wanted emphasis and
 *  not capitals, switch to bold - leaders you have and leaders you want"). The words themselves are unchanged. */
function emphasize(text: string, words: readonly string[]) {
  if (!words.length) return text;
  return text.split(new RegExp(`\\b(${words.join("|")})\\b`)).map((part, i) =>
    words.includes(part) ? <strong key={i} className="hero-em">{part}</strong> : part);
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
 *  a span marked data-hero-variant. The script in <head> (src/lib/heroTest.ts) picks one before the page paints, and
 *  globals.css hides the others. Since issue 038 the hero is dynamic: a returning visitor sees the next version on each
 *  visit. The short "bridge" version is set larger. Review mode names the version.
 *  Issue 036 (Dash, 11 Dec 2026): a third version, "develop", with Dash's headline "Develop the leaders you have into
 *  the leaders you want" and the line "Bridge the leadership gap efficiently through AI". Its line takes the short
 *  version's prominent style, and its longer headline is sized to stay on one line on desktop.
 *  Issue 033 (Jason's review, comment 2, after the light agentic theme design): the short version is set larger again,
 *  closer to the design's headline, with the design's tighter letter spacing. It still fits one line on desktop.
 *  Issue 040 (Dash, 30 Dec 2026: "can you push it to the wesite"): the hero plays the product film, made from Dash's
 *  script with a narrator's voice and his prototype's own conversations (docs/video/product_film). From issue 031 to
 *  039 it played the Assess step 1 film as a stand-in, whose still is still the poster.
 *  Issue 034 (Dash, 10 Dec 2026): no buttons in the hero ("remove the book discovery and watch 60s button"). Request
 *  Discovery Call stays in the header, and the film's own "Play with sound" opens it with sound. The line under the
 *  short headline is more prominent ("still a subtitle"), with "leaders you have" and "leaders you want" in bold
 *  (issue 035). The four parts are
 *  larger white cards ("Increase the size of the boxes and its prominence - feel lost near the video"), each with its
 *  number, name, icon and line. They still light up in turn, told apart by name and icon, never by hue. */
export default function HeroSection() {
  const story = getSlot("hero-video").film;
  return (
    <section id="top" className="relative border-b border-slate-200 bg-canvas">
      <div className="dot-grid pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,#000,transparent_85%)]" aria-hidden="true" />
      <div className="relative mx-auto max-w-[1200px] px-5 pb-12 pt-8 sm:px-8 lg:pb-6 lg:pt-5">
        <div className="mx-auto max-w-[1136px] text-center">
          {/* Issue 033 (Jason's review, comment 3): the security label stands out, in the brand blue. */}
          <p className="inline-flex items-center gap-2 rounded-lg bg-[#eaf0fd] px-3.5 py-1.5 text-[14px] font-semibold text-[#1a47b8] ring-1 ring-[#bcd0f7]" data-security="">
            <ShieldCheck size={16} strokeWidth={2} className="text-brand" aria-hidden="true" />
            <span>{HERO.security}</span>
          </p>
          <h1 className="hero-h1 mt-5 font-display text-[2.2rem] leading-[1.08] tracking-[-0.035em] text-ink sm:text-[2.9rem] lg:mt-3 lg:whitespace-nowrap lg:text-[2rem] xl:text-[2.375rem]">
            {HERO.variants.map((v) => (
              <span key={v.id} data-hero-variant={v.id}>{highlight(v.headline, v.highlight)}</span>
            ))}
          </h1>
          <p className="mx-auto mt-5 max-w-[880px] text-[16.5px] leading-relaxed text-ink-2 sm:text-[17px] lg:mt-3 lg:text-[16px] lg:leading-normal">
            {HERO.variants.map((v) => (
              <span key={v.id} data-hero-variant={v.id} className={v.id === "board" ? undefined : "hero-sub-short"}>{emphasize(v.bridge, v.emphasis)}</span>
            ))}
          </p>
          {HERO.variants.map((v) => (
            <span key={v.id} data-hero-variant={v.id} className="ph-badge mt-2">{`Headline test: the ${v.id[0].toUpperCase()}${v.id.slice(1)} version (add ${HERO.variants.filter((o) => o.id !== v.id).map((o) => `?hero=${o.id}`).join(" or ")} for another)`}</span>
          ))}
          <HeroTestBeacon />
        </div>

        <div className="hero-video mx-auto mt-8 max-w-[1136px] sm:mt-10 lg:mt-5" data-hero-video>
          <HeroDemoVideo src={story?.src} captionsSrc={story?.captions} videoPoster={story?.poster} label={story?.label} />
        </div>

        <ul className="hero-cycle mx-auto mt-10 grid max-w-[1136px] grid-cols-1 gap-4 sm:mt-12 sm:grid-cols-2 lg:mt-6 lg:grid-cols-4 lg:gap-6" aria-label="The four parts">
          {PARTS.map((p, i) => {
            const Icon = PART_ICON[p.name];
            return (
              <li key={p.name} className="cy-card text-left" style={{ "--i": i } as React.CSSProperties}>
                <p className="flex items-center text-[20px] font-bold text-ink lg:text-[21px]">
                  <span className="cy-dot" data-n={i + 1} aria-hidden="true" /><span className="cy-name font-display font-bold">{p.name}</span>
                  <Icon size={22} strokeWidth={1.75} className="cy-icon ml-auto" aria-hidden="true" />
                </p>
                <p className="mt-2.5 text-[15.5px] leading-snug text-[#3f4b63] lg:text-[15px]">{p.line}</p>
                {i < PARTS.length - 1 && <span className="cy-link" aria-hidden="true"><i /></span>}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
