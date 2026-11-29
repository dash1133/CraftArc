"use client";
// How it works · Define step 2, animated (Dash, 29 Nov 2026): your inputs go to the CraftArc Agent, the agent checks
// the framework (best practice, internal consistency, situational coverage), and out comes your firm's leadership model:
// ratings, competencies and skills (the schematic), and a knowledge base for deeper guidance.
import { LayoutGrid, MessagesSquare, MessageCircle, ClipboardList, Check, Gauge, BookOpen } from "lucide-react";
import { StepFrame, stepHeading } from "../parts";
import { StatusPill } from "../primitives";
import { useLoopClock } from "../useLoopClock";
import { SceneDots, SchematicGrid } from "./anim";

const PHASE_MS = [3200, 4400, 5200]; // inputs, checks, your model
const PERIOD = PHASE_MS.reduce((a, b) => a + b, 0);
const INPUTS = [
  { icon: LayoutGrid, label: "Structured leadership model" },
  { icon: MessagesSquare, label: "Unstructured leadership discussions" },
  { icon: MessageCircle, label: "Employee feedback" },
  { icon: ClipboardList, label: "Past employee surveys" },
];
const CHECKS = ["Alignment to best practices", "Internal consistency", "Situational coverage"];

export function DefineStep2() {
  const { ref, t } = useLoopClock(PERIOD, PHASE_MS[0] + PHASE_MS[1] + 3000);
  const phase = t < PHASE_MS[0] ? 0 : t < PHASE_MS[0] + PHASE_MS[1] ? 1 : 2;
  const inChecks = phase === 1 ? t - PHASE_MS[0] : phase === 2 ? 99999 : -1;

  return (
    <div ref={ref} style={{ width: "100%", height: "100%" }}>
      <StepFrame heading={stepHeading("Define", 2)} dots={<SceneDots count={3} active={phase} />}>
        {/* Inputs flowing into the CraftArc Agent, which then runs its checks */}
        <div className={`ck-scene ${phase < 2 ? "ck-scene-on" : ""}`} aria-hidden={phase === 2}>
          <svg width="556" height="306" viewBox="0 0 556 306" style={{ position: "absolute", inset: 0 }} aria-hidden="true">
            {INPUTS.map((_, i) => (
              <path key={i} className="ck-flowline" d={`M232 ${36 + i * 76} C 280 ${36 + i * 76}, 290 153, 326 153`} fill="none" stroke="#90a1b9" strokeWidth="1.6" strokeDasharray="4 5" style={{ opacity: phase === 0 && t < 300 + i * 250 ? 0 : 1, transition: "opacity .4s" }} />
            ))}
          </svg>
          {INPUTS.map(({ icon: Icon, label }, i) => {
            const shown = phase > 0 || t > 150 + i * 250;
            return (
              <div key={label} className="ck-input" style={{ top: 14 + i * 76, opacity: shown ? (phase === 1 ? 0.55 : 1) : 0, transform: shown ? "none" : "translateX(-8px)" }}>
                <span className="ck-input-ic"><Icon className="ck-ico" aria-hidden="true" /></span>{label}
              </div>
            );
          })}
          <div className="ck-agentbox" style={{ top: phase === 1 ? 62 : 112 }}>
            <b>CraftArc Agent</b>
            <span>{phase === 0 ? "Turns your inputs into one framework" : "Checking the framework"}</span>
            <div className="ck-checks" style={{ opacity: phase === 1 ? 1 : 0, maxHeight: phase === 1 ? 140 : 0, marginTop: phase === 1 ? 12 : 0, overflow: "hidden" }}>
              {CHECKS.map((c, i) => {
                const started = inChecks > 300 + i * 1100;
                const done = inChecks > 1000 + i * 1100;
                return (
                  <div key={c} className="ck-check" style={{ opacity: started ? 1 : 0.35 }}>
                    <span className={`ck-check-ic ${done ? "ck-done" : started ? "ck-busy" : ""}`}>{done && <Check className="ck-ico" aria-hidden="true" />}</span>
                    {c}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
        {/* Your firm's leadership model */}
        <div className={`ck-scene ${phase === 2 ? "ck-scene-on" : ""}`} aria-hidden={phase !== 2}>
          <div className="ck-card" style={{ overflow: "hidden" }}>
            <div className="ck-card-h" style={{ padding: "7px 12px" }}>
              <div className="ck-card-t"><b>Your firm&rsquo;s leadership model</b><span>Built by the CraftArc Agent from your inputs</span></div>
              <div className="ck-card-r"><StatusPill kind="progress">Ready for your review</StatusPill></div>
            </div>
            <div style={{ padding: "4px 12px 8px" }}>
              <ModelRow icon={Gauge} name="Ratings" line="Three levels, the same for every skill">
                <span className="ck-row" style={{ gap: 4 }}>{["Developing", "Proficient", "Distinctive"].map((l) => <span key={l} className="ck-lvl ck-lvl-none" style={{ fontSize: 10.5, padding: "3px 7px" }}>{l}</span>)}</span>
              </ModelRow>
              <ModelRow icon={LayoutGrid} name="Competencies and skills" line="What great looks like, at every level" block>
                <SchematicGrid first="Competency" groups={[{ rows: ["Investment Judgment", "People Leadership", "AI & Data Fluency"] }]} />
              </ModelRow>
              <ModelRow icon={BookOpen} name="Knowledge base" line="Deeper guidance from your policies and approved leadership discussions" last />
            </div>
          </div>
        </div>
      </StepFrame>
    </div>
  );
}

function ModelRow({ icon: Icon, name, line, children, block, last }: { icon: typeof Gauge; name: string; line: string; children?: React.ReactNode; block?: boolean; last?: boolean }) {
  return (
    <div style={{ padding: "5px 0", borderBottom: last ? 0 : "1px solid var(--ck-line)", display: "grid", gap: block ? 5 : 0 }}>
      <div style={{ display: "grid", gridTemplateColumns: "26px minmax(0,1fr) auto", gap: 9, alignItems: "center" }}>
        <span className="ck-theme-ic"><Icon className="ck-ico" aria-hidden="true" /></span>
        <div style={{ display: "grid", lineHeight: 1.3 }}><b style={{ fontSize: 12.5, color: "var(--ck-ink)" }}>{name}</b><span style={{ fontSize: 11.5, color: "var(--ck-muted)" }}>{line}</span></div>
        {!block && children}
      </div>
      {block && children}
    </div>
  );
}
