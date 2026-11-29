"use client";
// How it works · Define step 3, simulated (Dash, 30 Nov 2026): an employee in self-review, by voice. The CraftArc Agent asks
// about their underwriting on a deal and for the specifics. They ask first what is expected of them, then one level deeper.
// The agent checks its knowledge base (the leadership framework, HR policies, approved leadership discussions) and quotes the references exactly,
// so the answer is not its own interpretation, and points to HR for more. Sample people and wording, masked competencies.
import { BookOpen, FileText } from "lucide-react";
import { StepFrame, stepHeading, type OrbState } from "../parts";
import { useLoopClock } from "../useLoopClock";
import { VoiceSession, AgentSays, PersonSays } from "./VoiceSession";

type Msg =
  | { at: number; kind: "agent"; text: string }
  | { at: number; kind: "user"; text: string }
  | { at: number; kind: "lookup" }
  | { at: number; kind: "quotes" };

const MSGS: Msg[] = [
  { at: 0, kind: "agent", text: "In the Harbor deal, could you highlight your role in underwriting?" },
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
  return (
    <div ref={ref} style={{ width: "100%", height: "100%" }}>
      <StepFrame heading={stepHeading("Define", 3)}>
        <div style={{ height: 302 }}>
          <VoiceSession who="Alex Kim · Managing Director" orb={orbAt(t)}>
            {MSGS.filter((m) => m.at <= t).map((m) => <Message key={m.at} m={m} />)}
          </VoiceSession>
        </div>
      </StepFrame>
    </div>
  );
}

function Message({ m }: { m: Msg }) {
  if (m.kind === "user") return <PersonSays initial="A">{m.text}</PersonSays>;
  if (m.kind === "lookup") {
    return (
      <AgentSays>
        Let me check the knowledge base.
        <div className="ck-row" style={{ gap: 5, marginTop: 5, flexWrap: "wrap" }}>
          <span className="ck-src"><BookOpen className="ck-ico" aria-hidden="true" />Leadership framework</span>
          <span className="ck-src"><FileText className="ck-ico" aria-hidden="true" />HR policies</span>
          <span className="ck-src"><BookOpen className="ck-ico" aria-hidden="true" />Approved leadership discussions</span>
        </div>
      </AgentSays>
    );
  }
  if (m.kind === "quotes") {
    return (
      <AgentSays>
        Based on the knowledge base, here are two references, and I quote:
        <div className="ck-quote">
          <q>If the price only works on the base case, we have not underwritten it. The deal has to hold if the plan slips a year.</q>
          <span>Approved leadership discussion · 12 Mar 2026</span>
        </div>
        <div className="ck-quote">
          <q>Distinctive means colleagues have seen the person change a price, a structure or a decision because of their own downside analysis.</q>
          <span>HR policy · Ratings handbook, section 2</span>
        </div>
      </AgentSays>
    );
  }
  return <AgentSays>{m.text}</AgentSays>;
}
