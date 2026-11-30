"use client";
// How it works · Assess steps 6 and 7, animated (Dash, 30 Nov 2026), on the tool's own screens with their structure
// unchanged: the five-step journey (Launch annual review, Self-review, Contributor interviews, Eval.coordinator
// feedback, Development plan). A checkpoint is the same journey over a shorter period. Step 6: My Reviews, where the
// person requests a checkpoint and it appears as a new row, with no evaluator and only the first step launched.
// Step 7: My People for the checkpoints the evaluator set, with each person's focus and where they stand against
// target. Sample people.
import { ChevronDown } from "lucide-react";
import { SUBJECT, EVALUATOR, JOURNEY_STEPS } from "@/content/sampleProduct";
import { StepFrame, stepHeading } from "../parts";
import { StatusPill } from "../primitives";
import { useLoopClock } from "../useLoopClock";
import { Cursor } from "./anim";
import { AppShell, MiniTable, Journey, JourneyHead, JourneyKey, type StepState } from "./AppShell";

function Coordinator({ name, role, initials }: { name: string; role: string; initials: string }) {
  return <div className="ck-m-person"><span className="ck-m-ini">{initials}</span><span style={{ minWidth: 0 }}><b>{name}</b>{role}</span></div>;
}

/* ---------------- Step 6: request your own checkpoint ---------------- */
const S6_PERIOD = 10500;
type ReviewRow = { name: string; date: string; period: string; coordinator: React.ReactNode; states: StepState[]; initials?: string; isNew?: boolean };
const HALE = <Coordinator name={EVALUATOR.name} role="Partner" initials="MH" />;
const ROWS: ReviewRow[] = [
  { name: "Spotlight FY26", date: "Nov 1 to Dec 31, 2026", period: "Nov to Dec 2026", coordinator: HALE, states: ["done", "read", "done", "other", "locked"], initials: "MH" },
  { name: "Spotlight FY25", date: "Nov 1 to Dec 31, 2025", period: "Nov to Dec 2025", coordinator: HALE, states: ["read", "read", "read", "read", "read"] },
];
const CHECKPOINT: ReviewRow = { name: "Checkpoint · Q1", date: "Feb 2 to Mar 13, 2027", period: "Feb to Mar 2027", coordinator: <span style={{ color: "var(--ck-muted)" }}>None</span>, states: ["done", "turn", "locked", "locked", "locked"], isNew: true };

export function AssessStep6() {
  const { ref, t } = useLoopClock(S6_PERIOD, 6500);
  const added = t >= 2500;
  const rows = added ? [CHECKPOINT, ...ROWS] : ROWS;
  const atButton = t >= 1100;
  return (
    <div ref={ref} style={{ width: "100%", height: "100%" }}>
      <StepFrame heading={stepHeading("Assess", 6)}>
        <div style={{ height: 302 }}>
          <AppShell crumbs={["My Reviews"]} user={{ name: SUBJECT.name, role: SUBJECT.role, initial: SUBJECT.initial }}>
            <div className="ck-m-page">
              <div style={{ display: "grid", gap: 4 }}>
                <div className="ck-m-pagehead">
                  <div><b>My Reviews</b><span className="sub">Every annual review you&rsquo;re part of, and what each one is waiting on.</span></div>
                  <span className="ck-m-btn" style={{ marginLeft: "auto", marginTop: 0, boxShadow: t >= 1900 && t < 3200 ? "0 0 0 3px var(--ck-blue-50)" : undefined, transition: "box-shadow .3s" }}>Request a checkpoint</span>
                </div>
                <JourneyKey other="Someone else’s turn" />
              </div>
              <div style={{ minHeight: 0, overflow: "hidden" }}>
                <MiniTable className="ck-m-table-sm" wrapHead cols={[["Annual review", "98px"], ["Review period", "58px"], ["Role", "46px"], ["Evaluation coordinator", "104px"], ["Tasks & status", "minmax(0,1fr)"]]} headAlign={[undefined, undefined, undefined, undefined, "center"]}>
                  <div className="ck-m-td" style={{ gridColumn: "1 / 5", padding: 0 }} />
                  <div className="ck-m-td" style={{ padding: "4px 0" }}><JourneyHead labels={JOURNEY_STEPS} /></div>
                  {rows.map((r) => {
                    const cell = { background: r.isNew ? "#f5f9ff" : undefined };
                    const cls = `ck-m-td ${r.isNew ? "ck-fade-in" : ""}`;
                    return (
                      <div key={r.name} style={{ display: "contents" }}>
                        <div className={cls} style={cell}><b>{r.name}</b><span className="ck-m-sub2">{r.date}</span></div>
                        <div className={cls} style={cell}>{r.period}</div>
                        <div className={cls} style={cell}>Principal</div>
                        <div className={cls} style={cell}>{r.coordinator}</div>
                        <div className={cls} style={cell}><Journey states={r.states} initials={r.initials} glow={r.isNew && t >= 3300 ? 1 : undefined} /></div>
                      </div>
                    );
                  })}
                </MiniTable>
              </div>
            </div>
            <Cursor x={atButton ? 488 : 330} y={atButton ? 20 : 170} visible={t < 3400} clicked={t >= 1900 && t < 2700} />
          </AppShell>
        </div>
      </StepFrame>
    </div>
  );
}

/* ---------------- Step 7: the checkpoints the evaluator set ---------------- */
const S7_PERIOD = 11500;
type CheckRow = { n: string; ini: string; focus: string; role: string; period: string; cp: string; states: StepState[]; initials?: string; below: boolean };

export function AssessStep7() {
  const { ref, t } = useLoopClock(S7_PERIOD, 7600);
  const closed = t >= 3200;
  const PEOPLE: CheckRow[] = [
    { n: "Alex Rivera", ini: "AR", focus: "Deal Execution", role: "Principal", period: "Mar to Apr 2027", cp: "Checkpoint 2", states: ["done", "read", "read", "read", closed ? "done" : "turn"], below: !closed },
    { n: "Priya Shah", ini: "PS", focus: "People Leadership", role: "Vice President", period: "Apr to May 2027", cp: "Checkpoint 2", states: ["done", "read", "done", "turn", "locked"], below: true },
    { n: "Owen Brooks", ini: "OB", focus: "Investment Judgment", role: "Principal", period: "May to Jun 2027", cp: "Checkpoint 1", states: ["done", "other", "locked", "locked", "locked"], initials: "OB", below: true },
  ];
  return (
    <div ref={ref} style={{ width: "100%", height: "100%" }}>
      <StepFrame heading={stepHeading("Assess", 7)}>
        <div style={{ height: 302 }}>
          <AppShell crumbs={["My People"]} user={{ name: EVALUATOR.name, role: EVALUATOR.role, initial: EVALUATOR.initial }}>
            <div className="ck-m-page" style={{ gridTemplateRows: "auto minmax(0,1fr) auto" }}>
              <div className="ck-m-pagehead">
                <div style={{ flex: "none", maxWidth: 250 }}>
                  <span style={{ display: "block", fontSize: 9.5, color: "var(--ck-ink-2)" }}>My People</span>
                  <span style={{ display: "flex", alignItems: "center" }}><span className="ck-m-sel">Checkpoints · H1 2027<ChevronDown className="ck-ico" style={{ width: 11, height: 11 }} aria-hidden="true" /></span><span className="ck-m-active">ACTIVE</span></span>
                  <span className="sub" style={{ marginTop: 2 }}>Set by you where performance is in doubt · 3 people</span>
                </div>
                <JourneyKey other="Another role has it" />
              </div>
              <div style={{ minHeight: 0, overflow: "hidden" }}>
                <MiniTable className="ck-m-table-sm" cols={[["Person", "160px"], ["Review period", "86px"], ["Role", "54px"], ["Tasks & status", "minmax(0,1fr)"]]} headAlign={[undefined, undefined, undefined, "center"]}>
                  <div className="ck-m-td" style={{ gridColumn: "1 / 4", padding: 0 }} />
                  <div className="ck-m-td" style={{ padding: "4px 0" }}><JourneyHead labels={JOURNEY_STEPS} /></div>
                  {PEOPLE.map((p, i) => {
                    const on = t >= 300 + i * 450;
                    const hl = p.n === "Priya Shah" && t >= 4300;
                    const st = { opacity: on ? 1 : 0, transition: "opacity .4s ease, background .4s ease", background: hl ? "#f5f9ff" : undefined };
                    return (
                      <div key={p.n} style={{ display: "contents" }}>
                        <div className="ck-m-td" style={st}>
                          <div className="ck-m-person"><span className="ck-m-ini">{p.ini}</span>
                            <span style={{ minWidth: 0 }}>
                              <span style={{ display: "flex", alignItems: "center", gap: 4, whiteSpace: "nowrap" }}><b style={{ display: "inline" }}>{p.n}</b><span style={{ display: "inline-flex", fontSize: 0 }}>{p.below ? <StatusPill kind="risk">Below target</StatusPill> : <StatusPill kind="ontrack">At target</StatusPill>}</span></span>
                              <span className="ck-m-sub2">{p.focus}</span>
                            </span>
                          </div>
                        </div>
                        <div className="ck-m-td" style={st}>{p.period}<span className="ck-m-sub2">{p.cp}</span></div>
                        <div className="ck-m-td" style={st}>{p.role}</div>
                        <div className="ck-m-td" style={st}><Journey states={p.states} initials={p.initials} glow={hl ? 3 : undefined} /></div>
                      </div>
                    );
                  })}
                </MiniTable>
              </div>
              <div className="ck-m-b ck-row" style={{ gap: 6, fontSize: 9.5, padding: "5px 8px", opacity: t >= 5300 ? 1 : 0, transition: "opacity .4s ease" }}>
                <b style={{ flex: "none" }}>CraftArc Agent</b> You closed Alex&rsquo;s checkpoints at target. Priya&rsquo;s checkpoint 2 is ready for your feedback.
              </div>
            </div>
          </AppShell>
        </div>
      </StepFrame>
    </div>
  );
}
