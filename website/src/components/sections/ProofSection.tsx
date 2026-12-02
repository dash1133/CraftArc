import { Layers, MessageCircleHeart, PenLine, Scale, ScanEye, Sprout, Timer, type LucideIcon } from "lucide-react";
import { PROOF } from "@/content/copy";

// One line icon per point of the CraftArc experience, in the copy's order.
const ICONS: LucideIcon[] = [Layers, Timer, ScanEye, PenLine, MessageCircleHeart, Scale, Sprout];

/** Emphasizes words already in the copy (set in white and bold). The words are unchanged. */
function emphasize(text: string, phrase: string) {
  const i = text.indexOf(phrase);
  if (i < 0) return text;
  return <>{text.slice(0, i)}<strong className="font-semibold text-white">{phrase}</strong>{text.slice(i + phrase.length)}</>;
}

/** 4. Proof: the context, what they tried, the commitment and the CraftArc experience. The firm is never named.
 *  Each of the seven experience boxes has a short header (Dash, 29 Nov 2026), written by us from the box's own
 *  content (PROOF.experience.headers). Dash, 1 Dec 2026: "i want the proof to fit in one screen". Redesign of
 *  2 Dec 2026: four figures beside the heading (each restates a figure from the Proof text), the story as a
 *  numbered track (1 to 3, numbers from CSS), and the experience in a white panel. id="setup" is kept as a second
 *  anchor, because the unchanged footer's About link lands on /#setup. */
export default function ProofSection() {
  const { points, headers } = PROOF.experience;
  const story = [PROOF.context, PROOF.tried];
  return (
    <section id="proof" className="relative overflow-hidden bg-ink text-white">
      <span id="setup" data-anchor aria-hidden="true" />
      <div className="dot-grid-dark pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="relative mx-auto max-w-[1200px] px-5 py-14 sm:px-8 lg:py-7">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <h2 className="font-display text-[2.6rem] leading-none sm:text-[3.25rem] lg:text-[2.4rem]">{PROOF.title}</h2>
          <dl data-metrics className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:w-[760px]">
            {PROOF.metrics.map((m) => (
              <div key={m.value} data-metric className="rounded-lg bg-white/[0.06] px-3.5 py-2.5 ring-1 ring-inset ring-white/15">
                <dt className="font-display text-[1.6rem] leading-none text-white lg:text-[1.45rem]">{m.value}</dt>
                <dd className="mt-1 text-[12.5px] leading-snug text-slate-300">{m.label}</dd>
              </div>
            ))}
          </dl>
        </div>

        <ol data-story className="proof-track mt-8 grid grid-cols-1 gap-7 lg:mt-5 lg:grid-cols-3 lg:gap-8">
          {story.map((b, i) => (
            <li key={b.lead} className="relative">
              <span className="proof-n" data-n={i + 1} aria-hidden="true" />
              <h3 className="mt-3 font-display text-[1.6rem] leading-tight lg:mt-2.5 lg:text-[1.35rem]">{b.lead}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-slate-300 lg:mt-1.5 lg:text-[13.5px] lg:leading-[1.55]">
                {b.lead === PROOF.context.lead ? emphasize(b.body, "more than $5 billion in assets under management") : b.body}
              </p>
            </li>
          ))}
          <li data-commitment className="relative">
            <span className="proof-n proof-n-last" data-n={3} aria-hidden="true" />
            <h3 className="mt-3 text-[14px] font-semibold text-slate-300 lg:mt-2.5">{PROOF.commitment.lead}</h3>
            <p className="mt-0.5 font-display text-[2.2rem] leading-[1.05] text-white lg:text-[1.8rem]">{PROOF.commitment.headline}</p>
            <p className="mt-2 text-[15px] leading-relaxed text-slate-300 lg:mt-1.5 lg:text-[13px] lg:leading-[1.5]">{PROOF.commitment.body}</p>
          </li>
        </ol>

        <div className="mt-9 rounded-lg bg-white p-5 text-ink shadow-[0_24px_60px_-30px_rgba(0,0,0,0.6)] lg:mt-5 lg:p-4">
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:gap-x-5 lg:gap-y-3">
            <li className="flex items-start sm:col-span-2 lg:col-span-1 lg:pr-2">
              <h3 className="font-display text-[1.6rem] leading-tight text-ink lg:text-[1.35rem]">{PROOF.experience.lead}</h3>
            </li>
            {points.map((pt, i) => {
              const Icon = ICONS[i];
              const last = i === points.length - 1;
              return (
                <li key={pt} data-point className={`rounded-lg p-3.5 lg:p-0 ${last ? "bg-canvas ring-1 ring-inset ring-slate-200 lg:p-2.5" : ""}`}>
                  <div className="flex items-center gap-2.5">
                    <span className="relative grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[#eaf0fd] text-brand lg:h-7 lg:w-7">
                      <Icon size={16} strokeWidth={1.75} aria-hidden="true" />
                      {last && <span className="absolute -right-0.5 -top-0.5 h-2 w-2 animate-pulse rounded-full bg-brand motion-reduce:animate-none" aria-hidden="true" />}
                    </span>
                    <h4 data-point-header className="text-[15px] font-semibold leading-snug text-ink lg:text-[13.5px]">{headers[i]}</h4>
                  </div>
                  <p className="mt-2 text-[14px] leading-relaxed text-ink-2 lg:mt-1.5 lg:text-[12.5px] lg:leading-[1.45]">{pt}</p>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
