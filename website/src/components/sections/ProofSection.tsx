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
 *  content (PROOF.experience.headers). Dash, 1 Dec 2026: "i want the proof to fit in one screen", so on desktop
 *  the context, what they tried and the commitment share one row, and the experience is one grid of eight cells:
 *  its title, then the seven boxes. id="setup" is kept as a second anchor, because the unchanged footer's About link
 *  lands on /#setup. */
export default function ProofSection() {
  const { points, headers } = PROOF.experience;
  return (
    <section id="proof" className="relative overflow-hidden bg-ink text-white">
      <span id="setup" data-anchor aria-hidden="true" />
      <div className="pointer-events-none absolute inset-0 opacity-60" aria-hidden="true"
        style={{ background: "radial-gradient(60% 50% at 85% 0%, rgba(148,163,184,0.16), transparent 70%), radial-gradient(50% 40% at 0% 100%, rgba(148,163,184,0.10), transparent 70%)" }} />
      <div className="relative mx-auto max-w-[1200px] px-5 py-14 sm:px-8 lg:py-8">
        <h2 className="font-serif text-[2.6rem] leading-none tracking-tight sm:text-[3.25rem] lg:text-[2.4rem]">{PROOF.title}</h2>

        <div className="mt-7 grid grid-cols-1 gap-8 lg:mt-3 lg:grid-cols-3 lg:gap-10">
          {[PROOF.context, PROOF.tried].map((b) => (
            <article key={b.lead}>
              <h3 className="font-serif text-[1.75rem] leading-tight lg:text-[1.6rem]">{b.lead}</h3>
              <p className="mt-3 text-[15.5px] leading-relaxed text-slate-300 lg:mt-1.5 lg:text-[14px] lg:leading-[1.55]">
                {b.lead === PROOF.context.lead ? emphasize(b.body, "more than $5 billion in assets under management") : b.body}
              </p>
            </article>
          ))}
          <article data-commitment className="rounded-2xl bg-white/[0.06] p-5 ring-1 ring-inset ring-white/15 lg:p-4">
            <h3 className="text-[14px] font-semibold text-slate-300">{PROOF.commitment.lead}</h3>
            <p className="mt-1 font-serif text-[2.4rem] leading-[1.05] tracking-tight text-white lg:text-[1.8rem]">{PROOF.commitment.headline}</p>
            <p className="mt-2 text-[15px] leading-relaxed text-slate-300 lg:text-[13px] lg:leading-[1.5]">{PROOF.commitment.body}</p>
          </article>
        </div>

        <ul className="mt-8 grid grid-cols-1 gap-3 border-t border-white/10 pt-6 sm:grid-cols-2 lg:mt-4 lg:grid-cols-4 lg:gap-2.5 lg:pt-4">
          <li className="flex items-start sm:col-span-2 lg:col-span-1 lg:pr-4">
            <h3 className="font-serif text-[1.75rem] leading-tight lg:text-[1.6rem]">{PROOF.experience.lead}</h3>
          </li>
          {points.map((pt, i) => {
            const Icon = ICONS[i];
            const last = i === points.length - 1;
            return (
              <li key={pt} data-point className={`rounded-2xl p-5 ring-1 ring-inset lg:p-3 ${last ? "bg-white/[0.08] ring-white/20" : "bg-white/[0.04] ring-white/10"}`}>
                <div className="flex items-center gap-2.5">
                  <span className="relative grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white/[0.06] ring-1 ring-inset ring-white/15">
                    <Icon size={16} strokeWidth={1.5} className="text-white" aria-hidden="true" />
                    {last && <span className="absolute -right-0.5 -top-0.5 h-2 w-2 animate-pulse rounded-full bg-white" aria-hidden="true" />}
                  </span>
                  <h4 data-point-header className="text-[15.5px] font-semibold leading-snug text-white lg:text-[13.5px]">{headers[i]}</h4>
                </div>
                <p className={`mt-3 text-[14.5px] leading-relaxed lg:mt-1.5 lg:text-[12.5px] lg:leading-[1.45] ${last ? "font-medium text-slate-200" : "text-slate-300"}`}>{pt}</p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
