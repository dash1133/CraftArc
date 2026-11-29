import { WHY_NOW } from "@/content/copy";
import ImageSlot from "../visuals/ImageSlot";

/** 2. Why now: three paragraphs, each led by its opening sentence, beside the section's image slot. */
export default function WhyNowSection() {
  return (
    <section id="why-now" className="bg-white">
      <div className="mx-auto max-w-[1200px] px-5 py-20 sm:px-8 sm:py-28">
        <h2 className="font-serif text-[2.6rem] leading-none tracking-tight text-ink sm:text-6xl">{WHY_NOW.title}</h2>
        <div className="mt-10 grid grid-cols-1 gap-10 lg:mt-14 lg:grid-cols-12 lg:gap-14">
          <div className="divide-y divide-slate-200 border-y border-slate-200 lg:col-span-7">
            {WHY_NOW.items.map((it) => {
              const verify = "verify" in it ? it.verify : null;
              const [before, after] = verify ? it.body.split(verify.text) : [it.body, ""];
              return (
                <article key={it.lead} className="py-8 first:pt-7">
                  <h3 className="font-serif text-[1.75rem] leading-tight text-ink sm:text-[2rem]">{it.lead}</h3>
                  <p className="mt-3 text-[17px] leading-relaxed text-ink-2">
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
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-24">
              <ImageSlot id="why-now" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
