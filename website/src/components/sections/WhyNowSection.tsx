import { Check, User } from "lucide-react";
import { WHY_NOW } from "@/content/copy";

/** 2. Why now: three cards on desktop, one per lead-in, stacked on phones. No image slot (Dash, 29 Nov 2026). Each card
 *  has its number and lead-in on top, then a small picture, then the paragraph (redesign of 2 Dec 2026: "each argument
 *  gets a picture you can grasp before reading"). The pictures only reuse words from the card's own paragraph, so
 *  nothing is added to the copy, and they are hidden from screen readers, which read the paragraph. The section stays
 *  compact, so Why now and What makes us distinctive almost share one screen (Dash, 1 Dec 2026). The numbers come
 *  from CSS. */
export default function WhyNowSection() {
  return (
    <section id="why-now" className="bg-white">
      <div className="mx-auto max-w-[1200px] px-5 py-12 sm:px-8 lg:py-10">
        <h2 className="font-display text-[2.3rem] leading-none text-ink sm:text-[2.75rem]">{WHY_NOW.title}</h2>
        <div className="mt-7 grid grid-cols-1 gap-4 lg:mt-6 lg:grid-cols-3 lg:gap-5" data-columns>
          {WHY_NOW.items.map((it, i) => {
            const verify = "verify" in it ? it.verify : null;
            const [before, after] = verify ? it.body.split(verify.text) : [it.body, ""];
            return (
              <article key={it.lead} data-column className="flex flex-col rounded-lg border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(24,42,79,0.04),0_14px_30px_-24px_rgba(24,42,79,0.3)]">
                <span className="why-n text-[12px] font-bold tracking-[0.1em] text-accent" data-n={`0${i + 1}`} aria-hidden="true" />
                <h3 data-lead className="mt-1.5 min-h-[2.6em] font-display text-[1.25rem] leading-snug text-ink">{it.lead}</h3>
                <div data-picture className="dot-grid mt-3 grid h-[132px] place-items-center rounded-lg border border-slate-100 bg-canvas px-4" aria-hidden="true">
                  {i === 0 && <Asked />}
                  {i === 1 && <AiRing />}
                  {i === 2 && <HiddenCost />}
                </div>
                <p className="mt-4 text-[14.5px] leading-relaxed text-ink-2">
                  {verify ? (
                    <>
                      {before}
                      <span data-placeholder="">{verify.text}</span>
                      {after}
                      <span className="ph-badge ml-2">{verify.badge}</span>
                    </>
                  ) : it.body}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

// The pictures. Their words are taken from the paragraph under each one.
function Asked() {
  const asks = ["more dialogue", "more evidence behind the feedback", "more time on what helps them grow"];
  return (
    <div className="grid w-full gap-1.5">
      {asks.map((a) => (
        <span key={a} className="flex items-center gap-2">
          <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-ink text-white"><User size={12} strokeWidth={2} /></span>
          <span className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[12px] text-ink">{a}</span>
        </span>
      ))}
      <span className="mt-0.5 inline-flex items-center gap-1.5 justify-self-end rounded-md bg-ink px-2 py-1 text-[11.5px] font-semibold text-white"><Check size={12} strokeWidth={2.5} />Now you can give it to them.</span>
    </div>
  );
}
function AiRing() {
  const r = 34, c = 2 * Math.PI * r;
  return (
    <div className="flex items-center gap-4" data-placeholder="">
      <svg width="92" height="92" viewBox="0 0 92 92" className="shrink-0">
        <circle cx="46" cy="46" r={r} fill="none" stroke="#e2e8f0" strokeWidth="9" />
        <circle cx="46" cy="46" r={r} fill="none" stroke="#245de5" strokeWidth="9" strokeLinecap="round" strokeDasharray={`${c * 0.94} ${c}`} transform="rotate(-90 46 46)" />
        <text x="46" y="52" textAnchor="middle" fontSize="20" fontWeight="700" fill="#182a4f" fontFamily="var(--font-grotesk), sans-serif">94%</text>
      </svg>
      <span className="grid gap-1 text-left">
        <span className="text-[12.5px] font-semibold leading-snug text-ink">of leaders say it&apos;s already changing the job</span>
        <span className="text-[11px] text-ink-2">ON Partners, 2026 leadership report</span>
      </span>
    </div>
  );
}
function HiddenCost() {
  const rows = ["delays in moving out off-track leaders", "strong ones lost to blind spots", "your best people held back by thin feedback"];
  return (
    <div className="grid w-full gap-1.5">
      <span className="text-[11.5px] font-semibold text-accent">just not on a line of its own</span>
      {rows.map((r) => (
        <span key={r} className="flex items-center gap-2 rounded-md border border-dashed border-[#f6b37a] bg-white px-2.5 py-1 text-[12px] text-ink">
          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />{r}
        </span>
      ))}
    </div>
  );
}
