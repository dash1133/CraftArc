"use client";

import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import { TRUST } from "@/content/copy";

/** 6. Trust: the headline beside an accordion of the five questions (Dash, 29 Nov 2026: "a FAQ type, where you have
 *  the question and you can open it, like with a plus"), with no image ("no image needed. The accordion alone is good
 *  enough"). On desktop the headline stays in view on the left while the reader opens answers on the right. Each
 *  question is a button that opens its answer. The first is open on arrival, and more than one can be open at a time.
 *  Redesign of 2 Dec 2026: a blue eyebrow, each question a white card, and a blue plus that turns into a minus.
 *  id="faq" is kept as an anchor, because the unchanged footer's FAQ link lands on /#faq. */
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
      <div className="mx-auto max-w-[1200px] px-5 py-14 sm:px-8 sm:py-20">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-24">
              <p className="eyebrow">{TRUST.title}</p>
              <h2 className="mt-3 font-display text-[2.4rem] leading-[1.05] text-ink sm:text-[3.2rem] lg:text-[3.4rem]">{TRUST.headline}</h2>
            </div>
          </div>
          <div className="grid gap-3 lg:col-span-7" data-accordion>
            {TRUST.qa.map((x, i) => {
              const on = open.has(i);
              return (
                <div key={x.q} data-qa className={`rounded-lg bg-white px-5 ring-1 ring-inset transition sm:px-6 ${on ? "ring-slate-300 shadow-[0_14px_30px_-24px_rgba(24,42,79,0.35)]" : "ring-slate-200"}`}>
                  <h3 className="m-0">
                    <button
                      type="button"
                      id={`trust-q-${i}`}
                      aria-expanded={on}
                      aria-controls={`trust-a-${i}`}
                      onClick={() => toggle(i)}
                      className="group flex w-full items-center justify-between gap-5 py-4 text-left sm:py-5"
                    >
                      <span className="font-display text-[1.25rem] leading-tight text-ink sm:text-[1.4rem]">{x.q}</span>
                      <span
                        aria-hidden="true"
                        className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg transition duration-300 ${on ? "bg-brand text-white" : "bg-[#eaf0fd] text-brand group-hover:bg-[#dce6fc]"}`}
                      >
                        {on ? <Minus size={18} strokeWidth={1.75} /> : <Plus size={18} strokeWidth={1.75} />}
                      </span>
                    </button>
                  </h3>
                  <div
                    id={`trust-a-${i}`}
                    role="region"
                    aria-labelledby={`trust-q-${i}`}
                    data-open={on ? "true" : "false"}
                    className="acc-panel"
                  >
                    <div className="overflow-hidden">
                      <p className="pb-5 pr-2 text-[15px] leading-relaxed text-ink-2 sm:pr-14 sm:text-[15.5px]">{x.a}</p>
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
