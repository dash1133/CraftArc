"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import { HOW, type HowPart, type PartName } from "@/content/copy";
import { stepSlotId, getSlot } from "@/content/imageSlots";
import ImageSlot from "../visuals/ImageSlot";
import StepVisual from "../visuals/StepVisual";
import { PartIcon } from "../visuals/ui";

// The unchanged footer links to these anchors (Review Cycle, Leadership Cockpit, Development Arc).
const FOOTER_ANCHOR: Partial<Record<PartName, string>> = { Assess: "review-cycle", Plan: "cockpit", Grow: "development-arc" };

/** 5. How it works: the four parts in hero order. Dash, 29 Nov 2026: each part is a two-part panel, its numbered step
 *  titles on the left (one active) and the active step's image on the right with the step's text under it as its
 *  caption. On phones the active step opens under its title. Redesign of 2 Dec 2026: the parts are tabs (01 Define to
 *  04 Grow, numbers from CSS) beside the heading, one part shows at a time, and each step shows where it sits in its
 *  part ("Step 1 of 6", from CSS) with a segmented bar. The hidden parts stay in the HTML, so the copy lint and the
 *  image registry still see all 21 steps. A link to a part or to one of the footer's anchors (#review-cycle,
 *  #cockpit, #development-arc) opens that part's tab. */
export default function HowItWorksSection() {
  const [part, setPart] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const n = HOW.parts.length;

  // Open the tab a link points to (on arrival and on every hash change), then bring the section into view.
  useEffect(() => {
    const sync = () => {
      const hash = decodeURIComponent(window.location.hash.slice(1));
      const i = HOW.parts.findIndex((p) => p.anchor === hash || FOOTER_ANCHOR[p.name] === hash);
      if (i < 0) return;
      setPart(i);
      window.setTimeout(() => document.getElementById("how")?.scrollIntoView({ block: "start" }), 40);
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  const onKey = (e: React.KeyboardEvent, i: number) => {
    let next = -1;
    if (e.key === "ArrowRight") next = (i + 1) % n;
    if (e.key === "ArrowLeft") next = (i - 1 + n) % n;
    if (e.key === "Home") next = 0;
    if (e.key === "End") next = n - 1;
    if (next >= 0) { e.preventDefault(); setPart(next); tabs.current[next]?.focus(); }
  };

  return (
    <section id="how" className="bg-white">
      <div className="mx-auto max-w-[1200px] px-5 py-14 sm:px-8 lg:py-16">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between lg:gap-8">
          <h2 className="font-display text-[2.3rem] leading-none text-ink sm:text-[2.75rem]">{HOW.title}</h2>
          <div role="tablist" aria-label={HOW.title} className="grid grid-cols-4 gap-1 rounded-lg bg-white p-1 ring-1 ring-slate-200 sm:inline-flex sm:self-start lg:self-auto">
            {HOW.parts.map((p, i) => {
              const on = part === i;
              return (
                <button
                  key={p.name}
                  ref={(el) => { tabs.current[i] = el; }}
                  id={`tab-${p.anchor}`}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  aria-controls={p.anchor}
                  tabIndex={on ? 0 : -1}
                  data-part-link={p.name}
                  onClick={() => setPart(i)}
                  onKeyDown={(e) => onKey(e, i)}
                  className={`flex flex-col items-center gap-0.5 rounded-md px-2 py-2 text-[13.5px] font-semibold leading-tight transition sm:flex-row sm:gap-2 sm:px-4 sm:py-2.5 sm:text-[14.5px] ${on ? "bg-ink text-white shadow-sm" : "text-ink-2 hover:bg-canvas hover:text-ink"}`}
                >
                  <span className={`how-tab-n text-[11px] font-bold tracking-[0.08em] ${on ? "text-white/70" : "text-slate-400"}`} data-n={`0${i + 1}`} aria-hidden="true" />
                  <PartIcon part={p.name} size={14} className={`hidden sm:block ${on ? "text-white" : "text-ink-2"}`} />
                  {p.name}
                </button>
              );
            })}
          </div>
        </div>
        <div className="mt-6 sm:mt-8">
          {HOW.parts.map((p, i) => <PartPanel key={p.name} part={p} shown={part === i} />)}
        </div>
      </div>
    </section>
  );
}

/** One part. The step titles are buttons that each show their own step (aria-expanded and aria-controls), so on a
 *  phone they read as an accordion with one step open, and on desktop as a list beside its picture. Up and Down
 *  (and Home and End) move between the titles. Step 1 is open at first. Every step's image slot and text stay in the
 *  page when they are not shown, so the copy lint and the image registry see all 21 steps. */
function PartPanel({ part, shown }: { part: HowPart; shown: boolean }) {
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
    <div id={part.anchor} role="tabpanel" aria-labelledby={`tab-${part.anchor}`} hidden={!shown} data-part={part.name} data-active-step={stepSlotId(part.name, active + 1)} className="rounded-lg bg-canvas p-5 ring-1 ring-inset ring-slate-200 sm:p-7 lg:p-8">
      {footerAnchor && <span id={footerAnchor} data-anchor aria-hidden="true" className="block" />}
      {/* Dash, 1 Dec 2026: the part's line is its subtitle, one line under the name in a smaller font. */}
      <header>
        <h3 className="flex items-center gap-3 font-display text-[1.9rem] leading-none text-ink lg:text-[2.2rem]">
          <span className="grid h-10 w-10 place-items-center rounded-lg bg-white ring-1 ring-inset ring-slate-300">
            <PartIcon part={part.name} size={19} className="text-ink" />
          </span>
          {part.name}
        </h3>
        <p className="mt-2 text-[16px] font-medium leading-snug text-ink-2 sm:pl-[52px] lg:text-[17px]">{part.line}</p>
      </header>

      <div className="how-steps mt-6 lg:mt-7" style={{ "--n": n } as React.CSSProperties} data-steps>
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
                  className={`group flex w-full items-start gap-3.5 rounded-lg px-3 py-3 text-left transition sm:px-4 ${on ? "bg-white shadow-[0_1px_2px_rgba(15,23,42,0.06),0_8px_20px_-14px_rgba(15,23,42,0.3)] ring-1 ring-inset ring-slate-300" : "hover:bg-white/70"}`}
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
                <div className="how-pos mb-3 flex items-center gap-3" aria-hidden="true">
                  <span className="how-pos-label shrink-0 text-[11.5px] font-bold uppercase tracking-[0.1em] text-brand" data-part-name={part.name} data-step={i + 1} data-n={n} />
                  <span className="flex flex-1 gap-1">
                    {part.steps.map((_, k) => <i key={k} className={`h-1 flex-1 rounded-sm ${k <= i ? "bg-brand" : "bg-slate-200"}`} />)}
                  </span>
                </div>
                <figure className="m-0">
                  <div className="how-frame">
                    <ImageSlot id={id} className="shadow-[0_24px_60px_-30px_rgba(15,23,42,0.35)]" visual={getSlot(id).visual ? <StepVisual id={id} label={getSlot(id).alt ?? ""} /> : undefined} />
                  </div>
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
