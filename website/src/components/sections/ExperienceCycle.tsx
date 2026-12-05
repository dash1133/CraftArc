"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, Pause, Play } from "lucide-react";
import { PROOF } from "@/content/copy";

/** Time between results while the cycle plays itself, in milliseconds (the design's 5 seconds). */
const CYCLE_MS = 5000;
/** Radius of the ring the six results sit on, as a share of the cycle's width (the design's 42 of 100). */
const R = 42;

/** Proof, the CraftArc experience (light agentic theme, 5 Dec 2026, the cycle Dash chose that day). The first six
 *  results sit on a ring, each with its short header, and the result in focus shows in the white center: its place
 *  ("Step 2 of 6", from CSS), its header and its text. An orange arc grows with each step. The seventh, "First cycle
 *  under way", is a status note beside the title, because it says where the firm is now. The cycle moves on every 5
 *  seconds while it is in view. A click on a result shows it. Hovering or focusing the cycle holds it, Pause stops it,
 *  and reduced motion turns it off. Below 1024px the same results are a list beside a detail card (the design's
 *  narrow view). All six texts stay in the HTML, so the copy lint sees every point. The headers are our text, written
 *  at Dash's request (29 Nov 2026). The points are the final copy, word for word. */
export default function ExperienceCycle() {
  const { lead, headers, points } = PROOF.experience;
  const results = headers.slice(0, 6).map((h, i) => ({ h, p: points[i] }));
  const status = { h: headers[6], p: points[6] };
  const total = results.length;

  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [held, setHeld] = useState(false);
  const [inView, setInView] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setPlaying(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);
  useEffect(() => {
    const el = root.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const running = playing && inView && !held;
  useEffect(() => {
    if (!running) return;
    const id = window.setTimeout(() => setActive((a) => (a + 1) % total), CYCLE_MS);
    return () => window.clearTimeout(id);
  }, [running, active, total]);

  const hold = {
    onMouseEnter: () => setHeld(true),
    onMouseLeave: () => setHeld(false),
    onFocus: () => setHeld(true),
    onBlur: (e: React.FocusEvent) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setHeld(false); },
  };

  const onKey = (e: React.KeyboardEvent, i: number) => {
    let next = -1;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (i + 1) % total;
    if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (i - 1 + total) % total;
    if (e.key === "Home") next = 0;
    if (e.key === "End") next = total - 1;
    if (next < 0) return;
    e.preventDefault();
    setActive(next);
    (e.currentTarget.closest('[role="tablist"]')?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next])?.focus();
  };

  const playButton = (
    <button type="button" data-exp-play aria-label={playing ? "Pause the results" : "Play the results"} onClick={() => setPlaying(!playing)}
      className="grid h-10 w-10 place-items-center rounded-lg border border-white/20 bg-white/[0.06] text-white transition hover:bg-white/[0.12]">
      {playing ? <Pause size={14} strokeWidth={0} fill="currentColor" aria-hidden="true" /> : <Play size={14} strokeWidth={0} fill="currentColor" aria-hidden="true" />}
    </button>
  );

  return (
    <div id="experience" ref={root} data-exp-root data-active={active} data-playing={running ? "true" : "false"} className="border-t border-white/[0.14] pt-12 lg:pt-16">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <h3 className="font-display text-[1.9rem] font-bold leading-[1.12] sm:text-[2.375rem]">{lead}</h3>
        <div data-status data-point className="flex max-w-[440px] items-start gap-3 rounded-xl border border-accent/50 bg-accent/10 px-4 py-3.5">
          <span className="live-dot mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />
          <div>
            <p data-point-header className="font-display text-[15px] font-semibold text-white">{status.h}</p>
            <p className="mt-0.5 text-[14px] leading-normal text-[#c9d3e8]">{status.p}</p>
          </div>
        </div>
      </div>

      {/* Desktop: the cycle. */}
      <div className="hidden lg:block" {...hold}>
        <div data-exp-cycle className="relative mx-auto mb-28 mt-20 aspect-square w-[460px] xl:w-[540px]">
          <div className="breathe absolute -inset-[6%] rounded-full bg-[radial-gradient(circle,rgba(36,93,229,0.42)_0%,rgba(36,93,229,0.12)_45%,rgba(36,93,229,0)_70%)]" aria-hidden="true" />
          <svg viewBox="0 0 100 100" className="orbit absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
            <circle cx="50" cy="50" r="48" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="0.3" />
            <circle cx="98" cy="50" r="2.2" fill="rgba(245,130,32,0.25)" />
            <circle cx="98" cy="50" r="0.9" fill="#f58220" />
          </svg>
          <svg viewBox="0 0 100 100" className="spin-r absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
            <circle cx="50" cy="50" r={R} fill="none" stroke="rgba(255,255,255,0.28)" strokeWidth="0.6" strokeDasharray="1.2 1.6" />
          </svg>
          <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
            <circle cx="50" cy="50" r={R} fill="none" stroke="#f58220" strokeWidth="0.9" strokeLinecap="round" pathLength={100}
              transform="rotate(-90 50 50)" className="exp-arc" style={{ strokeDasharray: `${((active + 1) / total) * 100} 100` }} />
          </svg>

          {/* The center: every result's text, stacked in one cell; the one in focus shows. */}
          <div className="absolute inset-[15%] grid place-items-center rounded-full border-[6px] border-white/[0.12] bg-white bg-clip-padding p-[9%] text-center text-ink shadow-[0_40px_90px_-30px_rgba(0,0,0,0.55)]">
            {results.map((r, i) => {
              const on = i === active;
              return (
                <div key={r.h} id={`exp-panel-${i}`} role="tabpanel" aria-labelledby={`exp-node-${i}`} data-exp-panel={i} data-active={on ? "true" : "false"} aria-hidden={on ? undefined : true}
                  className={`flex flex-col items-center gap-2 transition-opacity duration-500 [grid-area:1/1] ${on ? "opacity-100" : "invisible opacity-0"}`}>
                  <span className="exp-step text-[12px] font-bold uppercase tracking-[0.08em] text-brand" data-n={i + 1} data-total={total} aria-hidden="true" />
                  <h4 className="font-display text-[19px] font-bold leading-[1.2] tracking-[-0.01em] xl:text-[22px]">{r.h}</h4>
                  <p className="text-[13px] leading-[1.5] text-[#45526e] xl:text-[14px] xl:leading-[1.55]">{r.p}</p>
                </div>
              );
            })}
          </div>

          <div role="tablist" aria-label={lead}>
            {results.map((r, i) => {
              const on = i === active;
              const done = i < active;
              const a = ((-90 + (i * 360) / total) * Math.PI) / 180;
              const x = 50 + R * Math.cos(a);
              const y = 50 + R * Math.sin(a);
              const cx = Math.cos(a);
              const cy = Math.sin(a);
              const side = Math.abs(cx) < 0.2 ? (cy < 0 ? "top" : "bottom") : cx > 0 ? "right" : "left";
              const labelPos: React.CSSProperties =
                side === "top" ? { left: `${x}%`, top: `${y}%`, transform: "translate(-50%, calc(-100% - 34px))", textAlign: "center" }
                : side === "bottom" ? { left: `${x}%`, top: `${y}%`, transform: "translate(-50%, 34px)", textAlign: "center" }
                : side === "right" ? { left: `calc(${x}% + 36px)`, top: `${y}%`, transform: "translateY(-50%)", textAlign: "left" }
                : { right: `calc(${100 - x}% + 36px)`, top: `${y}%`, transform: "translateY(-50%)", textAlign: "right" };
              return (
                <span key={r.h}>
                  <button
                    type="button"
                    role="tab"
                    id={`exp-node-${i}`}
                    data-exp-node={i}
                    aria-selected={on}
                    aria-controls={`exp-panel-${i}`}
                    aria-label={r.h}
                    tabIndex={on ? 0 : -1}
                    onClick={() => setActive(i)}
                    onKeyDown={(e) => onKey(e, i)}
                    style={{ left: `${x}%`, top: `${y}%` }}
                    className={`exp-n absolute z-[1] grid h-12 w-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 font-display text-[17px] font-bold transition-all duration-300 ${on ? "glow-o scale-[1.15] border-accent bg-accent text-white" : done ? "border-brand bg-brand text-white" : "border-white/35 bg-[#1f3461] text-[#c9d3e8] hover:border-white/70"}`}
                    data-n={i + 1}
                  />
                  <span aria-hidden="true" onClick={() => setActive(i)} style={labelPos}
                    className={`absolute w-[170px] cursor-pointer font-display text-[15px] leading-[1.3] transition-colors xl:w-[190px] ${on ? "font-bold text-white" : "font-medium text-[#aebbd6] hover:text-white"}`}>
                    {r.h}
                  </span>
                </span>
              );
            })}
          </div>
          <div className="absolute -bottom-[92px] left-1/2 -translate-x-1/2">{playButton}</div>
        </div>
      </div>

      {/* Below 1024px: the results as a list beside a detail card (the design's narrow view). */}
      <div className="mt-8 grid gap-5 lg:hidden" {...hold}>
        <div role="tablist" aria-label={lead} aria-orientation="vertical" className="flex flex-col border-t border-white/[0.14]">
          {results.map((r, i) => {
            const on = i === active;
            return (
              <button key={r.h} type="button" role="tab" id={`exp-item-${i}`} data-exp-item={i} aria-selected={on} aria-controls="exp-card" tabIndex={on ? 0 : -1}
                onClick={() => setActive(i)} onKeyDown={(e) => onKey(e, i)}
                className={`flex min-h-[54px] w-full items-center gap-4 border-b border-l-[3px] border-b-white/[0.14] px-3.5 py-3 text-left font-display text-[16px] transition ${on ? "border-l-accent bg-white/[0.08] font-bold text-white" : "border-l-transparent font-medium text-[#aebbd6]"}`}>
                <span className={`exp-ln shrink-0 text-[13px] font-bold ${on ? "text-accent" : "text-[#7f8daa]"}`} data-n={i + 1} aria-hidden="true" />
                <span className="min-w-0 flex-1">{r.h}</span>
                <ArrowRight size={16} strokeWidth={2} aria-hidden="true" className={`shrink-0 text-accent transition ${on ? "opacity-100" : "opacity-0"}`} />
              </button>
            );
          })}
        </div>
        <article id="exp-card" role="tabpanel" aria-labelledby={`exp-item-${active}`} className="flex flex-col gap-4 rounded-[20px] border border-[#e4e9f2] bg-white p-6 text-ink">
          <div className="flex items-center justify-between gap-4" aria-hidden="true">
            <span className="exp-result text-[12.5px] font-bold uppercase tracking-[0.08em] text-brand" data-n={active + 1} data-total={total} />
            <span className="flex w-32 gap-1">
              {results.map((r, k) => <i key={r.h} className={`h-1 flex-1 rounded ${k <= active ? "bg-brand" : "bg-[#dce4f3]"}`} />)}
            </span>
          </div>
          <span className="exp-big font-display text-[2.75rem] font-bold leading-[0.9] tracking-[-0.04em] text-accent" data-n={active + 1} aria-hidden="true" />
          <h4 className="font-display text-[1.5rem] font-bold leading-[1.15] tracking-[-0.02em]">{results[active].h}</h4>
          <p className="text-[16px] leading-[1.6] text-[#45526e]">{results[active].p}</p>
        </article>
        <div className="flex justify-end">{playButton}</div>
      </div>
    </div>
  );
}
