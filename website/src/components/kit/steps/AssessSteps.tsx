// How it works · Assess: one image per step (600x375 design, 16:10). Sample data only.
import { Mail, CalendarDays, Check, Plus, FileText, Lock, Send, Flag } from "lucide-react";
import { EVALUATOR, SUBJECT } from "@/content/sampleProduct";
import { Card, StepFrame, Flow, VoiceCircle, AgentBubble, YouBubble, stepHeading } from "../parts";
import { StatusPill, EvidenceTag, RatingScale, LevelChip } from "../primitives";

/** Step 1: self-assessment. The agent pulls the year together from emails and conversations. */
export function AssessStep1() {
  const found = [
    { icon: Mail, t: "Harbor IC memo", s: "Email · 12 Mar" },
    { icon: CalendarDays, t: "Board prep with Sam", s: "Meeting · 4 Jun" },
    { icon: Mail, t: "Lender call notes", s: "Email · 19 Sep" },
  ];
  return (
    <StepFrame heading={stepHeading("Assess", 1)}>
      <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1.15fr) minmax(0,.85fr)", gap: 14, alignItems: "center" }}>
        <Card icon={<VoiceCircle state="listening" size={28} />} title="Self-assessment" sub="CraftArc Agent · FY26" pad={12}>
          <div className="ck-stack-v" style={{ gap: 9 }}>
            <AgentBubble source="14 moments">From your email and meetings this year, I found moments that speak to Investment Judgment. Shall we start with the Harbor deal?</AgentBubble>
            <YouBubble>Yes. I pushed back on the lender terms there.</YouBubble>
          </div>
        </Card>
        <div className="ck-stack-v" style={{ gap: 8 }}>
          <span className="ck-caps" style={{ fontSize: 10.5 }}>Pulled from your year</span>
          {found.map(({ icon: Icon, t, s }) => (
            <div key={t} className="ck-note" style={{ display: "flex", gap: 9, alignItems: "center", padding: "8px 10px" }}>
              <span className="ck-theme-ic" style={{ width: 24, height: 24 }}><Icon className="ck-ico" style={{ width: 13, height: 13 }} aria-hidden="true" /></span>
              <div style={{ display: "grid", lineHeight: 1.3 }}><b style={{ fontSize: 12.5, color: "var(--ck-ink)" }}>{t}</b><span style={{ fontSize: 11.5, color: "var(--ck-muted)" }}>{s}</span></div>
            </div>
          ))}
          <span className="ck-small" style={{ fontSize: 11.5 }}>+ 11 more moments</span>
        </div>
      </div>
    </StepFrame>
  );
}

/** Step 2: the evaluator designs the feedback with the agent: the questions, who takes part, and coverage. */
export function AssessStep2() {
  const people = [
    { n: "Lena Ortiz", r: "Principal · Harbor deal team", on: true },
    { n: "Sam Patel", r: "MD · first 100 days", on: true },
    { n: "Mia Chen", r: "Associate · reports to Jordan", on: true },
    { n: "Ravi Menon", r: "MD · banker meetings", on: false },
  ];
  const cover = [
    { c: "Investment Judgment", ok: true },
    { c: "People Leadership", ok: true },
    { c: "Origination & Relationships", ok: false },
  ];
  return (
    <StepFrame heading={stepHeading("Assess", 2)}>
      <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1.1fr) minmax(0,.9fr)", gap: 12, alignItems: "start" }}>
        <Card title="Who should take part" sub={`Feedback for ${SUBJECT.name} · suggested by CraftArc Agent`} pad={10}>
          <div>
            {people.map((p) => (
              <div key={p.n} className="ck-okrow" style={{ padding: "6px 0" }}>
                <span className="ck-ok" style={p.on ? undefined : { background: "#fff", color: "var(--ck-blue)", boxShadow: "inset 0 0 0 1.5px var(--ck-blue)" }}>
                  {p.on ? <Check className="ck-ico" aria-hidden="true" /> : <Plus className="ck-ico" aria-hidden="true" />}
                </span>
                <div style={{ display: "grid", lineHeight: 1.25 }}><span style={{ color: "var(--ck-ink)", fontWeight: 600 }}>{p.n}</span><span style={{ fontSize: 11.5, color: "var(--ck-muted)" }}>{p.r}</span></div>
              </div>
            ))}
          </div>
        </Card>
        <div className="ck-stack-v" style={{ gap: 10 }}>
          <Card title="Coverage check" pad={10}>
            <div className="ck-stack-v" style={{ gap: 7 }}>
              {cover.map((c) => (
                <div key={c.c} className="ck-row" style={{ justifyContent: "space-between", fontSize: 12, gap: 6 }}>
                  <span style={{ color: "var(--ck-ink-2)" }}>{c.c}</span>
                  {c.ok ? <StatusPill kind="covered">Covered</StatusPill> : <StatusPill kind="required">Gap</StatusPill>}
                </div>
              ))}
            </div>
          </Card>
          <AgentBubble>Nobody on the list saw the banker meetings. Add Ravi Menon?</AgentBubble>
        </div>
      </div>
    </StepFrame>
  );
}

/** Step 3: the agent gathers the evidence and tags each fact: seen first-hand, heard from others, or opinion. */
export function AssessStep3() {
  const facts = [
    { k: "seen" as const, t: "Jordan rebuilt the Harbor model overnight when the lender cut the leverage." },
    { k: "heard" as const, t: "The CFO told Sam the board pack was the clearest they had seen." },
    { k: "opinion" as const, t: "I think Jordan is ready to lead a deal." },
  ];
  return (
    <StepFrame heading={stepHeading("Assess", 3)}>
      <Card icon={<VoiceCircle state="speaking" size={26} />} title="Contributor interview · Lena Ortiz" sub="CraftArc Agent is asking about Investment Judgment" right={<span className="ck-livetag"><i />Live</span>} pad={12}>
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

/** Step 4: the agent turns dozens of inputs into one coherent draft, in the evaluator's voice. */
export function AssessStep4() {
  const inputs = ["Lena Ortiz · interview", "Sam Patel · interview", "Mia Chen · interview", "Self-assessment", "Last year's review"];
  return (
    <StepFrame heading={stepHeading("Assess", 4)}>
      <div className="ck-row" style={{ alignItems: "center", gap: 12 }}>
        <div className="ck-stack-v" style={{ width: 172, gap: 6 }}>
          <span className="ck-caps" style={{ fontSize: 10.5 }}>38 inputs</span>
          {inputs.map((x, i) => (
            <div key={x} className="ck-note" style={{ padding: "6px 9px", display: "flex", alignItems: "center", gap: 7, marginLeft: i % 2 ? 10 : 0, fontSize: 12 }}>
              <FileText className="ck-ico" style={{ width: 13, height: 13, color: "var(--ck-muted)" }} aria-hidden="true" />{x}
            </div>
          ))}
        </div>
        <div className="ck-stack-v" style={{ justifyItems: "center", gap: 6 }}><VoiceCircle state="thinking" size={30} /><Flow length={30} /></div>
        <Card title="Draft assessment" sub={`${SUBJECT.name} · in ${EVALUATOR.name}'s voice`} right={<StatusPill kind="progress">Draft</StatusPill>} style={{ flex: 1 }} pad={12}>
          <div className="ck-stack-v" style={{ gap: 8, fontSize: 12.5, color: "var(--ck-ink-2)", lineHeight: 1.45 }}>
            <span className="ck-caps" style={{ fontSize: 10.5 }}>Investment Judgment</span>
            <p>Jordan makes clear calls under pressure. Three colleagues saw it first-hand on Harbor.</p>
            <div className="ck-row" style={{ gap: 6, flexWrap: "wrap" }}>
              <span className="ck-pill ck-pill-covered" style={{ padding: "4px 8px" }}>3 agree</span>
              <span className="ck-pill ck-pill-probe" style={{ padding: "4px 8px" }}>1 differs: board updates</span>
            </div>
            <div className="ck-row" style={{ justifyContent: "space-between", alignItems: "center", marginTop: 2 }}>
              <span className="ck-small" style={{ fontSize: 11.5 }}>Read so far</span>
              <div style={{ width: 150 }}><RatingScale rating={1} target={1} /></div>
            </div>
          </div>
        </Card>
      </div>
    </StepFrame>
  );
}

/** Step 5: two versions of the same assessment, both approved by the evaluator. */
export function AssessStep5() {
  const Doc = ({ title, sub, lines, lock }: { title: string; sub: string; lines: string[]; lock?: boolean }) => (
    <Card title={title} sub={sub} right={lock ? <Lock className="ck-ico" style={{ color: "var(--ck-muted)" }} aria-hidden="true" /> : undefined} pad={12} style={{ flex: 1 }}>
      <div className="ck-stack-v" style={{ gap: 8, fontSize: 12.5, color: "var(--ck-ink-2)", lineHeight: 1.45 }}>
        {lines.map((l) => <p key={l}>{l}</p>)}
        <div className="ck-line" />
        <div className="ck-row" style={{ gap: 6, fontSize: 12, color: "var(--ck-above)", fontWeight: 600 }}><Check className="ck-ico" style={{ width: 14, height: 14 }} aria-hidden="true" />Approved by {EVALUATOR.name}</div>
      </div>
    </Card>
  );
  return (
    <StepFrame heading={stepHeading("Assess", 5)}>
      <div className="ck-row" style={{ alignItems: "stretch", gap: 12 }}>
        <Doc title="Executive committee" sub="Full and frank" lock lines={["Board updates arrive late on two deals. Two contributors raised it, one saw it first-hand.", "Strongest on judgment under pressure, seen first-hand by three colleagues."]} />
        <Doc title={`For ${SUBJECT.name.split(" ")[0]}`} sub="Written the way Jordan prefers" lines={["Your calls under pressure stood out on Harbor. Colleagues saw it first-hand.", "Next: send board updates two days earlier, starting with the Q1 pack."]} />
      </div>
    </StepFrame>
  );
}

/** Step 6: anyone can request a checkpoint mid-cycle to gather their own interim feedback. */
export function AssessStep6() {
  return (
    <StepFrame heading={stepHeading("Assess", 6)}>
      <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr) minmax(0,1fr)", gap: 14, alignItems: "center" }}>
        <Card title="Request a checkpoint" sub={`${SUBJECT.name} · mid-cycle`} pad={12}>
          <div className="ck-stack-v" style={{ gap: 9, fontSize: 12.5 }}>
            <span className="ck-caps" style={{ fontSize: 10.5 }}>On</span>
            <div className="ck-row" style={{ gap: 6, flexWrap: "wrap" }}>
              <span className="ck-sc-chip ck-sc-chip-on">Origination &amp; Relationships</span>
              <span className="ck-sc-chip">People Leadership</span>
            </div>
            <span className="ck-caps" style={{ fontSize: 10.5 }}>Ask</span>
            <div className="ck-row" style={{ gap: 4 }}>{["SP", "LO", "RM"].map((x) => <span key={x} className="ck-ini">{x}</span>)}<span className="ck-small" style={{ marginLeft: 4 }}>3 colleagues</span></div>
            <span className="ck-btn ck-btn-primary" style={{ justifySelf: "start", padding: "8px 12px", fontSize: 12.5 }}><Send className="ck-ico" style={{ width: 14, height: 14 }} aria-hidden="true" />Request checkpoint</span>
          </div>
        </Card>
        <div className="ck-stack-v" style={{ gap: 10 }}>
          <AgentBubble>Done. I will speak with Sam, Lena and Ravi this week and share what they saw by Friday.</AgentBubble>
          <div className="ck-note" style={{ display: "grid", gap: 6 }}>
            <div className="ck-row" style={{ justifyContent: "space-between" }}><b style={{ fontSize: 12.5, color: "var(--ck-ink)" }}>Checkpoint · Origination</b><StatusPill kind="progress">1 of 3 in</StatusPill></div>
            <div className="ck-meter"><i style={{ width: "33%" }} /></div>
          </div>
        </div>
      </div>
    </StepFrame>
  );
}

/** Step 7: evaluators set checkpoints between reviews where performance is in doubt, until it is resolved. */
export function AssessStep7() {
  const points = [
    { t: "Checkpoint 1", d: "Feb", r: 0 as const },
    { t: "Checkpoint 2", d: "Apr", r: 0 as const },
    { t: "Checkpoint 3", d: "Jun", r: 1 as const },
  ];
  return (
    <StepFrame heading={stepHeading("Assess", 7)}>
      <Card icon={<span className="ck-theme-ic"><Flag className="ck-ico" aria-hidden="true" /></span>} title="Checkpoints · Alex Rivera" sub={`Set by ${EVALUATOR.name} · Deal Execution`} right={<StatusPill kind="done" icon>Resolved</StatusPill>} pad={14}>
        <div style={{ position: "relative", display: "grid", gridTemplateColumns: "repeat(3, minmax(0,1fr))", gap: 12 }}>
          <div style={{ position: "absolute", left: "16%", right: "16%", top: 15, height: 2, background: "var(--ck-line-2)" }} aria-hidden="true" />
          {points.map((p, i) => (
            <div key={p.t} className="ck-stack-v" style={{ justifyItems: "center", gap: 8, textAlign: "center" }}>
              <span style={{ position: "relative", width: 30, height: 30, borderRadius: "50%", display: "grid", placeItems: "center", fontSize: 12, fontWeight: 700, background: i === 2 ? "var(--ck-at-bg)" : "var(--ck-below-bg)", color: i === 2 ? "var(--ck-blue-700)" : "var(--ck-below-ink)", boxShadow: "0 0 0 3px #fff" }}>{i + 1}</span>
              <b style={{ fontSize: 12.5 }}>{p.t} · {p.d}</b>
              <LevelChip rating={p.r} target={1} />
              <div style={{ width: "88%" }}><RatingScale rating={p.r} target={1} /></div>
            </div>
          ))}
        </div>
        <div className="ck-row" style={{ marginTop: 14, gap: 8, fontSize: 12, color: "var(--ck-ink-2)" }}>
          <Check className="ck-ico" style={{ width: 14, height: 14, color: "var(--ck-above)" }} aria-hidden="true" />
          Back at the standard by June. Each round gave evidence-based feedback, and {EVALUATOR.name} made the call.
        </div>
      </Card>
    </StepFrame>
  );
}

export const ASSESS_STEPS = [AssessStep1, AssessStep2, AssessStep3, AssessStep4, AssessStep5, AssessStep6, AssessStep7];
