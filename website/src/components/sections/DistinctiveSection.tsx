"use client";

import { useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { DISTINCTIVE, type Box } from "@/content/copy";
import { TagChip } from "../visuals/ui";

/** Splits a solution into its first sentence (set in bold) and the rest. The words are unchanged. */
function lead(text: string): [string, string] {
  const i = text.indexOf(". ");
  return i < 0 ? [text, ""] : [text.slice(0, i + 1), text.slice(i + 2)];
}

/** 3. What makes us distinctive: four use-case tabs. Each box pairs every pain with its own solution (the pain
 *  quieter, the solution stronger, with its part tag as a small corner label) and closes with one outcome. */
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
      <div className="mx-auto max-w-[1200px] px-5 py-20 sm:px-8 sm:py-28">
        <h2 className="font-serif text-[2.6rem] leading-none tracking-tight text-ink sm:text-6xl">{DISTINCTIVE.title}</h2>

        <div
          role="tablist"
          aria-label={DISTINCTIVE.title}
          className="mt-10 grid grid-cols-2 gap-1 rounded-2xl bg-white p-1 ring-1 ring-slate-200 sm:inline-flex sm:rounded-full"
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
            tabIndex={0}
            hidden={active !== i}
            data-tab={t.id}
            data-placeholder={t.reviewNote ? "" : undefined}
            className="mt-4 outline-none"
          >
            {t.reviewNote && <p className="mt-6"><span className="ph-badge">{t.reviewNote}</span></p>}
            <div className="divide-y divide-slate-200">
              {t.boxes.map((b, j) => <UseCaseBox key={j} box={b} />)}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function UseCaseBox({ box }: { box: Box }) {
  return (
    <article data-box className="grid grid-cols-1 gap-7 py-10 lg:grid-cols-12 lg:gap-10 lg:py-12">
      <div className="space-y-5 lg:col-span-8">
        {box.pairs.map((p) => {
          const [first, rest] = lead(p.solution);
          return (
            <div key={p.pain} data-pair className="grid grid-cols-1 gap-3 md:grid-cols-[minmax(0,5fr)_20px_minmax(0,7fr)] md:items-start md:gap-4">
              <div data-pain className="md:pt-5">
                <p className="text-[12.5px] font-medium text-slate-500">Pain</p>
                <p className="mt-1 text-[14.5px] leading-relaxed text-ink-2">{p.pain}</p>
              </div>
              <ArrowRight size={18} strokeWidth={1.5} className="mt-10 hidden text-slate-300 md:block" aria-hidden="true" />
              <div data-solution className="rounded-xl bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_24px_-12px_rgba(15,23,42,0.12)] ring-1 ring-slate-200/80">
                <div className="flex items-start justify-between gap-3">
                  <p className="text-[12.5px] font-semibold text-ink">Solution</p>
                  <span className="flex shrink-0 flex-wrap justify-end gap-1">
                    {p.tags.map((tag) => <TagChip key={tag} part={tag} />)}
                  </span>
                </div>
                <p className="mt-2 text-[15px] leading-relaxed text-ink">
                  <strong className="font-semibold">{first}</strong>{rest && " "}{rest}
                </p>
              </div>
            </div>
          );
        })}
      </div>
      <div className="lg:col-span-4">
        <div data-outcome className="border-l-2 border-ink pl-5 lg:sticky lg:top-24 lg:mt-5">
          <p className="text-[12.5px] font-semibold text-ink">Outcome</p>
          <p className="mt-2 font-serif text-[1.6rem] leading-[1.2] text-ink sm:text-[1.85rem]">{box.outcome}</p>
        </div>
      </div>
    </article>
  );
}
