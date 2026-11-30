"use client";
// How it works · Assess steps 4 and 5, animated (Dash, 30 Nov 2026), on the tool's "Evaluation coordinator feedback"
// screen. Step 4: the heavy lifting of synthesis, as the two-part experience (the CraftArc Agent lists what it has done and
// asks what the evaluator thinks; the scorecard fills in). Step 5: two versions of the same assessment, the Executive
// Committee writeup and the note to the person, both approved by the evaluator. Sample people and wording.
import { FileText, MessageSquare, Check } from "lucide-react";
import { SUBJECT, EVALUATOR } from "@/content/sampleProduct";
import { StepFrame, stepHeading } from "../parts";
import { EvidenceTag, LevelChip } from "../primitives";
import { useLoopClock } from "../useLoopClock";
import { SceneDots } from "./anim";
import { AppShell, AgentPane, Bubble, DoneNote, MiniTable } from "./AppShell";

const FIRST = SUBJECT.name.split(" ")[0];
const TABS = (on: string) => [
  { label: "Executive Committee writeup", on: on === "ec" },
  { label: `Note to ${FIRST}`, on: on === "note" },
  { label: "Scorecard", on: on === "score" },
];
const shell = (on: string, status: React.ReactNode) => ({
  crumbs: ["My People", "Eval.coordinator feedback"],
  user: { name: EVALUATOR.name, role: EVALUATOR.role, initial: EVALUATOR.initial },
  title: "Eval.coordinator feedback",
  tabs: TABS(on),
  tight: true,
  status,
});

/* ---------------- Step 4: the heavy lifting of synthesis ---------------- */
const S4_PERIOD = 12500;
const SCORE = [
  { c: "Investment Judgment", r: 1 as const, tg: 1 as const, ev: [4, 2, 1], who: "Lena, Sam", note: "3 agree" },
  { c: "Deal Execution", r: 2 as const, tg: 1 as const, ev: [3, 0, 0], who: "Sam", note: "Consistent" },
  { c: "People Leadership", r: 0 as const, tg: 1 as const, ev: [1, 1, 3], who: "Mia, Omar", note: "1 differs" },
  { c: "Origination & Relationships", r: null, tg: 1 as const, ev: null, who: "Ravi, booked", note: "Pending" },
];

export function AssessStep4() {
  const { ref, t } = useLoopClock(S4_PERIOD, 9000);
  return (
    <div ref={ref} style={{ width: "100%", height: "100%" }}>
      <StepFrame heading={stepHeading("Assess", 4)}>
        <div style={{ height: 302 }}>
          <AppShell {...shell("score", null)}>
            <div style={{ display: "grid", gridTemplateColumns: "186px minmax(0,1fr)", gridTemplateRows: "minmax(0,1fr)", height: "100%" }}>
              <AgentPane placeholder="Ask about the review…">
                {t >= 200 && <DoneNote>Read 5 contributor interview files</DoneNote>}
                {t >= 800 && <DoneNote>Read {FIRST}&rsquo;s self-review</DoneNote>}
                {t >= 1400 && <DoneNote>Compared with last year&rsquo;s review</DoneNote>}
                {t >= 2000 && <DoneNote>Reconciled where colleagues agree and differ</DoneNote>}
                {t >= 2900 && <Bubble>I drafted the assessment in your voice. Colleagues agree on judgment under pressure and differ on board updates. What do you think?</Bubble>}
              </AgentPane>
              <div className="ck-m-panel" style={{ gridTemplateRows: "auto minmax(0,1fr)" }}>
                <div className="ck-m-panel-h"><span>Scorecard &amp; status tracker</span><span className="ck-small" style={{ fontSize: 9.5, fontWeight: 400 }}>Ratings, evidence and who was heard</span></div>
                <div className="ck-m-panel-b">
                  <MiniTable cols={[["Competency · heard from", "minmax(0,1fr)"], ["Read", "70px"], ["Evidence", "116px"]]}>
                    {SCORE.map((r, i) => {
                      const on = t >= 3600 + i * 600;
                      const fade = { opacity: on ? 1 : 0.15, transition: "opacity .4s ease" };
                      return (
                        <div key={r.c} style={{ display: "contents" }}>
                          <div className="ck-m-td" style={fade}><b>{r.c}</b><span style={{ fontSize: 9 }}>{r.who} · {r.note}</span></div>
                          <div className="ck-m-td" style={fade}>{r.r == null ? <span style={{ fontSize: 9, color: "var(--ck-muted)" }}>Not enough evidence</span> : <span style={{ display: "inline-block", transform: "scale(.82)", transformOrigin: "left center" }}><LevelChip rating={r.r} target={r.tg} /></span>}</div>
                          <div className="ck-m-td" style={fade}>{r.ev ? <span className="ck-row" style={{ gap: 2, transform: "scale(.85)", transformOrigin: "left center" }}><EvidenceTag kind="seen" count={r.ev[0]} /><EvidenceTag kind="heard" count={r.ev[1]} /><EvidenceTag kind="opinion" count={r.ev[2]} /></span> : <span style={{ color: "var(--ck-faint)" }}>None yet</span>}</div>
                        </div>
                      );
                    })}
                  </MiniTable>
                </div>
              </div>
            </div>
          </AppShell>
        </div>
      </StepFrame>
    </div>
  );
}

/* ---------------- Step 5: two versions of the same assessment ---------------- */
const S5_MS = [6200, 6200];
const S5_PERIOD = S5_MS[0] + S5_MS[1];

function DocCard({ icon: Icon, title, sub, on }: { icon: typeof FileText; title: string; sub: string; on?: boolean }) {
  return (
    <div className="ck-m-doc" style={on ? { borderColor: "var(--ck-blue)", boxShadow: "0 0 0 2px var(--ck-blue-50)" } : undefined}>
      <span className="ck-m-doc-ic"><Icon className="ck-ico" aria-hidden="true" /></span>
      <span style={{ display: "grid", lineHeight: 1.25, minWidth: 0 }}><b>{title}</b><span>{sub}</span></span>
    </div>
  );
}

export function AssessStep5() {
  const { ref, t } = useLoopClock(S5_PERIOD, S5_MS[0] + 4500);
  const scene = t < S5_MS[0] ? 0 : 1;
  const local = scene === 0 ? t : t - S5_MS[0];
  return (
    <div ref={ref} style={{ width: "100%", height: "100%" }}>
      <StepFrame heading={stepHeading("Assess", 5)} dots={<SceneDots count={2} active={scene} />}>
        <div style={{ height: 302 }}>
          <AppShell {...shell(scene === 0 ? "ec" : "note", null)}>
            <div style={{ display: "grid", gridTemplateColumns: "186px minmax(0,1fr)", gridTemplateRows: "minmax(0,1fr)", height: "100%" }}>
              <AgentPane placeholder="Ask about the review…" top>
                <DocCard icon={FileText} title="Executive Committee writeup" sub="Confidential · for the Executive Committee" on={scene === 0} />
                <DocCard icon={MessageSquare} title={`Note to ${FIRST}`} sub="Subject version · released" on={scene === 1} />
                <DocCard icon={FileText} title="Scorecard & status tracker" sub="Ratings, evidence, who was heard" />
                {scene === 1 && local >= 1800 && <div className="ck-m-banner ck-fade-in">Feedback released to {FIRST}. No further changes can be made.</div>}
              </AgentPane>
              <div className="ck-m-docview">
                {scene === 0 ? (
                  <div className="ck-fade-in" key="ec">
                    <div className="ck-m-dochead"><span>CraftArc</span><span>Executive Committee writeup</span><span>December 2026</span></div>
                    <b className="ck-m-doctitle">Executive Committee Writeup</b>
                    <span className="ck-m-docsub">{SUBJECT.name} · Principal · Spotlight FY26</span>
                    <div className="ck-m-callout" style={{ opacity: local >= 900 ? 1 : 0, transition: "opacity .4s" }}>
                      <b>One gap to address</b>
                      Board updates arrived late on two deals. Two contributors raised it, and one saw it first-hand.
                    </div>
                    <span className="ck-m-dochd" style={{ opacity: local >= 1700 ? 1 : 0, transition: "opacity .4s" }}>What the evidence shows</span>
                    <p className="ck-m-docp" style={{ opacity: local >= 1700 ? 1 : 0, transition: "opacity .4s" }}>Jordan makes clear calls under pressure. Three colleagues saw it first-hand on the Harbor deal.</p>
                    <span className="ck-m-approved" style={{ opacity: local >= 3000 ? 1 : 0, transition: "opacity .4s" }}><Check className="ck-ico" aria-hidden="true" />Approved by {EVALUATOR.name}</span>
                  </div>
                ) : (
                  <div className="ck-fade-in" key="note">
                    <div className="ck-m-dochead"><span>CraftArc</span><span>Note to {FIRST}</span><span>December 2026</span></div>
                    <b className="ck-m-doctitle">Note to {FIRST}</b>
                    <span className="ck-m-docsub">Written the way you prefer to receive feedback</span>
                    <p className="ck-m-docp">{FIRST}, your calls under pressure stood out this year. Three colleagues saw how you handled the lender terms on the Harbor deal.</p>
                    <p className="ck-m-docp" style={{ opacity: local >= 900 ? 1 : 0, transition: "opacity .4s" }}>One thing to work on is board updates. Sending them two days earlier, starting with the Q1 pack, would make a real difference.</p>
                    <span className="ck-m-approved" style={{ opacity: local >= 1500 ? 1 : 0, transition: "opacity .4s" }}><Check className="ck-ico" aria-hidden="true" />Approved by {EVALUATOR.name} · released to {FIRST}</span>
                  </div>
                )}
              </div>
            </div>
          </AppShell>
        </div>
      </StepFrame>
    </div>
  );
}
