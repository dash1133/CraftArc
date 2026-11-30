"use client";
// The How it works step images (issue 021): each step's slot shows its animated product view from the visual kit,
// scaled from the 600x375 design to the slot's width. The views play only while on screen, and hold one complete
// frame with reduced motion. Every name and number in them is sample data, so the slot is marked data-sample and the
// title bar carries the "Illustrative Sample Data" badge. The kit's styles (kit.css, all under .ck) load in app/layout.tsx.
import ScaledCanvas from "@/components/kit/ScaledCanvas";
import { STEP_W, STEP_H, SampleBadgeContext } from "@/components/kit/parts";
import { DEFINE_STEPS } from "@/components/kit/steps/DefineSteps";
import { ASSESS_STEPS } from "@/components/kit/steps/AssessSteps";
import { PLAN_STEPS } from "@/components/kit/steps/PlanSteps";
import { GROW_STEPS } from "@/components/kit/steps/GrowSteps";

const BY_PART: Record<string, (() => React.JSX.Element)[]> = { define: DEFINE_STEPS, assess: ASSESS_STEPS, plan: PLAN_STEPS, grow: GROW_STEPS };

/** The step image for a slot id such as "how-assess-3", or null if the kit has none. */
export function hasStepVisual(id: string) {
  const m = /^how-(define|assess|plan|grow)-(\d+)$/.exec(id);
  return !!m && !!BY_PART[m[1]][Number(m[2]) - 1];
}

export default function StepVisual({ id, label }: { id: string; label: string }) {
  const m = /^how-(define|assess|plan|grow)-(\d+)$/.exec(id);
  const Step = m ? BY_PART[m[1]][Number(m[2]) - 1] : undefined;
  if (!Step) return null;
  return (
    <SampleBadgeContext.Provider value={true}>
      <ScaledCanvas width={STEP_W} height={STEP_H} label={label}>
        <Step />
      </ScaledCanvas>
    </SampleBadgeContext.Provider>
  );
}
