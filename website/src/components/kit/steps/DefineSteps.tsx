// How it works · Define: one image per step (600x375 design, 16:10). Sample data only.
import { HelpCircle, Lightbulb, MessageSquare, Check, Users } from "lucide-react";
import { EVALUATOR } from "@/content/sampleProduct";
import { Card, StepFrame, Flow, SourceChip, stepHeading } from "../parts";
import { StatusPill } from "../primitives";
import { DefineStep1 } from "./DefineStep1Anim";
import { DefineStep2 } from "./DefineStep2Anim";
import { DefineStep3 } from "./DefineStep3Anim";


/** Step 4: the same standard and message, in each person's own language. */
export function DefineStep4() {
  const cards = [
    { code: "EN", text: "Makes a clear call on every deal they lead, and explains the reasoning." },
    { code: "DE", text: "Trifft bei jedem Deal, den die Person leitet, eine klare Entscheidung und begründet sie." },
    { code: "ES", text: "Toma una decisión clara en cada operación que dirige y explica su razonamiento." },
    { code: "FR", text: "Prend une décision claire sur chaque opération qu'il dirige et en explique le raisonnement." },
  ];
  return (
    <StepFrame heading={stepHeading("Define", 4)}>
      <div className="ck-row" style={{ justifyContent: "space-between", marginBottom: 12 }}>
        <div className="ck-card-t"><b style={{ fontSize: 14 }}>Investment Judgment · Proficient</b><span>Underwriting Discipline</span></div>
        <span className="ck-pill ck-pill-done" style={{ padding: "5px 9px" }}><Check className="ck-ico" aria-hidden="true" />One standard, 4 languages</span>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
        {cards.map((c) => (
          <div key={c.code} className="ck-card" style={{ padding: "11px 13px", display: "grid", gap: 7, alignContent: "start", minHeight: 118 }}>
            <span className={`ck-lang ${c.code === "EN" ? "ck-lang-on" : ""}`} style={{ justifySelf: "start" }}>{c.code}</span>
            <span style={{ fontSize: 13, color: "var(--ck-ink-2)", lineHeight: 1.45 }}>{c.text}</span>
          </div>
        ))}
      </div>
    </StepFrame>
  );
}

/** Step 5: close the learning loop. After each cycle the agent groups every conversation by theme. */
export function DefineStep5() {
  const themes = [
    { icon: HelpCircle, t: "Points of confusion", s: "“What counts as a qualified lead?” came up most.", n: "12" },
    { icon: Lightbulb, t: "Suggested new competencies", s: "Data storytelling, and client empathy.", n: "7" },
    { icon: MessageSquare, t: "How people experienced it", s: "Most found the dialogue fairer than the old forms.", n: "38/45" },
  ];
  return (
    <StepFrame heading={stepHeading("Define", 5)}>
      <Card title="FY26 cycle · what the conversations said" sub="CraftArc Agent · grouped by theme" right={<SourceChip>45 conversations</SourceChip>} style={{ height: "100%" }} pad={12}>
        <div>
          {themes.map(({ icon: Icon, t, s, n }) => (
            <div key={t} className="ck-theme">
              <span className="ck-theme-ic"><Icon className="ck-ico" aria-hidden="true" /></span>
              <div><b>{t}</b><span>{s}</span></div>
              <span className="ck-n">{n}</span>
            </div>
          ))}
        </div>
        <div className="ck-row" style={{ marginTop: 10, justifyContent: "space-between" }}>
          <span className="ck-small">Proposed for version 3 · your leadership team decides</span>
          <span className="ck-btn ck-btn-primary" style={{ padding: "7px 11px", fontSize: 12.5 }}>Review changes</span>
        </div>
      </Card>
    </StepFrame>
  );
}

/** Step 6: roll out every change with far less effort. The new standard reaches every conversation. */
export function DefineStep6() {
  const reach = [
    ["Self-assessments", "45"],
    ["Contributor interviews", "120"],
    ["Coaching conversations", "45"],
  ];
  return (
    <StepFrame heading={stepHeading("Define", 6)}>
      <div className="ck-row" style={{ alignItems: "center", gap: 12, height: "100%" }}>
        <Card title="Version 3" sub={`Approved by ${EVALUATOR.name} · 2 Dec`} right={<StatusPill kind="done" icon>Approved</StatusPill>} style={{ width: 252 }} pad={12}>
          <div className="ck-stack-v" style={{ gap: 7, fontSize: 12.5, lineHeight: 1.45 }}>
            <span className="ck-caps" style={{ fontSize: 10.5 }}>Origination &amp; Relationships · Proficient</span>
            <span className="ck-diff-old">Builds a network of advisors.</span>
            <span className="ck-diff-new">Brings two qualified leads a quarter from their own network.</span>
          </div>
        </Card>
        <Flow length={34} />
        <Card title="Carried into every conversation" sub="Applied the same way, from today" style={{ flex: 1 }} pad={10}>
          <div>
            {reach.map(([k, v]) => (
              <div key={k} className="ck-okrow"><span className="ck-ok"><Check className="ck-ico" aria-hidden="true" /></span>{k}<b>{v}</b></div>
            ))}
            <div className="ck-okrow" style={{ background: "var(--ck-wash)", margin: "4px -10px -10px", padding: "9px 10px" }}>
              <span className="ck-ok" style={{ background: "#fff", color: "var(--ck-ink-2)", boxShadow: "inset 0 0 0 1px var(--ck-line-2)" }}><Users className="ck-ico" aria-hidden="true" /></span>
              Guides rewritten, people retrained<b style={{ fontSize: 16 }}>0</b>
            </div>
          </div>
        </Card>
      </div>
    </StepFrame>
  );
}

export const DEFINE_STEPS = [DefineStep1, DefineStep2, DefineStep3, DefineStep4, DefineStep5, DefineStep6];
