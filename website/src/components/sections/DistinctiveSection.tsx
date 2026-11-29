"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { DISTINCTIVE, type Box, type UseCaseTab } from "@/content/copy";
import { TagChip } from "../visuals/ui";

/** Splits a solution into its first sentence (set in bold) and the rest. The words are unchanged. */
function lead(text: string): [string, string] {
  const i = text.indexOf(". ");
  return i < 0 ? [text, ""] : [text.slice(0, i + 1), text.slice(i + 2)];
}

/** 3. What makes us distinctive: four use-case tabs. In each tab the boxes are a horizontal slider, one slide per
 *  box. Each slide leads with its outcome, numbered by its place in the tab, and every pain and solution pair of
 *  that box sits under it (the pain quieter, the solution stronger, with its part tag as a small corner label).
 *  Dash, 29 Nov 2026: "number the outcomes and keep a slider, so there is one slide per outcome". This replaces the
 *  final copy's layout note that each box "closes with one outcome". */
export default function DistinctiveSection() {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const n = DISTINCTIVE.tabs.length;

  const onKey = (e: React.KeyboardEvent, i: number) => {
    let next = -1;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (i + 1) % n;
    if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (i - 1 + n) % n;
    if (e.key === "Home") next = 0;
    if (e.key === "End") next = n - 1;
    if (next >= 0) { e.preventDefault(); setActive(next); tabs.current[next]?.focus(); }
  };

  return (
    <section id="distinctive" className="border-y border-slate-200 bg-canvas">
      <div className="mx-auto max-w-[1200px] px-5 py-16 sm:px-8 sm:py-24">
        <h2 className="font-serif text-[2.6rem] leading-none tracking-tight text-ink sm:text-6xl">{DISTINCTIVE.title}</h2>

        <div
          role="tablist"
          aria-label={DISTINCTIVE.title}
          className="mt-9 grid grid-cols-2 gap-1 rounded-2xl bg-white p-1 ring-1 ring-slate-200 sm:inline-flex sm:rounded-full"
        >
          {DISTINCTIVE.tabs.map((t, i) => {
            const on = active === i;
            return (
              <button
                key={t.id}
                ref={(el) => { tabs.current[i] = el; }}
                id={`tab-${t.id}`}
                type="button"
                role="tab"
                aria-selected={on}
                aria-controls={`panel-${t.id}`}
                tabIndex={on ? 0 : -1}
                onClick={() => setActive(i)}
                onKeyDown={(e) => onKey(e, i)}
                className={`rounded-xl px-4 py-2.5 text-[14.5px] font-semibold leading-tight transition sm:rounded-full sm:px-5 ${on ? "bg-ink text-white shadow-sm" : "text-ink-2 hover:bg-canvas hover:text-ink"}`}
              >
                {t.name}
                {t.status === "draft" && <span className="ph-badge ml-2 align-middle">Draft</span>}
              </button>
            );
          })}
        </div>

        {DISTINCTIVE.tabs.map((t, i) => (
          <div
            key={t.id}
            id={`panel-${t.id}`}
            role="tabpanel"
            aria-labelledby={`tab-${t.id}`}
            hidden={active !== i}
            data-tab={t.id}
            data-placeholder={t.reviewNote ? "" : undefined}
            className="mt-2"
          >
            {t.reviewNote && <p className="mt-5"><span className="ph-badge">{t.reviewNote}</span></p>}
            <OutcomeSlider tab={t} shown={active === i} />
          </div>
        ))}
      </div>
    </section>
  );
}

/** One tab's boxes as a slider: native horizontal scroll with snap points (touch swipe works as is), previous and
 *  next buttons, a position count, Left and Right arrow keys while the track has focus. The next slide peeks in at
 *  the edge. Showing the tab again starts it at slide 1. The numbers come from CSS (data-n, data-pos), so the copy
 *  itself carries no numbers. */
function OutcomeSlider({ tab, shown }: { tab: UseCaseTab; shown: boolean }) {
  const track = useRef<HTMLOListElement>(null);
  const frame = useRef(0);
  // While a button or key scroll is running, scroll positions on the way do not change the count.
  const heading = useRef<{ to: number; until: number } | null>(null);
  const [index, setIndex] = useState(0);
  // The track takes the height of the slide in view, so a short slide leaves no empty band under it.
  const [height, setHeight] = useState<number | undefined>(undefined);
  const current = useRef(0);
  const count = tab.boxes.length;
  const trackId = `outcomes-${tab.id}`;

  const slides = () => Array.from(track.current?.children ?? []) as HTMLElement[];

  const fit = useCallback(() => {
    const el = track.current;
    const s = Array.from(el?.children ?? []) as HTMLElement[];
    const slide = s[current.current];
    if (!el || !slide || !slide.offsetHeight) return;
    const cs = getComputedStyle(el);
    setHeight(slide.offsetHeight + parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom));
  }, []);

  useEffect(() => { current.current = index; fit(); }, [index, fit]);

  useEffect(() => {
    const el = track.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => fit());
    Array.from(el.children).forEach((c) => ro.observe(c));
    return () => ro.disconnect();
  }, [fit]);

  const go = useCallback((to: number) => {
    const el = track.current;
    const s = Array.from(el?.children ?? []) as HTMLElement[];
    if (!el || !s.length) return;
    const next = Math.max(0, Math.min(count - 1, to));
    heading.current = { to: next, until: Date.now() + 900 };
    setIndex(next);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left: s[next].offsetLeft - s[0].offsetLeft, behavior: reduce ? "auto" : "smooth" });
  }, [count]);

  useEffect(() => {
    if (!shown) return;
    heading.current = null;
    if (track.current) track.current.scrollLeft = 0;
    current.current = 0;
    setIndex(0);
    fit();
  }, [shown, fit]);

  useEffect(() => () => { if (frame.current) cancelAnimationFrame(frame.current); }, []);

  const onScroll = () => {
    if (frame.current) return;
    frame.current = requestAnimationFrame(() => {
      frame.current = 0;
      const el = track.current;
      const s = slides();
      if (!el || s.length < 2) return;
      const step = s[1].offsetLeft - s[0].offsetLeft;
      const at = Math.max(0, Math.min(count - 1, Math.round(el.scrollLeft / step)));
      const h = heading.current;
      if (h) {
        if (at !== h.to && Date.now() < h.until) return;
        heading.current = null;
      }
      setIndex(at);
    });
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    let to = -1;
    if (e.key === "ArrowRight") to = index + 1;
    if (e.key === "ArrowLeft") to = index - 1;
    if (e.key === "Home") to = 0;
    if (e.key === "End") to = count - 1;
    if (to < 0) return;
    e.preventDefault();
    go(to);
  };

  const first = index === 0;
  const last = index === count - 1;
  const btn = "grid h-10 w-10 place-items-center rounded-full border border-slate-300 bg-white text-ink transition hover:border-ink aria-disabled:cursor-default aria-disabled:border-slate-200 aria-disabled:text-slate-300 aria-disabled:hover:border-slate-200";

  return (
    <div data-slider-root data-index={index}>
      <div className="mt-5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3" aria-hidden="true">
          <span data-slide-pos className="slide-pos text-[14px] font-semibold text-ink tabular" data-pos={index + 1} data-total={count} />
          <span className="flex items-center gap-1.5">
            {tab.boxes.map((_, j) => (
              <span key={j} className={`h-1.5 rounded-full transition-all duration-300 ${j === index ? "w-6 bg-ink" : "w-1.5 bg-slate-300"}`} />
            ))}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" data-slide-prev aria-label="Previous outcome" aria-controls={trackId} aria-disabled={first} onClick={() => go(index - 1)} className={btn}>
            <ChevronLeft size={18} strokeWidth={1.75} aria-hidden="true" />
          </button>
          <button type="button" data-slide-next aria-label="Next outcome" aria-controls={trackId} aria-disabled={last} onClick={() => go(index + 1)} className={btn}>
            <ChevronRight size={18} strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>
      </div>

      <ol
        ref={track}
        id={trackId}
        data-slider
        tabIndex={0}
        aria-label={tab.name}
        onScroll={onScroll}
        onKeyDown={onKeyDown}
        style={height ? { height } : undefined}
        className="outcome-track -mx-2 mt-3 rounded-2xl px-2 pb-4 pt-2"
      >
        {tab.boxes.map((b, j) => <OutcomeSlide key={j} box={b} n={j + 1} on={j === index} />)}
      </ol>
    </div>
  );
}

function OutcomeSlide({ box, n, on }: { box: Box; n: number; on: boolean }) {
  return (
    <li data-box data-slide={n} data-active={on ? "true" : "false"} className={`transition-opacity duration-300 ${on ? "opacity-100" : "opacity-55"}`}>
      <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_12px_28px_-20px_rgba(15,23,42,0.22)] sm:p-7 lg:p-9">
        <header data-outcome className="flex items-start gap-3.5 sm:gap-4">
          <span className="step-n mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-full bg-ink text-[15px] font-semibold text-white tabular sm:h-10 sm:w-10 sm:text-[16px]" data-n={n} aria-hidden="true" />
          <div className="min-w-0">
            <p className="text-[12.5px] font-semibold text-ink-2">Outcome</p>
            <h3 className="mt-1 font-serif text-[1.45rem] leading-[1.18] text-ink sm:text-[1.8rem] lg:text-[2.05rem]">{box.outcome}</h3>
          </div>
        </header>
        <div className="mt-5 border-t border-slate-200 sm:mt-7">
          {box.pairs.map((p) => {
            const [first, rest] = lead(p.solution);
            return (
              <div key={p.pain} data-pair className="grid grid-cols-1 gap-3 border-b border-slate-200 py-5 last:border-b-0 last:pb-0 sm:py-6 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-6">
                <div data-pain className="md:pt-4">
                  <p className="text-[12px] font-medium text-slate-500">Pain</p>
                  <p className="mt-1 text-[14px] leading-relaxed text-ink-2 sm:text-[14.5px]">{p.pain}</p>
                </div>
                <div data-solution className="rounded-xl bg-canvas p-4 ring-1 ring-inset ring-slate-200 sm:p-5">
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-[12px] font-semibold text-ink">Solution</p>
                    <span className="flex shrink-0 flex-wrap justify-end gap-1">
                      {p.tags.map((tag) => <TagChip key={tag} part={tag} />)}
                    </span>
                  </div>
                  <p className="mt-1.5 text-[14.5px] leading-relaxed text-ink sm:text-[15px]">
                    <strong className="font-semibold">{first}</strong>{rest && " "}{rest}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </article>
    </li>
  );
}
