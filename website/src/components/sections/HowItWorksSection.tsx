"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import { HOW, type HowPart, type PartName } from "@/content/copy";
import { stepSlotId, getSlot } from "@/content/imageSlots";
import ImageSlot from "../visuals/ImageSlot";
import StepVisual from "../visuals/StepVisual";
import { PART_CHIP, PartIcon } from "../visuals/ui";

// The unchanged footer links to these anchors (Review Cycle, Leadership Cockpit, Development Arc).
const FOOTER_ANCHOR: Partial<Record<PartName, string>> = { Assess: "review-cycle", Plan: "cockpit", Grow: "development-arc" };

/** 5. How it works: the four parts in hero order, stacked, each a two-part panel (Dash, 29 Nov 2026). Each part opens
 *  with its name and hero line. On desktop its numbered step titles sit on the left, one of them active, and the
 *  active step's image sits on the right with the step's text under it as its caption. On phones the steps are one
 *  column, and the active step's image and text open under its title. */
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
        <div className="mt-10 space-y-8 sm:mt-14 sm:space-y-12">
          {HOW.parts.map((p) => <PartPanel key={p.name} part={p} />)}
        </div>
      </div>
    </section>
  );
}

/** One part. The step titles are buttons that each show their own step (aria-expanded and aria-controls), so on a
 *  phone they read as an accordion with one step open, and on desktop as a list beside its picture. Up and Down
 *  (and Home and End) move between the titles. Step 1 is open at first. Every step's image slot and text stay in the
 *  page when they are not shown, so the copy lint and the image registry see all 21 steps. */
function PartPanel({ part }: { part: HowPart }) {
  const [active, setActive] = useState(0);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const keepInView = useRef(-1);
  const n = part.steps.length;
  const footerAnchor = FOOTER_ANCHOR[part.name];

  const select = (i: number, focus = false) => {
    keepInView.current = i;
    setActive(i);
    if (focus) buttons.current[i]?.focus();
  };

  // On a phone, opening a step closes the one above it, which can lift the chosen title under the sticky header.
  useEffect(() => {
    if (keepInView.current !== active) return;
    keepInView.current = -1;
    const b = buttons.current[active];
    if (!b || window.matchMedia("(min-width: 1024px)").matches) return;
    const top = b.getBoundingClientRect().top;
    if (top < 72) window.scrollBy({ top: top - 80 });
  }, [active]);

  const onKeyDown = (e: React.KeyboardEvent, i: number) => {
    let next = -1;
    if (e.key === "ArrowDown") next = (i + 1) % n;
    if (e.key === "ArrowUp") next = (i - 1 + n) % n;
    if (e.key === "Home") next = 0;
    if (e.key === "End") next = n - 1;
    if (next < 0) return;
    e.preventDefault();
    select(next, true);
  };

  return (
    <div id={part.anchor} data-part={part.name} data-active-step={stepSlotId(part.name, active + 1)} className="scroll-mt-24 rounded-3xl bg-canvas p-5 ring-1 ring-inset ring-slate-200 sm:p-8 lg:p-10">
      {footerAnchor && <span id={footerAnchor} data-anchor aria-hidden="true" className="block" />}
      {/* Dash, 1 Dec 2026: the part's line is its subtitle, one line under the name in a smaller font. */}
      <header>
        <h3 className="flex items-center gap-3 font-serif text-[2.3rem] leading-none text-ink lg:text-[2.9rem]">
          <span className="grid h-10 w-10 place-items-center rounded-full bg-white ring-1 ring-inset ring-slate-300 lg:h-11 lg:w-11">
            <PartIcon part={part.name} size={19} className="text-ink" />
          </span>
          {part.name}
        </h3>
        <p className="mt-2 text-[16px] font-medium leading-snug text-ink-2 sm:pl-[52px] lg:mt-2.5 lg:pl-14 lg:text-[17px]">{part.line}</p>
      </header>

      <div className="how-steps mt-6 lg:mt-9" style={{ "--n": n } as React.CSSProperties} data-steps>
        {part.steps.map((s, i) => {
          const id = stepSlotId(part.name, i + 1);
          const on = active === i;
          return (
            <Fragment key={id}>
              <h4 className="how-title" style={{ "--row": i + 1 } as React.CSSProperties}>
                <button
                  ref={(el) => { buttons.current[i] = el; }}
                  type="button"
                  id={`${id}-title`}
                  data-step={id}
                  data-index={i}
                  aria-expanded={on}
                  aria-controls={`${id}-panel`}
                  onClick={() => select(i)}
                  onKeyDown={(e) => onKeyDown(e, i)}
                  className={`group flex w-full items-start gap-3.5 rounded-xl px-3 py-3 text-left transition sm:px-4 ${on ? "bg-white shadow-[0_1px_2px_rgba(15,23,42,0.06),0_8px_20px_-14px_rgba(15,23,42,0.3)] ring-1 ring-inset ring-slate-300" : "hover:bg-white/70"}`}
                >
                  <span
                    className={`step-n mt-px grid h-7 w-7 shrink-0 place-items-center rounded-full text-[13px] font-semibold tabular ring-1 ring-inset transition ${on ? "bg-ink text-white ring-ink" : "bg-white text-ink-2 ring-slate-300 group-hover:text-ink"}`}
                    data-n={i + 1}
                    aria-hidden="true"
                  />
                  <span className={`text-[15.5px] font-semibold leading-snug transition sm:text-[16px] ${on ? "text-ink" : "text-ink-2 group-hover:text-ink"}`}>{s.title}</span>
                </button>
              </h4>
              <div
                id={`${id}-panel`}
                role="region"
                aria-labelledby={`${id}-title`}
                data-step-panel={id}
                data-active={on ? "true" : "false"}
                className="how-panel"
              >
                <figure className="m-0">
                  <ImageSlot id={id} className="shadow-[0_24px_60px_-30px_rgba(15,23,42,0.35)]" visual={getSlot(id).visual ? <StepVisual id={id} label={getSlot(id).alt ?? ""} /> : undefined} />
                  <figcaption className="mt-4 text-[15px] leading-relaxed text-ink-2 sm:text-[15.5px] lg:mt-5">{s.body}</figcaption>
                </figure>
              </div>
            </Fragment>
          );
        })}
      </div>
    </div>
  );
}
