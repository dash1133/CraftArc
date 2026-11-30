// How it works · Assess: one image per step (600x375 design, 16:10). Sample data only.
import { Card, StepFrame, VoiceOrb, stepHeading } from "../parts";
import { EvidenceTag } from "../primitives";

/** Step 3 (placeholder until Dash sends a real interview transcript and summary): the agent gathers the evidence and tags each fact: seen first-hand, heard from others, or opinion. */
export function AssessStep3() {
  const facts = [
    { k: "seen" as const, t: "Jordan rebuilt the Harbor model overnight when the lender cut the leverage." },
    { k: "heard" as const, t: "The CFO told Sam the board pack was the clearest they had seen." },
    { k: "opinion" as const, t: "I think Jordan is ready to lead a deal." },
  ];
  return (
    <StepFrame heading={stepHeading("Assess", 3)}>
      <Card icon={<VoiceOrb state="speaking" size={26} />} title="Contributor interview · Lena Ortiz" sub="CraftArc Agent is asking about Investment Judgment" right={<span className="ck-livetag"><i />Live</span>} pad={12}>
        <div className="ck-stack-v" style={{ gap: 8 }}>
          {facts.map((f) => (
            <div key={f.k} style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr) auto", gap: 10, alignItems: "center", padding: "8px 10px", borderRadius: 8, background: "var(--ck-wash)", border: "1px solid var(--ck-line)" }}>
              <span style={{ fontSize: 12.5, color: "var(--ck-ink-2)", lineHeight: 1.4 }}>{f.t}</span>
              <EvidenceTag kind={f.k} label />
            </div>
          ))}
          <div className="ck-row" style={{ justifyContent: "space-between", marginTop: 2 }}>
            <span className="ck-small" style={{ fontSize: 11.5 }}>Every input weighed the same way · checked for bias</span>
            <span className="ck-evs"><EvidenceTag kind="seen" count={4} /><EvidenceTag kind="heard" count={2} /><EvidenceTag kind="opinion" count={1} /></span>
          </div>
        </div>
      </Card>
    </StepFrame>
  );
}

import { AssessStep1 } from "./AssessStep1Anim";
import { AssessStep2 } from "./AssessStep2Anim";
import { AssessStep4, AssessStep5 } from "./AssessStep45Anim";
import { AssessStep6, AssessStep7 } from "./AssessStep67Anim";
export const ASSESS_STEPS = [AssessStep1, AssessStep2, AssessStep3, AssessStep4, AssessStep5, AssessStep6, AssessStep7];
