"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { TRUST } from "@/content/copy";

/** 6. Trust: the headline beside an accordion of the five questions (Dash, 29 Nov 2026: "a FAQ type, where you have
 *  the question and you can open it, like with a plus"), with no image ("no image needed. The accordion alone is good
 *  enough"). On desktop the headline stays in view on the left while the reader opens answers on the right. Each
 *  question is a button that opens its answer. The first is open on arrival, and more than one can be open at a time.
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
      <div className="mx-auto max-w-[1200px] px-5 py-16 sm:px-8 sm:py-24">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-24">
              <p className="flex items-center gap-2 text-[15px] font-semibold text-ink-2">
                <span className="h-px w-6 bg-ink-2" aria-hidden="true" />
                {TRUST.title}
              </p>
              <h2 className="mt-4 font-serif text-[2.6rem] leading-[1.02] tracking-tight text-ink sm:text-[3.6rem] lg:text-[4.1rem]">{TRUST.headline}</h2>
            </div>
          </div>
          <div className="border-t border-slate-300 lg:col-span-7" data-accordion>
            {TRUST.qa.map((x, i) => {
              const on = open.has(i);
              return (
                <div key={x.q} data-qa className="border-b border-slate-300">
                  <h3 className="m-0">
                    <button
                      type="button"
                      id={`trust-q-${i}`}
                      aria-expanded={on}
                      aria-controls={`trust-a-${i}`}
                      onClick={() => toggle(i)}
                      className="group flex w-full items-start justify-between gap-5 py-5 text-left sm:py-6"
                    >
                      <span className="font-serif text-[1.45rem] leading-tight text-ink sm:text-[1.7rem]">{x.q}</span>
                      <span
                        aria-hidden="true"
                        className={`mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-full border transition duration-300 ${on ? "rotate-45 border-ink bg-ink text-white" : "border-slate-300 bg-white text-ink group-hover:border-ink"}`}
                      >
                        <Plus size={18} strokeWidth={1.75} />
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
                      <p className="pb-6 pr-2 text-[15.5px] leading-relaxed text-ink-2 sm:pr-14 sm:text-[16px]">{x.a}</p>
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
