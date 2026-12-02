"use client";
// The How it works step images (issue 021): each step's slot shows its animated product view from the visual kit,
// scaled from the 600x375 design to the slot's width. The views play only while on screen, and hold one complete
// frame with reduced motion. Every name and number in them is sample data, so the slot is marked data-sample and the
// title bar carries the "Illustrative Sample Data" badge. The kit's styles (kit.css, all under .ck) load in app/layout.tsx.
import ScaledCanvas from "@/components/kit/ScaledCanvas";
import { STEP_W, STEP_H, SampleBadgeContext } from "@/components/kit/parts";
import { StillContext } from "@/components/kit/useLoopClock";
import { DEFINE_STEPS } from "@/components/kit/steps/DefineSteps";
import { ASSESS_STEPS } from "@/components/kit/steps/AssessSteps";
import { PLAN_STEPS } from "@/components/kit/steps/PlanSteps";
import { GROW_STEPS } from "@/components/kit/steps/GrowSteps";

const BY_PART: Record<string, (() => React.JSX.Element)[]> = { define: DEFINE_STEPS, assess: ASSESS_STEPS, plan: PLAN_STEPS, grow: GROW_STEPS };

/** The step image for a slot id such as "how-assess-3". The hero film's poster (redesign of 2 Dec 2026: "the real
 *  Self-assessment screen") is Assess step 1, held still. */
function stepFor(id: string) {
  if (id === "hero-video") return ASSESS_STEPS[0];
  const m = /^how-(define|assess|plan|grow)-(\d+)$/.exec(id);
  return m ? BY_PART[m[1]][Number(m[2]) - 1] : undefined;
}

export default function StepVisual({ id, label, still = false }: { id: string; label: string; still?: boolean }) {
  const Step = stepFor(id);
  if (!Step) return null;
  return (
    <SampleBadgeContext.Provider value={true}>
      <StillContext.Provider value={still}>
        <ScaledCanvas width={STEP_W} height={STEP_H} label={label}>
          <Step />
        </ScaledCanvas>
      </StillContext.Provider>
    </SampleBadgeContext.Provider>
  );
}
