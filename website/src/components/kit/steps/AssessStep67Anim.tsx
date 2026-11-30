"use client";
// How it works · Assess steps 6 and 7, animated (Dash, 30 Nov 2026), in the tool. Step 6: My Reviews, where the regular
// cycle sits, and the person requests their own checkpoint, which appears as an ad hoc cycle. Step 7: the evaluator's
// My People view of off-cycle checkpoints, showing who is at checkpoint 1, 2 or 3 and what each is waiting on.
// Sample people.
import { Send, ChevronDown } from "lucide-react";
import { SUBJECT, EVALUATOR } from "@/content/sampleProduct";
import { StepFrame, stepHeading } from "../parts";
import { StatusPill } from "../primitives";
import { useLoopClock } from "../useLoopClock";
import { SceneDots, Cursor } from "./anim";
import { AppShell, MiniTable, JourneyDot, type StepState } from "./AppShell";

function Journey({ states, initials }: { states: StepState[]; initials?: string }) {
  return <div className="ck-m-journey" style={{ gridTemplateColumns: `repeat(${states.length}, 1fr)` }}>{states.map((s, i) => <span key={i}><JourneyDot state={s} initials={initials} /></span>)}</div>;
}
function Key() {
  return (
    <div className="ck-m-key">
      <span><JourneyDot state="done" />Done</span><span><JourneyDot state="turn" />Your turn</span>
      <span><JourneyDot state="other" initials="CA" />Someone else&rsquo;s turn</span><span><JourneyDot state="locked" />Not started</span>
    </div>
  );
}

/* ---------------- Step 6: request your own checkpoint ---------------- */
const S6_MS = [3600, 4400, 5000];
const S6_PERIOD = S6_MS.reduce((a, b) => a + b, 0);

export function AssessStep6() {
  const { ref, t } = useLoopClock(S6_PERIOD, S6_MS[0] + S6_MS[1] + 3500);
  const scene = t < S6_MS[0] ? 0 : t < S6_MS[0] + S6_MS[1] ? 1 : 2;
  const local = scene === 0 ? t : scene === 1 ? t - S6_MS[0] : t - S6_MS[0] - S6_MS[1];
  const cursorAtButton = scene === 0 && local > 1400;
  return (
    <div ref={ref} style={{ width: "100%", height: "100%" }}>
      <StepFrame heading={stepHeading("Assess", 6)} dots={<SceneDots count={3} active={scene} />}>
        <div style={{ height: 302 }}>
          <AppShell crumbs={["My Reviews"]} user={{ name: SUBJECT.name, role: SUBJECT.role, initial: SUBJECT.initial }}>
            <div className="ck-m-page">
              <div className="ck-m-pagehead">
                <div><b>My Reviews</b><span className="sub">Every review you&rsquo;re part of, and what each one is waiting on.</span></div>
                <span className="ck-m-btn" style={{ marginLeft: "auto", marginTop: 0, boxShadow: cursorAtButton && local > 2400 ? "0 0 0 3px var(--ck-blue-50)" : undefined }}>Request a checkpoint</span>
              </div>
              <div style={{ minHeight: 0, overflow: "hidden" }}>
                <MiniTable cols={[["Review", "1.5fr"], ["Period", "0.8fr"], ["Evaluator", "0.9fr"], ["Tasks & status", "1.9fr"]]}>
                  {scene === 2 && (
                    <div style={{ display: "contents" }}>
                      <div className="ck-m-td ck-fade-in" style={{ background: "#f5f9ff" }}><b>Checkpoint · Origination &amp; Relationships</b><span style={{ fontSize: 9 }}>Requested by you · off-cycle</span></div>
                      <div className="ck-m-td ck-fade-in" style={{ background: "#f5f9ff" }}>Dec 2026</div>
                      <div className="ck-m-td ck-fade-in" style={{ background: "#f5f9ff" }}>{EVALUATOR.name}</div>
                      <div className="ck-m-td ck-fade-in" style={{ background: "#f5f9ff" }}><StatusPill kind="progress">Interviews · 1 of 3 in</StatusPill></div>
                    </div>
                  )}
                  <div style={{ display: "contents" }}>
                    <div className="ck-m-td"><b>Spotlight FY26</b><span style={{ fontSize: 9 }}>Annual review · Nov 1 to Dec 31</span></div>
                    <div className="ck-m-td">Nov to Dec 2026</div>
                    <div className="ck-m-td">{EVALUATOR.name}</div>
                    <div className="ck-m-td"><Journey states={["done", "done", "read", "other", "locked"]} initials="MH" /></div>
                  </div>
                  <div style={{ display: "contents" }}>
                    <div className="ck-m-td"><b>Mid-year check-in</b><span style={{ fontSize: 9 }}>Annual review · Jun 1 to Jul 15</span></div>
                    <div className="ck-m-td">Jun to Jul 2026</div>
                    <div className="ck-m-td">{EVALUATOR.name}</div>
                    <div className="ck-m-td"><Journey states={["done", "done", "done", "done", "done"]} /></div>
                  </div>
                </MiniTable>
              </div>
            </div>
            {scene === 1 && (
              <div className="ck-m-pop ck-fade-in" style={{ right: 14, top: 30, width: 250, padding: 10, gap: 6 }}>
                <b style={{ fontSize: 12 }}>Request a checkpoint</b>
                <span style={{ fontSize: 9.5, color: "var(--ck-muted)" }}>Gather interim feedback, outside the annual cycle</span>
                <span className="ck-m-pop-h" style={{ padding: "2px 0 0" }}>On</span>
                <span className="ck-row" style={{ gap: 4, flexWrap: "wrap" }}><span className="ck-m-chip" style={{ borderColor: "var(--ck-blue)", color: "var(--ck-blue)", fontWeight: 600 }}>Origination &amp; Relationships</span><span className="ck-m-chip">People Leadership</span></span>
                <span className="ck-m-pop-h" style={{ padding: "2px 0 0" }}>Ask</span>
                <span className="ck-row" style={{ gap: 4, fontSize: 10 }}>{["SP", "LO", "RM"].map((x) => <span key={x} className="ck-m-av" style={{ background: "var(--ck-band)", color: "var(--ck-ink-2)" }}>{x}</span>)}3 colleagues</span>
                <span className="ck-m-btn" style={{ justifySelf: "start", boxShadow: local > 2800 ? "0 0 0 3px var(--ck-blue-50)" : undefined }}><Send className="ck-ico" style={{ width: 10, height: 10, marginRight: 4 }} aria-hidden="true" />Request</span>
              </div>
            )}
            <Cursor x={cursorAtButton ? 478 : 300} y={cursorAtButton ? 16 : 150} visible={scene === 0} clicked={scene === 0 && local > 2400} />
            <Cursor x={local > 1600 ? 340 : 420} y={local > 1600 ? 190 : 120} visible={scene === 1} clicked={scene === 1 && local > 2800} />
          </AppShell>
        </div>
      </StepFrame>
    </div>
  );
}

/* ---------------- Step 7: the evaluator's off-cycle checkpoints ---------------- */
const S7_PERIOD = 10000;
const PEOPLE = [
  { n: "Alex Rivera", r: "Principal", c: "Deal Execution", st: ["done", "done", "done"] as StepState[], s: "Resolved", k: "done" as const, why: "Back at the standard" },
  { n: "Priya Shah", r: "Vice President", c: "People Leadership", st: ["done", "turn", "locked"] as StepState[], s: "Your turn", k: "risk" as const, why: "Review checkpoint 2 feedback" },
  { n: "Sam Lee", r: "Principal", c: "Investment Judgment", st: ["other", "locked", "locked"] as StepState[], s: "Interviews", k: "progress" as const, why: "2 of 3 contributors in" },
];

export function AssessStep7() {
  const { ref, t } = useLoopClock(S7_PERIOD, 6000);
  return (
    <div ref={ref} style={{ width: "100%", height: "100%" }}>
      <StepFrame heading={stepHeading("Assess", 7)}>
        <div style={{ height: 302 }}>
          <AppShell crumbs={["My People"]} user={{ name: EVALUATOR.name, role: EVALUATOR.role, initial: EVALUATOR.initial }}>
            <div className="ck-m-page">
              <div className="ck-m-pagehead">
                <div>
                  <span style={{ display: "block", fontSize: 9.5, color: "var(--ck-ink-2)" }}>My People</span>
                  <span className="ck-m-sel">Off-cycle checkpoints<ChevronDown className="ck-ico" style={{ width: 11, height: 11 }} aria-hidden="true" /></span>
                  <span className="sub" style={{ marginTop: 2 }}>Set by you where performance is in doubt · 3 people</span>
                </div>
                <Key />
              </div>
              <div style={{ minHeight: 0, overflow: "hidden" }}>
                <MiniTable cols={[["Person", "1.05fr"], ["Focus", "1.05fr"], ["Checkpoint 1 · 2 · 3", "1.2fr"], ["Status", "1.25fr"]]}>
                  {PEOPLE.map((p, i) => {
                    const on = t >= 300 + i * 500;
                    const hl = p.k === "risk" && t >= 2600;
                    const st = { opacity: on ? 1 : 0, transition: "opacity .4s ease, background .4s ease", background: hl ? "#fffaf0" : undefined };
                    return (
                      <div key={p.n} style={{ display: "contents" }}>
                        <div className="ck-m-td" style={st}><b>{p.n}</b>{p.r}</div>
                        <div className="ck-m-td" style={st}>{p.c}</div>
                        <div className="ck-m-td" style={st}><Journey states={p.st} initials="CA" /></div>
                        <div className="ck-m-td" style={st}><StatusPill kind={p.k}>{p.s}</StatusPill><span style={{ display: "block", marginTop: 3, fontSize: 9 }}>{p.why}</span></div>
                      </div>
                    );
                  })}
                </MiniTable>
                <div className="ck-m-b ck-row" style={{ marginTop: 7, gap: 6, opacity: t >= 3400 ? 1 : 0, transition: "opacity .4s ease" }}>
                  <b style={{ flex: "none" }}>CraftArc Agent</b> Priya&rsquo;s second checkpoint is ready for your review. Each round gives her evidence-based feedback.
                </div>
              </div>
            </div>
          </AppShell>
        </div>
      </StepFrame>
    </div>
  );
}
