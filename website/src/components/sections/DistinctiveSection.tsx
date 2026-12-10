"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { DISTINCTIVE, type Pair, type UseCaseTab } from "@/content/copy";
import { TagChip } from "../visuals/ui";

/** Splits a solution into its first sentence (shown bold, on its own line) and the rest. The words are unchanged. */
function lead(text: string): [string, string] {
  const i = text.indexOf(". ");
  return i < 0 ? [text, ""] : [text.slice(0, i + 1), text.slice(i + 2)];
}

/** Dash, 29 Nov 2026: "No period after the outcome title." Display only: the copy keeps its period. */
const outcomeTitle = (s: string) => s.replace(/\.$/, "");

/** 3. What makes us distinctive: four use-case tabs. In each tab the slides show one pain and its one solution each
 *  (Dash, 29 Nov 2026: "always one pain, one solution and one outcome"). A box with several pairs becomes several
 *  slides in a row. Its outcome sits fixed above the slides, numbered 1 to 4 by the box's place in the tab, with a
 *  pair count (1/3, 2/3, 3/3) when the box has more than one pair, and it changes when the reader reaches the next
 *  box. Every card has the same size in every tab. Dash, 1 Dec 2026: "Outcome" above, the number beside the title,
 *  one card in view at a time, and the dots and arrows under the card. Light agentic theme (5 Dec 2026): the heading
 *  above the tabs (Dash, 5 Dec 2026, replacing his 1 Dec "heading beside the tabs"), a larger card with the pain on
 *  the left and the solution on a lighter panel on the right, and an orange line along the top that fills while a
 *  slide plays. */
export default function DistinctiveSection() {
  const [active, setActive] = useState(0);
  // Redesign of 2 Dec 2026: the slides play themselves, one at a time, and move on to the next tab after the last
  // slide. Never for visitors who prefer reduced motion. Pause stops it for every tab.
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    setPlaying(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const n = DISTINCTIVE.tabs.length;

  // Links for each audience (issue 031): ?tab=global-teams opens that tab where the visitor lands, and
  // #global-teams (on arrival or later) opens it and brings the section into view. The ids are the tabs' own.
  useEffect(() => {
    const find = (id: string | null) => DISTINCTIVE.tabs.findIndex((t) => t.id === id);
    const q = find(new URLSearchParams(window.location.search).get("tab"));
    if (q >= 0) setActive(q);
    const sync = () => {
      const i = find(decodeURIComponent(window.location.hash.slice(1)));
      if (i < 0) return;
      setActive(i);
      window.setTimeout(() => document.getElementById("distinctive")?.scrollIntoView({ block: "start" }), 40);
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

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
      <div className="mx-auto max-w-[1200px] px-5 py-16 sm:px-8 lg:py-[104px]">
        <div className="flex flex-col items-start gap-6" data-distinctive-head>
        <h2 className="font-display text-[2.3rem] leading-[1.12] text-ink sm:text-[2.75rem]">{DISTINCTIVE.title}</h2>

        <div
          role="tablist"
          aria-label={DISTINCTIVE.title}
          className="grid w-full grid-cols-2 gap-1 rounded-[10px] border border-[#e4e9f2] bg-white p-[5px] sm:inline-flex sm:w-auto"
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
                className={`min-h-11 rounded-md px-3 py-2 text-[14px] font-semibold leading-tight transition sm:whitespace-nowrap sm:px-[18px] ${on ? "bg-ink text-white" : "text-[#3b4866] hover:bg-canvas hover:text-ink"}`}
              >
                {t.name}
                {t.status === "draft" && <span className="ph-badge ml-2 align-middle">Draft</span>}
              </button>
            );
          })}
        </div>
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
            className="mt-7 lg:mt-9"
          >
            {t.reviewNote && <p className="mt-5"><span className="ph-badge">{t.reviewNote}</span></p>}
            <PairSlider tab={t} shown={active === i} playing={playing} setPlaying={setPlaying} onEnd={() => setActive((a) => (a + 1) % n)} />
          </div>
        ))}
      </div>
    </section>
  );
}

type Slide = { box: number; pair: number; pairs: number; data: Pair };

/** One tab as a slider of pain and solution pairs: native horizontal scroll with snap points (touch swipe works as
 *  is), previous and next buttons, Left and Right arrow keys (and Home and End) while the track has focus, and a
 *  position count with dots grouped by outcome. Showing the tab again starts it at slide 1. The numbers come from CSS
 *  (data-n, data-pair, data-pos), so the copy itself carries no numbers. */
/** Seconds between slides while the slides play themselves (the redesign asked for 3, and the longer pairs need more). */
const AUTOPLAY_MS = 6000;

function PairSlider({ tab, shown, playing, setPlaying, onEnd }: { tab: UseCaseTab; shown: boolean; playing: boolean; setPlaying: (p: boolean) => void; onEnd: () => void }) {
  const slides = useMemo<Slide[]>(
    () => tab.boxes.flatMap((b, box) => b.pairs.map((data, pair) => ({ box, pair, pairs: b.pairs.length, data }))),
    [tab],
  );
  const track = useRef<HTMLOListElement>(null);
  const frame = useRef(0);
  // While a button or key scroll is running, scroll positions on the way do not change the count.
  const heading = useRef<{ to: number; until: number } | null>(null);
  const [index, setIndex] = useState(0);
  const at = useRef(0);
  const count = slides.length;
  const trackId = `pairs-${tab.id}`;
  const current = slides[index];

  const go = useCallback((to: number) => {
    const el = track.current;
    const s = Array.from(el?.children ?? []) as HTMLElement[];
    if (!el || !s.length) return;
    const next = Math.max(0, Math.min(count - 1, to));
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // A smooth scroll passes other slides on its way. An instant one (reduced motion) does not, so it needs no guard.
    heading.current = reduce ? null : { to: next, until: Date.now() + 900 };
    setIndex(next);
    el.scrollTo({ left: s[next].offsetLeft - s[0].offsetLeft, behavior: reduce ? "auto" : "smooth" });
  }, [count]);

  useEffect(() => {
    if (!shown) return;
    heading.current = null;
    if (track.current) track.current.scrollLeft = 0;
    setIndex(0);
  }, [shown]);

  // When the track changes width (a phone turned sideways, a resized window), keep the same slide in place.
  useEffect(() => { at.current = index; }, [index]);
  useEffect(() => {
    const el = track.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    let width = el.clientWidth;
    const ro = new ResizeObserver(() => {
      if (!el.clientWidth || el.clientWidth === width) return;
      width = el.clientWidth;
      const s = Array.from(el.children) as HTMLElement[];
      heading.current = { to: at.current, until: Date.now() + 300 };
      if (s[at.current]) el.scrollLeft = s[at.current].offsetLeft - s[0].offsetLeft;
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => () => { if (frame.current) cancelAnimationFrame(frame.current); }, []);

  const root = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  const [held, setHeld] = useState(false);
  useEffect(() => {
    const el = root.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.6 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const running = playing && shown && inView && !held;
  useEffect(() => {
    if (!running) return;
    const id = window.setTimeout(() => { if (index < count - 1) go(index + 1); else onEnd(); }, AUTOPLAY_MS);
    return () => window.clearTimeout(id);
  }, [running, index, count, go, onEnd]);

  const onScroll = () => {
    if (frame.current) return;
    frame.current = requestAnimationFrame(() => {
      frame.current = 0;
      const el = track.current;
      const s = Array.from(el?.children ?? []) as HTMLElement[];
      if (!el || s.length < 2) return;
      const step = s[1].offsetLeft - s[0].offsetLeft;
      const near = Math.max(0, Math.min(count - 1, Math.round(el.scrollLeft / step)));
      const h = heading.current;
      if (h) {
        if (near !== h.to && Date.now() < h.until) return;
        heading.current = null;
      }
      setIndex(near);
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
  const btn = "grid h-11 w-11 place-items-center rounded-lg border border-[#dce4f3] bg-white text-ink transition hover:border-ink aria-disabled:cursor-default aria-disabled:border-slate-200 aria-disabled:text-slate-300 aria-disabled:hover:border-slate-200";
  const outcomeId = (box: number) => `outcome-${tab.id}-${box + 1}`;

  return (
    <div ref={root} data-slider-root data-index={index} data-box={current.box + 1} data-playing={running ? "true" : "false"}
      onMouseEnter={() => setHeld(true)} onMouseLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setHeld(false); }}
      className="overflow-hidden rounded-[20px] border border-[#e4e9f2] bg-white shadow-[0_24px_60px_-40px_rgba(24,42,79,0.35)]">
      {/* The autoplay line along the top: it fills in orange over one slide's time and restarts with each slide. */}
      <div className="h-[3px] bg-[#edf1f7]" aria-hidden="true">
        {running && <span key={`${tab.id}-${index}`} className="slide-progress block h-full bg-accent" style={{ animationDuration: `${AUTOPLAY_MS}ms` }} />}
      </div>
      {/* One card (redesign of 2 Dec 2026): the outcome of the box in view on top ("Outcome" above, then its number
          beside its title, Dash 1 Dec 2026), the pain and solution slides, then the controls: the dots grouped by
          outcome and a progress line, the position count, pause, Previous and Next. */}
      <div data-outcome-header className="px-5 pt-5 sm:px-8 sm:pt-7 lg:px-10 lg:pt-8">
        <p className="eyebrow flex items-center gap-2 !text-[#6a7690]">
          Outcome
          <span
            data-pair-count
            className="pair-count rounded-md bg-canvas px-1.5 py-px text-[11.5px] font-semibold normal-case tracking-normal text-ink tabular ring-1 ring-inset ring-slate-200"
            data-pair={current.pair + 1}
            data-pairs={current.pairs}
            aria-hidden="true"
          />
        </p>
        <div className="mt-2.5 flex items-start gap-3.5">
          <span data-outcome-n className="step-n grid h-9 w-9 shrink-0 place-items-center rounded-full bg-ink text-[15px] font-bold text-white tabular" data-n={current.box + 1} aria-hidden="true" />
          {/* All of the tab's outcome titles share one cell, so the header keeps one height within the tab. */}
          <div className="grid min-w-0 flex-1">
            {tab.boxes.map((b, j) => {
              const on = j === current.box;
              return (
                <h3
                  key={j}
                  id={outcomeId(j)}
                  data-outcome={j + 1}
                  data-active={on ? "true" : "false"}
                  aria-hidden={on ? undefined : true}
                  className={`font-display text-[1.3rem] font-bold leading-[1.25] text-ink transition-opacity duration-300 [grid-area:1/1] sm:text-[1.5rem] lg:text-[1.625rem] ${on ? "opacity-100" : "invisible opacity-0"}`}
                >
                  {outcomeTitle(b.outcome)}
                </h3>
              );
            })}
          </div>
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
        className="pair-track mt-2 sm:mt-3"
      >
        {slides.map((s, k) => (
          <PairSlide key={k} slide={s} n={k + 1} on={k === index} labelledBy={outcomeId(s.box)} />
        ))}
      </ol>

      <div data-slider-controls className="flex flex-wrap items-center gap-x-4 gap-y-3 border-t border-[#edf1f7] px-4 py-3 sm:flex-nowrap sm:px-6">
        <span className="flex basis-full items-center gap-2.5 sm:flex-1 sm:basis-auto" aria-hidden="true">
          {tab.boxes.map((b, j) => (
            <span key={j} className="flex items-center gap-1">
              {b.pairs.map((_, k) => {
                const on = current.box === j && current.pair === k;
                return <span key={k} className={`h-2 rounded-full transition-all duration-300 ${on ? "w-[22px] bg-brand" : j === current.box ? "w-2 bg-[#93a3c4]" : "w-2 bg-[#c9d4e8]"}`} />;
              })}
            </span>
          ))}
        </span>
        <span data-slide-pos className="slide-pos mr-auto shrink-0 whitespace-nowrap sm:mr-1 text-[14px] font-semibold text-[#45526e] tabular" data-pos={index + 1} data-total={count} aria-hidden="true" />
        <span className="flex items-center gap-2">
          <button type="button" data-slide-play aria-label={playing ? "Pause the slides" : "Play the slides"} onClick={() => setPlaying(!playing)} className={btn}>
            {playing ? <Pause size={15} strokeWidth={0} fill="currentColor" aria-hidden="true" /> : <Play size={15} strokeWidth={0} fill="currentColor" aria-hidden="true" />}
          </button>
          <button type="button" data-slide-prev aria-label="Previous pain and solution" aria-controls={trackId} aria-disabled={first} onClick={() => go(index - 1)} className={btn}>
            <ChevronLeft size={17} strokeWidth={2.2} aria-hidden="true" />
          </button>
          <button type="button" data-slide-next aria-label="Next pain and solution" aria-controls={trackId} aria-disabled={last} onClick={() => go(index + 1)} className={`${btn} !border-ink !bg-ink !text-white aria-disabled:!border-slate-200 aria-disabled:!bg-white aria-disabled:!text-slate-300`}>
            <ChevronRight size={17} strokeWidth={2.2} aria-hidden="true" />
          </button>
        </span>
      </div>
    </div>
  );
}

function PairSlide({ slide, n, on, labelledBy }: { slide: Slide; n: number; on: boolean; labelledBy: string }) {
  const { pain, solution, tags } = slide.data;
  const [first, rest] = lead(solution);
  return (
    <li data-slide={n} data-box={slide.box + 1} data-pair={slide.pair + 1} data-pairs={slide.pairs} data-active={on ? "true" : "false"}
      className={`transition-opacity duration-300 ${on ? "opacity-100" : "opacity-40"}`}>
      <article data-card aria-labelledby={labelledBy} className="pair-card">
        <div data-pain className="pair-pain">
          <p className="pair-label eyebrow !text-[#8f4208]">Pain</p>
          <p className="pair-pain-text text-[#45526e]">{pain}</p>
        </div>
        <div data-solution className="pair-solution">
          <div className="flex flex-wrap items-center gap-2">
            <p className="pair-label eyebrow">Solution</p>
            <span className="flex flex-wrap gap-1">
              {tags.map((tag) => <TagChip key={tag} part={tag} />)}
            </span>
          </div>
          <p className="pair-solution-text text-ink">
            <strong data-solution-lead className="pair-lead block font-display font-bold">{first}</strong>{rest && " "}{rest && <span className="pair-rest block text-[#45526e]">{rest}</span>}
          </p>
        </div>
      </article>
    </li>
  );
}
