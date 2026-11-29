import { TRUST } from "@/content/copy";
import ImageSlot from "../visuals/ImageSlot";

/** 6. Trust: the headline, the section's image slot, and the question-led answers. id="faq" is kept as an anchor,
 *  because the unchanged footer's FAQ link lands on /#faq. */
export default function TrustSection() {
  return (
    <section id="trust" className="border-t border-slate-200 bg-canvas">
      <span id="faq" data-anchor aria-hidden="true" />
      <div className="mx-auto max-w-[1200px] px-5 py-20 sm:px-8 sm:py-28">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-24">
              <p className="flex items-center gap-2 text-[15px] font-semibold text-ink-2">
                <span className="h-px w-6 bg-ink-2" aria-hidden="true" />
                {TRUST.title}
              </p>
              <h2 className="mt-4 font-serif text-[2.6rem] leading-[1.02] tracking-tight text-ink sm:text-[3.6rem]">{TRUST.headline}</h2>
              <ImageSlot id="trust" className="mt-10" />
            </div>
          </div>
          <dl className="divide-y divide-slate-200 border-y border-slate-200 lg:col-span-7">
            {TRUST.qa.map((x) => (
              <div key={x.q} className="py-7">
                <dt className="font-serif text-[1.6rem] leading-tight text-ink sm:text-[1.85rem]">{x.q}</dt>
                <dd className="mt-3 text-[16px] leading-relaxed text-ink-2">{x.a}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
