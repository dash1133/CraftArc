"use client";
// How it works · Define step 3, simulated (Dash, 30 Nov 2026): an employee in self-review, by voice. They describe a deal,
// the CraftArc Agent notes the evidence against a skill, they ask what the target means, then ask one level deeper.
// The agent checks its knowledge base (leadership meeting transcripts, HR guidance) and quotes the references exactly,
// so the answer is not its own interpretation, and points to HR for more. Sample people and wording, masked competencies.
import { BookOpen, FileText } from "lucide-react";
import { StepFrame, stepHeading, VoiceOrb, VoiceComposer, type OrbState } from "../parts";
import { useLoopClock } from "../useLoopClock";

type Msg =
  | { at: number; kind: "agent"; text: string; chip?: string }
  | { at: number; kind: "user"; text: string }
  | { at: number; kind: "lookup" }
  | { at: number; kind: "quotes" };

const MSGS: Msg[] = [
  { at: 0, kind: "agent", text: "In Project Harbor, could you highlight your role in underwriting?" },
  { at: 2600, kind: "user", text: "Yes. I pushed back on the lender terms, and we repriced the deal before signing." },
  { at: 5200, kind: "agent", text: "Can you describe the specific terms, and what you did to reprice the deal?" },
  { at: 8000, kind: "user", text: "I will answer that, but first, what is expected of me in my role, as far as underwriting is concerned?" },
  { at: 10800, kind: "agent", text: "For your role as Managing Director, the bar is high: the target is to be Distinctive. You hold every deal to its downside case, and colleagues bring you their cases to test." },
  { at: 14600, kind: "user", text: "What do you really mean by holding a deal to its downside case?" },
  { at: 16800, kind: "lookup" },
  { at: 18600, kind: "quotes" },
  { at: 22400, kind: "agent", text: "For anything more, you can always reach out to HR." },
];
const PERIOD = 27500;

function orbAt(t: number): OrbState {
  if ((t >= 2600 && t < 5000) || (t >= 8000 && t < 10600) || (t >= 14600 && t < 16600)) return "listening";
  if (t >= 16800 && t < 18600) return "thinking";
  return "speaking";
}

export function DefineStep3() {
  const { ref, t } = useLoopClock(PERIOD, 21800);
  const shown = MSGS.filter((m) => m.at <= t);
  return (
    <div ref={ref} style={{ width: "100%", height: "100%" }}>
      <StepFrame heading={stepHeading("Define", 3)}>
        <div className="ck-card" style={{ height: 306, display: "grid", gridTemplateRows: "auto minmax(0,1fr) auto", overflow: "hidden" }}>
          <div className="ck-row" style={{ padding: "6px 12px", borderBottom: "1px solid var(--ck-line)", gap: 8 }}>
            <b style={{ fontSize: 12.5 }}>Self-review</b><span className="ck-small" style={{ fontSize: 11 }}>CraftArc Agent</span>
            <span className="ck-small" style={{ marginLeft: "auto", fontSize: 11 }}>Alex Kim · Managing Director</span>
          </div>
          <div className="ck-convo" style={{ padding: "8px 12px 4px" }}>
            {shown.map((m) => <Message key={m.at} m={m} />)}
          </div>
          <div style={{ display: "grid", justifyItems: "center", gap: 5, padding: "3px 12px 8px" }}>
            <VoiceOrb state={orbAt(t)} size={22} label inline />
            <div style={{ width: "100%" }}><VoiceComposer compact placeholder="Tell me about your work this review period…" /></div>
          </div>
        </div>
      </StepFrame>
    </div>
  );
}

function Message({ m }: { m: Msg }) {
  if (m.kind === "user") {
    return (
      <>
        <div className="ck-msg-u ck-fade-in"><span>{m.text}</span><i>A</i></div>
        <div className="ck-heard ck-fade-in">✓ Listening</div>
      </>
    );
  }
  if (m.kind === "lookup") {
    return (
      <div className="ck-msg-a ck-fade-in">
        Let me check the knowledge base.
        <div className="ck-row" style={{ gap: 5, marginTop: 5, flexWrap: "wrap" }}>
          <span className="ck-src"><BookOpen className="ck-ico" aria-hidden="true" />Leadership meeting transcripts</span>
          <span className="ck-src"><FileText className="ck-ico" aria-hidden="true" />HR guidance</span>
        </div>
      </div>
    );
  }
  if (m.kind === "quotes") {
    return (
      <div className="ck-msg-a ck-fade-in">
        Based on the knowledge base, here are two references, and I quote:
        <div className="ck-quote">
          <q>If the price only works on the base case, we have not underwritten it. The deal has to hold if the plan slips a year.</q>
          <span>Leadership meeting transcript · 12 Mar 2026</span>
        </div>
        <div className="ck-quote">
          <q>Distinctive means colleagues have seen the person change a price, a structure or a decision because of their own downside analysis.</q>
          <span>HR guidance · Ratings handbook, section 2</span>
        </div>
      </div>
    );
  }
  return (
    <div className="ck-msg-a ck-fade-in">
      {m.text}
      {m.chip && <div style={{ marginTop: 5 }}><span className="ck-pill ck-pill-covered" style={{ padding: "3px 7px", fontSize: 10.5 }}>{m.chip}</span></div>}
    </div>
  );
}
