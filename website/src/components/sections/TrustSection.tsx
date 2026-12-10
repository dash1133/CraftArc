"use client";

import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import { TRUST } from "@/content/copy";

/** 6. Trust: the headline beside an accordion of the questions (Dash, 29 Nov 2026: "a FAQ type, where you have
 *  the question and you can open it, like with a plus"), with no image ("no image needed. The accordion alone is good
 *  enough"). On desktop the headline stays in view on the left while the reader opens answers on the right. Each
 *  question is a button that opens its answer. The first is open on arrival, and more than one can be open at a time.
 *  Redesign of 2 Dec 2026: a blue eyebrow, each question a white card, and a blue plus that turns into a minus.
 *  Light agentic theme (5 Dec 2026): rounder question cards, the answer's first sentence in bold (same words), and a
 *  round blue plus that turns into a minus. id="faq" is kept as an anchor, because the footer's FAQ link lands on
 *  /#faq. Dash, 10 Dec 2026 (reader review, points 4 to 6): three more questions. Each carries a review-mode Confirm
 *  badge and data-placeholder until its facts are confirmed, so the launch check lists it. */
const lead = (text: string): [string, string] => {
  const i = text.indexOf(". ");
  return i < 0 ? [text, ""] : [text.slice(0, i + 1), text.slice(i + 2)];
};

export default function TrustSection() {
  const [open, setOpen] = useState<ReadonlySet<number>>(() => new Set([0]));
  const toggle = (i: number) => setOpen((cur) => {
    const next = new Set(cur);
    if (next.has(i)) next.delete(i); else next.add(i);
    return next;
  });

  return (
    <section id="trust" className="border-t border-slate-200 bg-canvas">
      <span id="faq" data-anchor aria-hidden="true" />
      <div className="mx-auto max-w-[1200px] px-5 py-16 sm:px-8 lg:py-[104px]">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-24">
              <p className="eyebrow !text-[13px]">{TRUST.title}</p>
              <h2 className="mt-5 font-display text-[2.3rem] leading-[1.12] text-ink sm:text-[2.75rem]">{TRUST.headline}</h2>
            </div>
          </div>
          <div className="grid gap-2.5 lg:col-span-7" data-accordion>
            {TRUST.qa.map((x, i) => {
              const on = open.has(i);
              const [first, rest] = lead(x.a);
              return (
                <div key={x.q} data-qa data-placeholder={x.confirm ? "" : undefined} className={`rounded-2xl border bg-white px-5 transition sm:px-[22px] ${on ? "border-[#c9d6f2]" : "border-[#e4e9f2]"}`}>
                  <h3 className="m-0">
                    <button
                      type="button"
                      id={`trust-q-${i}`}
                      aria-expanded={on}
                      aria-controls={`trust-a-${i}`}
                      onClick={() => toggle(i)}
                      className="group flex min-h-16 w-full items-center justify-between gap-4 py-4 text-left"
                    >
                      <span className="font-display text-[1.125rem] leading-tight text-ink sm:text-[1.1875rem]">{x.q}</span>
                      <span
                        aria-hidden="true"
                        className={`grid h-[30px] w-[30px] shrink-0 place-items-center rounded-full transition duration-300 ${on ? "bg-brand text-white" : "bg-[#f2f5fb] text-brand group-hover:bg-[#eaf0fd]"}`}
                      >
                        {on ? <Minus size={16} strokeWidth={2} /> : <Plus size={16} strokeWidth={2} />}
                      </span>
                    </button>
                  </h3>
                  {x.confirm && <span className="ph-badge mb-4">{x.confirm}</span>}
                  <div
                    id={`trust-a-${i}`}
                    role="region"
                    aria-labelledby={`trust-q-${i}`}
                    data-open={on ? "true" : "false"}
                    className="acc-panel"
                  >
                    <div className="overflow-hidden">
                      <p className="pb-[22px] pr-2 text-[15px] leading-relaxed text-[#45526e] sm:pr-12 sm:text-[16px]"><strong className="font-semibold text-ink">{first}</strong>{rest && ` ${rest}`}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
