"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import { HOW, type HowPart, type PartName } from "@/content/copy";
import { stepSlotId, getSlot } from "@/content/imageSlots";
import ImageSlot from "../visuals/ImageSlot";
import StepVisual from "../visuals/StepVisual";
import StepFilm from "../visuals/StepFilm";
import { PartIcon } from "../visuals/ui";

// Older links land on these anchors (the footer's Review Cycle, Leadership Cockpit and Development Arc until issue 032).
/** A step slot's picture: its product film (Assess step 1, the pilot of 6 Dec 2026) or its live product view. */
function slotVisual(id: ReturnType<typeof stepSlotId>) {
  const slot = getSlot(id);
  if (slot.visual === "film" && slot.film) return <StepFilm film={slot.film} label={slot.alt ?? ""} />;
  return slot.visual ? <StepVisual id={id} label={slot.alt ?? ""} /> : undefined;
}

const FOOTER_ANCHOR: Partial<Record<PartName, string>> = { Assess: "review-cycle", Plan: "cockpit", Grow: "development-arc" };

/** 5. How it works: the four parts in hero order. Dash, 29 Nov 2026: each part is a two-part panel, its numbered step
 *  titles on the left (one active) and the active step's image on the right with the step's text under it as its
 *  caption (above it since issue 037). On phones the active step opens under its title. Redesign of 2 Dec 2026: the parts are tabs (01 Define to
 *  04 Grow, numbers from CSS) beside the heading, one part shows at a time, and each step shows where it sits in its
 *  part ("Step 1 of 6", from CSS) with a segmented bar. The hidden parts stay in the HTML, so the copy lint and the
 *  image registry still see all 21 steps. A link to a part or to one of the footer's anchors (#review-cycle,
 *  #cockpit, #development-arc) opens that part's tab. Light agentic theme (5 Dec 2026): the heading above four part
 *  cards (number, name and hero line, the selected one in navy with an orange edge), a wider panel, the step's place
 *  ("Define · Step 1 of 6") and its bar above the step titles, and the titles as boxed buttons. Option C (issue 037,
 *  Dash, 11 Dec 2026): the active step's title and text sit in a navy band joined to the top of its film, one card,
 *  and the list of titles stays on the left. */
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
      <div className="mx-auto max-w-[1360px] px-5 py-16 sm:px-8 lg:py-[104px]">
        <div className="flex flex-col gap-7">
          <h2 className="font-display text-[2.3rem] leading-[1.12] text-ink sm:text-[2.75rem]">{HOW.title}</h2>
          <div role="tablist" aria-label={HOW.title} className="grid grid-cols-2 gap-2.5 lg:grid-cols-4 lg:gap-3">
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
                  className={`relative flex min-w-0 flex-col gap-2 overflow-hidden rounded-[14px] border px-4 pb-4 pt-3.5 text-left transition sm:px-5 sm:pb-5 sm:pt-[18px] ${on ? "border-ink bg-ink text-white shadow-[0_18px_36px_-22px_rgba(24,42,79,0.7)]" : "border-[#dce4f3] bg-white text-ink hover:border-[#c9d6f2]"}`}
                >
                  <span className="flex items-center gap-2.5">
                    <span className={`how-tab-n grid h-[30px] w-[30px] shrink-0 place-items-center rounded-lg text-[13px] font-bold ${on ? "bg-accent text-white" : "bg-[#eaf0fd] text-brand"}`} data-n={`0${i + 1}`} aria-hidden="true" />
                    <span data-part-name className="font-display text-[18px] font-bold leading-tight sm:text-[20px]">{p.name}</span>
                    <PartIcon part={p.name} size={15} className={`ml-auto shrink-0 ${on ? "text-white/70" : "text-[#93a3c4]"}`} />
                  </span>
                  <span data-part-line className={`text-[13px] leading-[1.45] sm:text-[14px] ${on ? "text-[#c9d3e8]" : "text-[#55617a]"}`}>{p.line}</span>
                  <span aria-hidden="true" className={`absolute inset-x-0 bottom-0 h-[3px] origin-left bg-accent transition-transform duration-300 ${on ? "scale-x-100" : "scale-x-0"}`} />
                </button>
              );
            })}
          </div>
        </div>
        <div className="mt-5 sm:mt-7">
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
    <div id={part.anchor} role="tabpanel" aria-labelledby={`tab-${part.anchor}`} hidden={!shown} data-part={part.name} data-active-step={stepSlotId(part.name, active + 1)} className="rounded-[24px] border border-[#e4e9f2] bg-canvas p-4 sm:p-7 lg:p-9">
      {footerAnchor && <span id={footerAnchor} data-anchor aria-hidden="true" className="block" />}
      {/* The part's name and hero line sit on its tab (Dash, 1 Dec 2026: the line one line under the name, smaller).
          The heading is for screen readers, so each part keeps its own heading. */}
      <h3 className="sr-only">{part.name}</h3>

      <div className="how-steps" style={{ "--n": n } as React.CSSProperties} data-steps>
        {/* Where the active step sits in its part, above the titles: "Define · Step 1 of 6" (from CSS) and a bar. */}
        <div className="how-pos flex flex-col gap-2 pb-2.5" aria-hidden="true">
          <span className="how-pos-label text-[12px] font-bold uppercase tracking-[0.08em] text-[#b4530a]" data-part-name={part.name} data-step={active + 1} data-n={n} />
          <span className="flex gap-1">
            {part.steps.map((_, k) => <i key={k} className={`h-1 flex-1 rounded ${k <= active ? "bg-brand" : "bg-[#dce4f3]"}`} />)}
          </span>
        </div>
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
                  className={`group flex min-h-[60px] w-full items-center gap-3.5 rounded-[14px] border px-3.5 py-2.5 text-left transition sm:px-4 ${on ? "border-brand bg-[#eaf0fd]" : "border-[#e4e9f2] bg-white hover:border-[#c9d6f2]"}`}
                >
                  <span
                    className={`step-n grid h-[34px] w-[34px] shrink-0 place-items-center rounded-[10px] text-[14px] font-bold tabular transition ${on ? "bg-brand text-white" : "bg-[#f2f5fb] text-[#45526e]"}`}
                    data-n={i + 1}
                    aria-hidden="true"
                  />
                  <span className={`text-[15px] leading-[1.35] transition ${on ? "font-semibold text-ink" : "font-medium text-[#3b4866] group-hover:text-ink"}`}>{s.title}</span>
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
                {/* Option C (issue 037, Dash, 11 Dec 2026): the step's title and text in a navy band joined to the top of
                    its film, one card. The band repeats the title for sighted readers only, because the panel is
                    already labelled by its title button. On a phone the title button sits right above, so the band
                    shows the text alone (CSS). */}
                <figure className="how-card">
                  <figcaption className="how-band">
                    <p className="how-band-title font-display" aria-hidden="true">{s.title}</p>
                    <p className="how-band-text" data-step-text="">{s.body}</p>
                  </figcaption>
                  <div className="how-frame">
                    <ImageSlot id={id} className={getSlot(id).visual === "film" ? "" : "shadow-[0_24px_60px_-30px_rgba(24,42,79,0.4)]"} visual={slotVisual(id)} />
                  </div>
                </figure>
              </div>
            </Fragment>
          );
        })}
      </div>
    </div>
  );
}
