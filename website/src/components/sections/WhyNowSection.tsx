import { MessageSquare, Repeat, Search, TrendingUp } from "lucide-react";
import { WHY_NOW } from "@/content/copy";

/** 2. Why now: three cards on desktop, one per lead-in, stacked on phones. No image slot (Dash, 29 Nov 2026). Each card
 *  has its number and lead-in on top, then a small picture, then the paragraph (redesign of 2 Dec 2026: "each argument
 *  gets a picture you can grasp before reading"). The pictures only reuse words from the card's own paragraph, so
 *  nothing is added to the copy, and they are hidden from screen readers, which read the paragraph. Light agentic
 *  theme (5 Dec 2026): taller cards with a larger picture panel, as in the design. Dash, 5 Dec 2026, let Why now grow
 *  (the 1 Dec rule that it nearly shares a screen with What makes us distinctive no longer applies). The numbers come
 *  from CSS.
 *  Issue 033 (Jason's review of 8 Dec 2026, comments 8 and 9): larger lead-ins, and on desktop the three cards share
 *  one row grid (CSS subgrid), so the lead-ins, the pictures and the paragraphs line up across the cards and the three
 *  pictures have the same height. */
export default function WhyNowSection() {
  return (
    <section id="why-now" className="bg-white">
      <div className="mx-auto max-w-[1200px] px-5 py-16 sm:px-8 lg:py-[104px]">
        <h2 className="font-display text-[2.3rem] leading-[1.12] text-ink sm:text-[2.75rem]">{WHY_NOW.title}</h2>
        <div className="mt-8 grid grid-cols-1 gap-5 lg:mt-12 lg:grid-cols-3 lg:grid-rows-[auto_auto_auto] lg:gap-x-6 lg:gap-y-0" data-columns>
          {WHY_NOW.items.map((it, i) => {
            const verify = "verify" in it ? it.verify : null;
            const [before, after] = verify ? it.body.split(verify.text) : [it.body, ""];
            return (
              <article key={it.lead} data-column className="lift flex flex-col rounded-[20px] border border-[#e4e9f2] bg-canvas p-3 lg:row-span-3 lg:grid lg:grid-rows-subgrid">
                <div className="px-2 pb-[18px] pt-3">
                  <span className="why-n font-display text-[15px] font-bold text-accent" data-n={`0${i + 1}`} aria-hidden="true" />
                  <h3 data-lead className="mt-2 font-display text-[1.5rem] leading-[1.2] text-ink lg:text-[1.75rem]">{it.lead}</h3>
                </div>
                <div data-picture className="dots-light flex min-h-[236px] flex-col justify-center rounded-[14px] border border-[#edf1f7] bg-white p-5" aria-hidden="true">
                  {i === 0 && <Asked />}
                  {i === 1 && <AiRing />}
                  {i === 2 && <HiddenCost />}
                </div>
                <p className="px-2 pb-2 pt-5 text-[15px] leading-relaxed text-[#45526e]">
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
  const asks = [
    { t: "more dialogue", Icon: MessageSquare },
    { t: "more evidence behind the feedback", Icon: Search },
    { t: "more time on what helps them grow", Icon: TrendingUp },
  ];
  return (
    <div className="grid w-full gap-1">
      <span className="flex items-center justify-between pb-1 text-[11px] font-bold uppercase tracking-[0.08em] text-[#8a96ad]">
        <span>Year after year, they ask for</span>
        <Repeat size={14} strokeWidth={2} className="text-[#9aa6be]" />
      </span>
      <div>
        {asks.map(({ t, Icon }, k) => (
          <span key={t} className={`flex items-center gap-3 py-[11px] ${k < asks.length - 1 ? "border-b border-[#edf1f7]" : ""}`}>
            <span className="grid h-[34px] w-[34px] shrink-0 place-items-center rounded-[9px] bg-[#eaf0fd] text-brand"><Icon size={17} strokeWidth={2} /></span>
            <span className="text-[14px] font-medium text-ink">{t}</span>
          </span>
        ))}
      </div>
      <span className="mt-1.5 flex items-center gap-2 rounded-[10px] bg-ink px-3 py-2.5 text-[13px] font-semibold text-white"><span className="h-2 w-2 shrink-0 rounded-full bg-accent" />Now you can give it to them.</span>
    </div>
  );
}
function AiRing() {
  const r = 60, c = 2 * Math.PI * r;
  return (
    <div className="flex flex-wrap items-center justify-center gap-5" data-placeholder="">
      <span className="relative block h-[150px] w-[150px] shrink-0">
        <svg width="150" height="150" viewBox="0 0 150 150">
          <circle cx="75" cy="75" r={r} fill="none" stroke="#eaf0fd" strokeWidth="16" />
          <circle cx="75" cy="75" r={r} fill="none" stroke="#245de5" strokeWidth="16" strokeLinecap="round" strokeDasharray={`${c * 0.94} ${c}`} transform="rotate(-90 75 75)" />
        </svg>
        <span className="absolute inset-0 grid place-items-center font-display text-[34px] font-bold tracking-[-0.03em] text-ink">94%</span>
      </span>
      <span className="grid min-w-[120px] flex-1 gap-1.5 text-left">
        <span className="text-[14px] font-semibold leading-snug text-ink">of leaders say it&apos;s already changing the job</span>
        <span className="text-[12px] text-[#55617a]">ON Partners, 2026 leadership report</span>
      </span>
    </div>
  );
}
function HiddenCost() {
  const rows = ["delays in moving out off-track leaders", "strong ones lost to blind spots", "your best people held back by thin feedback"];
  return (
    <div className="grid w-full gap-2">
      <span className="grid gap-2">
        <i className="block h-2 w-full rounded bg-[#dce4f3]" />
        <i className="block h-2 w-[72%] rounded bg-[#dce4f3]" />
        <i className="block h-2 w-[86%] rounded bg-[#dce4f3]" />
      </span>
      <i className="my-1.5 block h-px bg-[#e4e9f2]" />
      <span className="flex items-center justify-between gap-2">
        <span className="text-[12px] font-bold tracking-[0.04em] text-[#8f4208]">just not on a line of its own</span>
        <span className="live-dot h-2 w-2 rounded-full bg-accent" />
      </span>
      {rows.map((r) => (
        <span key={r} className="flex items-center gap-2 rounded-lg border-[1.5px] border-dashed border-[#f6d3b1] bg-[#fff8f1] px-2.5 py-[7px] text-[12.5px] text-[#2c3a58]">
          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />{r}
        </span>
      ))}
    </div>
  );
}
