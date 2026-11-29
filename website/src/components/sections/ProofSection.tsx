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

/** 4. Proof: the context, what they tried, the CraftArc experience and the commitment. The firm is never named.
 *  Each of the seven experience boxes has a short header (Dash, 29 Nov 2026), written by us from the box's own
 *  content (PROOF.experience.headers). id="setup" is kept as a second anchor, because the unchanged footer's About
 *  link lands on /#setup. */
export default function ProofSection() {
  const { points, headers } = PROOF.experience;
  return (
    <section id="proof" className="relative overflow-hidden bg-ink text-white">
      <span id="setup" data-anchor aria-hidden="true" />
      <div className="pointer-events-none absolute inset-0 opacity-60" aria-hidden="true"
        style={{ background: "radial-gradient(60% 50% at 85% 0%, rgba(148,163,184,0.16), transparent 70%), radial-gradient(50% 40% at 0% 100%, rgba(148,163,184,0.10), transparent 70%)" }} />
      <div className="relative mx-auto max-w-[1200px] px-5 py-20 sm:px-8 sm:py-28">
        <h2 className="font-serif text-[2.6rem] leading-none tracking-tight sm:text-6xl">{PROOF.title}</h2>

        <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-2 lg:gap-16">
          {[PROOF.context, PROOF.tried].map((b) => (
            <article key={b.lead}>
              <h3 className="font-serif text-[1.75rem] leading-tight sm:text-[2rem]">{b.lead}</h3>
              <p className="mt-4 text-[16px] leading-relaxed text-slate-300">
                {b.lead === PROOF.context.lead ? emphasize(b.body, "more than $5 billion in assets under management") : b.body}
              </p>
            </article>
          ))}
        </div>

        <div className="mt-16 border-t border-white/10 pt-12 sm:mt-20">
          <h3 className="font-serif text-[1.75rem] leading-tight sm:text-[2rem]">{PROOF.experience.lead}</h3>
          <ul className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {points.slice(0, -1).map((pt, i) => {
              const Icon = ICONS[i];
              return (
                <li key={pt} data-point className="rounded-2xl bg-white/[0.04] p-6 ring-1 ring-inset ring-white/10">
                  <div className="flex items-center gap-3.5">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white/[0.06] ring-1 ring-inset ring-white/15">
                      <Icon size={19} strokeWidth={1.5} className="text-white" aria-hidden="true" />
                    </span>
                    <h4 data-point-header className="text-[16.5px] font-semibold leading-snug text-white">{headers[i]}</h4>
                  </div>
                  <p className="mt-4 text-[15px] leading-relaxed text-slate-300">{pt}</p>
                </li>
              );
            })}
            <li data-point className="flex items-start gap-4 rounded-2xl bg-white/[0.07] p-6 ring-1 ring-inset ring-white/15 sm:col-span-2 sm:items-center lg:col-span-3">
              <span className="relative grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white/[0.06] ring-1 ring-inset ring-white/15">
                <Sprout size={19} strokeWidth={1.5} className="text-white" aria-hidden="true" />
                <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 animate-pulse rounded-full bg-white" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h4 data-point-header className="text-[16.5px] font-semibold leading-snug text-white">{headers[headers.length - 1]}</h4>
                <p className="mt-1 text-[16px] font-medium leading-relaxed text-slate-200 sm:text-[17px]">{points[points.length - 1]}</p>
              </div>
            </li>
          </ul>
        </div>

        <div className="mt-16 grid grid-cols-1 gap-8 border-t border-white/10 pt-12 sm:mt-20 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <h3 className="text-[15px] font-semibold text-slate-300">{PROOF.commitment.lead}</h3>
            <p className="mt-3 font-serif text-[3rem] leading-[1] tracking-tight text-white sm:text-[4.25rem]">{PROOF.commitment.headline}</p>
          </div>
          <p className="text-[17px] leading-relaxed text-slate-300 lg:col-span-7 lg:pt-9 lg:text-[18px]">{PROOF.commitment.body}</p>
        </div>
      </div>
    </section>
  );
}
