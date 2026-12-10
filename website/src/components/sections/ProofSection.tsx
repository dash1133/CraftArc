import { PROOF } from "@/content/copy";
import ExperienceCycle from "./ExperienceCycle";

/** 4. Proof: the context, what they tried, the commitment and the CraftArc experience. The firm is never named.
 *  Redesign of 2 Dec 2026: figures (each restates the Proof text) and the story as a numbered track
 *  (1 to 3, numbers from CSS). Light agentic theme (5 Dec 2026): the figures in a row under the heading, the story's
 *  numbers as squares joined by lines (solid, dashed, then orange for the commitment), and the CraftArc experience as
 *  a cycle of six results with "First cycle under way" as a status note (ExperienceCycle). Dash, 5 Dec 2026, chose
 *  the cycle, so Proof no longer fits one screen (his 1 Dec rule). Each result's short header was written by us at
 *  Dash's request (29 Nov 2026, PROOF.experience.headers). id="setup" is kept as a second anchor, because the
 *  footer's About link lands on /#setup. Dash, 10 Dec 2026 (reader review, point 3): three figures, with "Leaders first"
 *  in place of "2027" and "1st". Below 1024px the third spans both columns. */
export default function ProofSection() {
  const story = [PROOF.context, PROOF.tried];
  return (
    <section id="proof" className="relative overflow-hidden bg-ink text-white">
      <span id="setup" data-anchor aria-hidden="true" />
      <div className="dot-grid-dark pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="relative mx-auto flex max-w-[1200px] flex-col gap-12 px-5 py-16 sm:px-8 lg:gap-14 lg:py-[104px]">
        <div>
          <h2 className="font-display text-[2.3rem] leading-[1.12] sm:text-[2.75rem]">{PROOF.title}</h2>
          <dl data-metrics className="mt-7 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
            {PROOF.metrics.map((m, i) => (
              <div key={m.value} data-metric className="flex flex-col gap-1.5 rounded-2xl last:col-span-2 lg:last:col-span-1 border border-white/[0.14] bg-white/[0.06] px-5 py-[18px] sm:px-6 sm:py-[22px]">
                <dt className={`font-display text-[2rem] font-bold leading-none tracking-[-0.03em] sm:text-[2.75rem] ${i === 1 ? "text-accent" : "text-white"}`}>{m.value}</dt>
                <dd className="text-[13px] leading-[1.4] text-[#c9d3e8] sm:text-[14px]">{m.label}</dd>
              </div>
            ))}
          </dl>
        </div>

        <ol data-story className="proof-track grid grid-cols-1 gap-9 lg:grid-cols-3 lg:gap-5">
          {story.map((b, i) => (
            <li key={b.lead} className="flex flex-col gap-3.5">
              <span className="flex items-center gap-3" aria-hidden="true">
                <span className="proof-n" data-n={i + 1} />
                <span className={`proof-line ${i === 1 ? "proof-line-dash" : ""}`} />
              </span>
              <h3 className="font-display text-[20px] leading-tight">{b.lead}</h3>
              <p className="text-[15px] leading-relaxed text-[#c9d3e8]">{b.body}</p>
            </li>
          ))}
          <li data-commitment className="flex flex-col gap-3.5">
            <span className="flex items-center gap-3" aria-hidden="true">
              <span className="proof-n proof-n-last" data-n={3} />
              <span className="proof-line proof-line-last" />
            </span>
            <h3 className="font-display text-[20px] leading-tight">{PROOF.commitment.lead}</h3>
            <p className="font-display text-[1.625rem] font-bold leading-[1.2] text-white">{PROOF.commitment.headline}</p>
            <p className="text-[15px] leading-relaxed text-[#c9d3e8]">{PROOF.commitment.body}</p>
          </li>
        </ol>

        <ExperienceCycle />
      </div>
    </section>
  );
}
