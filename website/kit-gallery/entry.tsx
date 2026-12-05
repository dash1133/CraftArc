// Review gallery for the visual kit: the How it works step images, each beside its exact step text.
// Built by scripts/build_kit_gallery.mjs into one self-contained page (kit-gallery/dist/, not committed).
import { createRoot } from "react-dom/client";
import "@/components/kit/kit.css";
import "./gallery.css";
import { HOW } from "@/content/copy";
import ScaledCanvas from "@/components/kit/ScaledCanvas";
import { STEP_W, STEP_H } from "@/components/kit/parts";
import { DEFINE_STEPS } from "@/components/kit/steps/DefineSteps";
import { ASSESS_STEPS } from "@/components/kit/steps/AssessSteps";
import { PLAN_STEPS } from "@/components/kit/steps/PlanSteps";
import { GROW_STEPS } from "@/components/kit/steps/GrowSteps";

const BATCHES: { part: string; steps: (() => React.JSX.Element)[] }[] = [{ part: "Define", steps: DEFINE_STEPS }, { part: "Assess", steps: ASSESS_STEPS }, { part: "Plan", steps: PLAN_STEPS }, { part: "Grow", steps: GROW_STEPS }];

function Gallery() {
  return (
    <main className="g-page">
      <header className="g-head">
        <span className="g-stamp">All 21 images · ARC Visual System, Draft 4 · {new Date(2026, 11, 5).toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" })}</span>
        <h1>How it works · step images</h1>
        <p>Each image sits beside its step, at the size it has on the website (about 550 pixels wide). Since 5 Dec 2026 they use the parts of the ARC Visual System, Draft 4, and its website frame. Every name and number inside the images is sample data. The step text is your final copy, unchanged.</p>
      </header>
      {BATCHES.map(({ part, steps }) => {
        const howPart = HOW.parts.find((p) => p.name === part)!;
        return (
          <section key={part} className="g-part">
            <div className="g-part-h"><h2>{part}</h2><p>{howPart.line}</p><span>{steps.length} of {howPart.steps.length} images</span></div>
            {steps.map((Step, i) => (
              <article key={i} className="g-row" id={`${part.toLowerCase()}-${i + 1}`}>
                <div className="g-copy">
                  <span className="g-num">{i + 1}</span>
                  <div><b>{howPart.steps[i].title}</b> {howPart.steps[i].body}</div>
                </div>
                <div className="g-img">
                  <ScaledCanvas width={STEP_W} height={STEP_H} label={`${part} step ${i + 1} image`}><Step /></ScaledCanvas>
                  <span className="g-id">how-{part.toLowerCase()}-{i + 1} · sample data</span>
                </div>
              </article>
            ))}
          </section>
        );
      })}
    </main>
  );
}

createRoot(document.getElementById("kit-root")!).render(<Gallery />);
