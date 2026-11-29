"use client";

import { useEffect, useRef, useState } from "react";
import { HOW, type HowPart, type PartName } from "@/content/copy";
import { stepSlotId } from "@/content/imageSlots";
import ImageSlot from "../visuals/ImageSlot";
import { PART_CHIP, PartIcon } from "../visuals/ui";

// The unchanged footer links to these anchors (Review Cycle, Leadership Cockpit, Development Arc).
const FOOTER_ANCHOR: Partial<Record<PartName, string>> = { Assess: "review-cycle", Plan: "cockpit", Grow: "development-arc" };

/** 5. How it works: the four parts in hero order. Each opens with its name and hero line, then its numbered
 *  steps. On desktop a sticky panel beside the steps shows the image slot of the active step (it follows the
 *  step in view, the step clicked, or the panel's step buttons, which keyboard users reach by Tab).
 *  On phones each step shows its own slot under its text. */
export default function HowItWorksSection() {
  return (
    <section id="how" className="bg-white">
      <div className="mx-auto max-w-[1200px] px-5 py-20 sm:px-8 sm:py-28">
        <h2 className="font-serif text-[2.6rem] leading-none tracking-tight text-ink sm:text-6xl">{HOW.title}</h2>
        <nav aria-label={HOW.title} className="mt-8 flex flex-wrap gap-2">
          {HOW.parts.map((p) => (
            <a key={p.name} href={`#${p.anchor}`} data-part-link={p.name} className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[14px] font-semibold ring-1 ring-inset transition hover:bg-canvas ${PART_CHIP}`}>
              <PartIcon part={p.name} size={14} className="text-ink-2" />
              {p.name}
            </a>
          ))}
        </nav>
        <div className="mt-12 space-y-20 sm:mt-16 sm:space-y-28">
          {HOW.parts.map((p) => <PartBlock key={p.name} part={p} />)}
        </div>
      </div>
    </section>
  );
}

function PartBlock({ part }: { part: HowPart }) {
  const [active, setActive] = useState(0);
  const items = useRef<(HTMLLIElement | null)[]>([]);
  const heldUntil = useRef(0);
  const footerAnchor = FOOTER_ANCHOR[part.name];

  // A click wins over scrolling for a moment, so a late scroll update cannot undo it.
  const choose = (i: number) => { heldUntil.current = Date.now() + 1200; setActive(i); };

  // While scrolling, the active step is the last one whose top has passed the middle of the screen.
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      if (Date.now() < heldUntil.current) return;
      const line = window.innerHeight * 0.5;
      let next = 0;
      items.current.forEach((el, i) => { if (el && el.getBoundingClientRect().top <= line) next = i; });
      setActive(next);
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div id={part.anchor} data-part={part.name} data-active-step={stepSlotId(part.name, active + 1)} className="scroll-mt-24">
      {footerAnchor && <span id={footerAnchor} data-anchor aria-hidden="true" className="block" />}
      <header className="grid grid-cols-1 gap-3 border-t border-slate-200 pt-8 lg:grid-cols-12 lg:gap-10 lg:pt-10">
        <h3 className="flex items-center gap-3 font-serif text-[2.4rem] leading-none text-ink lg:col-span-4 lg:text-5xl">
          <span className="grid h-10 w-10 place-items-center rounded-full bg-white ring-1 ring-inset ring-slate-300 lg:h-11 lg:w-11">
            <PartIcon part={part.name} size={19} className="text-ink" />
          </span>
          {part.name}
        </h3>
        <p className="text-[19px] font-semibold leading-snug text-ink lg:col-span-8 lg:pt-1 lg:text-[23px]">{part.line}</p>
      </header>

      <div className="mt-8 grid grid-cols-1 gap-10 lg:mt-10 lg:grid-cols-12">
        <ol className="space-y-3 lg:col-span-6">
          {part.steps.map((s, i) => {
            const id = stepSlotId(part.name, i + 1);
            const on = active === i;
            return (
              <li
                key={id}
                id={id}
                data-step={id}
                data-index={i}
                ref={(el) => { items.current[i] = el; }}
                aria-current={on ? "step" : undefined}
                onClick={() => choose(i)}
                className={`relative scroll-mt-28 rounded-r-xl border-l-2 py-4 pl-12 pr-3 transition-colors lg:cursor-pointer border-slate-200 ${on ? "lg:border-ink lg:bg-canvas" : ""}`}
              >
                <span
                  className={`step-n absolute left-3 top-[1.15rem] grid h-6 w-6 place-items-center rounded-full text-[12px] font-semibold tabular ring-1 ring-inset transition-colors ${on ? "bg-white text-ink ring-slate-300 lg:bg-ink lg:text-white lg:ring-ink" : "bg-white text-ink ring-slate-300"}`}
                  data-n={i + 1}
                  aria-hidden="true"
                />
                <p className={`text-[15.5px] leading-relaxed text-ink-2 transition-colors ${on ? "lg:text-ink" : "lg:text-slate-500"}`}>
                  <strong className="font-semibold text-ink">{s.title}</strong>{" "}{s.body}
                </p>
                <div className="mt-4 lg:hidden">
                  <ImageSlot id={id} />
                </div>
              </li>
            );
          })}
        </ol>

        <div className="hidden lg:col-span-6 lg:block">
          <div className="sticky top-24" data-panel={part.name}>
            <div className="grid">
              {part.steps.map((s, i) => {
                const on = active === i;
                return (
                  <div
                    key={s.title}
                    data-panel-slot={stepSlotId(part.name, i + 1)}
                    data-active={on ? "true" : "false"}
                    aria-hidden={on ? undefined : true}
                    className={`[grid-area:1/1] transition-opacity duration-500 ${on ? "opacity-100" : "pointer-events-none opacity-0"}`}
                  >
                    <ImageSlot id={stepSlotId(part.name, i + 1)} className="shadow-[0_24px_60px_-28px_rgba(15,23,42,0.35)]" />
                  </div>
                );
              })}
            </div>
            <div className="mt-4 flex items-center gap-1.5">
              {part.steps.map((s, i) => (
                <button
                  key={s.title}
                  type="button"
                  aria-label={s.title}
                  aria-current={active === i ? "step" : undefined}
                  onClick={() => choose(i)}
                  className={`h-1.5 rounded-full transition-all ${active === i ? "w-8 bg-ink" : "w-3 bg-slate-200 hover:bg-slate-300"}`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
