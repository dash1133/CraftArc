import { WHY_NOW } from "@/content/copy";

/** 2. Why now: three equal columns on desktop, one per lead-in with its paragraph, stacked on phones. No image
 *  (Dash, 29 Nov 2026: "a simple section of 3 columns ... Maybe we don't have an image"). Each lead-in sits above
 *  its rule, and the section is compact, so Why now and What makes us distinctive almost share one screen
 *  (Dash, 1 Dec 2026). */
export default function WhyNowSection() {
  return (
    <section id="why-now" className="bg-white">
      <div className="mx-auto max-w-[1200px] px-5 py-12 sm:px-8 lg:py-12">
        <h2 className="font-serif text-[2.6rem] leading-none tracking-tight text-ink sm:text-[3.25rem]">{WHY_NOW.title}</h2>
        <div className="mt-7 grid grid-cols-1 gap-8 lg:mt-8 lg:grid-cols-3 lg:gap-10" data-columns>
          {WHY_NOW.items.map((it) => {
            const verify = "verify" in it ? it.verify : null;
            const [before, after] = verify ? it.body.split(verify.text) : [it.body, ""];
            return (
              <article key={it.lead} data-column>
                <h3 data-lead className="border-b-2 border-ink pb-3 font-serif text-[1.6rem] leading-tight text-ink sm:text-[1.7rem]">{it.lead}</h3>
                <p className="mt-4 text-[15px] leading-relaxed text-ink-2">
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
