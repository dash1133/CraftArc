"use client";
// How it works · Assess step 2, animated (Dash, 30 Nov 2026): the evaluator designs the feedback with the CraftArc Agent,
// in the tool. First a full-width conversation (what to query, given the role, and anything to add), then the split
// screen: the employee's nominations checked on the Roster (accepted, not accepted, suggested), then Coverage & focus,
// where gaps are flagged. Sample people.
import { SUBJECT, EVALUATOR } from "@/content/sampleProduct";
import { StepFrame, stepHeading } from "../parts";
import { StatusPill } from "../primitives";
import { useLoopClock } from "../useLoopClock";
import { SceneDots } from "./anim";
import { AppShell, AgentPane, Bubble, YouSay, MiniTable } from "./AppShell";

const SCENE_MS = [6800, 6200, 6800];
const PERIOD = SCENE_MS.reduce((a, b) => a + b, 0);
const ROSTER = [
  { n: "Lena Ortiz", r: "Principal", v: "Harbor deal team", s: "Accepted", k: "done" as const },
  { n: "Sam Patel", r: "MD", v: "Harbor, first 100 days", s: "Accepted", k: "done" as const },
  { n: "Tom Reyes", r: "VP Finance", v: "Saw only the closing", s: "Not accepted", k: "cancelled" as const },
  { n: "Ravi Menon", r: "MD", v: "Banker meetings", s: "Suggested", k: "task" as const },
];
const COVERAGE = [
  { c: "Investment Judgment", who: "Lena Ortiz, Sam Patel", s: "Covered", k: "covered" as const },
  { c: "Origination & Relationships", who: "Unassigned", s: "Action required", k: "required" as const, note: "Add an MD who saw the banker meetings." },
  { c: "People Leadership", who: "Mia Chen", s: "Probe", k: "probe" as const, note: "One view only. Add a second contributor." },
];

export function AssessStep2() {
  const { ref, t } = useLoopClock(PERIOD, SCENE_MS[0] + SCENE_MS[1] + 4500);
  const scene = t < SCENE_MS[0] ? 0 : t < SCENE_MS[0] + SCENE_MS[1] ? 1 : 2;
  const local = scene === 0 ? t : scene === 1 ? t - SCENE_MS[0] : t - SCENE_MS[0] - SCENE_MS[1];
  return (
    <div ref={ref} style={{ width: "100%", height: "100%" }}>
      <StepFrame heading={stepHeading("Assess", 2)} dots={<SceneDots count={3} active={scene} />}>
        <div style={{ height: 302 }}>
          <AppShell
            crumbs={["My People", "Contributor interviews"]}
            user={{ name: EVALUATOR.name, role: EVALUATOR.role, initial: EVALUATOR.initial }}
            title="Contributor interviews"
            tabs={[{ label: "View self-review" }, { label: "Contributors & coverage", on: scene > 0 }]}
            status={<StatusPill kind="progress">In progress</StatusPill>}
          >
            {scene === 0 ? (
              <AgentPane placeholder="Ask about the brief, contributors or coverage…" style={{ borderRight: 0 }}>
                <Bubble>
                  {SUBJECT.name} is a Principal. Based on the role, I suggest the interviews cover:
                  <span className="ck-row" style={{ gap: 4, flexWrap: "wrap", margin: "5px 0" }}>
                    {["Investment Judgment", "Origination & Relationships", "Deal Execution", "People Leadership"].map((c) => <span key={c} className="ck-m-chip">{c}</span>)}
                  </span>
                  Is there anything specific you want to add?
                </Bubble>
                {local >= 2600 && <YouSay>Ask how Jordan handled the lender negotiations on the Harbor deal.</YouSay>}
                {local >= 4400 && <Bubble>Added to the brief. Now, who should take part? Jordan nominated four colleagues.</Bubble>}
              </AgentPane>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "180px minmax(0,1fr)", gridTemplateRows: "minmax(0,1fr)", height: "100%" }}>
                <AgentPane placeholder="Ask about the brief…" replies={scene === 1 && local >= 3400 ? ["Add Ravi", "Keep the list"] : undefined} picked={scene === 1 && local >= 5200 ? 0 : undefined}>
                  {scene === 1 && <Bubble>Here are Jordan&rsquo;s nominations. I checked who saw which work first-hand.</Bubble>}
                  {scene === 1 && local >= 2600 && <Bubble>Tom saw only the closing, so I left him out. Ravi ran the banker meetings. Add him?</Bubble>}
                  {scene === 2 && <Bubble>Origination has no contributor yet, and People Leadership has one view.</Bubble>}
                  {scene === 2 && local >= 2400 && <YouSay>Add Ravi, and ask Omar about People Leadership.</YouSay>}
                </AgentPane>
                <div className="ck-m-panel">
                  <div className="ck-m-panel-h">Monitor survey</div>
                  <div className="ck-m-subtabs">
                    <span className={scene === 1 ? "ck-on" : ""}>Roster</span>
                    <span className={scene === 2 ? "ck-on" : ""}>Coverage &amp; focus</span>
                    {scene === 2 && <span className="ck-livetag"><i />Live · flags update as you change the roster</span>}
                  </div>
                  <div className="ck-m-panel-b">
                    {scene === 1 ? (
                      <MiniTable cols={[["Contributor", "1.1fr", "sort"], ["Vantage point", "1.5fr", "info"], ["Status", "auto"]]}>
                        {ROSTER.map((r, i) => (
                          <div key={r.n} style={{ display: "contents" }}>
                            <div className="ck-m-td ck-fade-in" style={{ animationDelay: `${i * 0.2}s` }}><b>{r.n}</b>{r.r}</div>
                            <div className="ck-m-td ck-fade-in" style={{ animationDelay: `${i * 0.2}s` }}>{r.v}</div>
                            <div className="ck-m-td ck-fade-in" style={{ animationDelay: `${i * 0.2}s` }}><StatusPill kind={r.k}>{r.s}</StatusPill></div>
                          </div>
                        ))}
                      </MiniTable>
                    ) : (
                      <MiniTable cols={[["Competency", "1.25fr", "sort"], ["Contributors", "1fr", "info"], ["Suggested action", "1.3fr", "info"]]}>
                        {COVERAGE.map((r, i) => (
                          <div key={r.c} style={{ display: "contents" }}>
                            <div className="ck-m-td ck-fade-in" style={{ animationDelay: `${i * 0.2}s` }}><b>{r.c}</b></div>
                            <div className="ck-m-td ck-fade-in" style={{ animationDelay: `${i * 0.2}s`, color: r.who === "Unassigned" ? "var(--ck-faint)" : undefined }}>{r.who}</div>
                            <div className="ck-m-td ck-fade-in" style={{ animationDelay: `${i * 0.2}s` }}><StatusPill kind={r.k}>{r.s}</StatusPill>{r.note && <span style={{ display: "block", marginTop: 3, fontSize: 9.5 }}>{r.note}</span>}</div>
                          </div>
                        ))}
                      </MiniTable>
                    )}
                  </div>
                </div>
              </div>
            )}
          </AppShell>
        </div>
      </StepFrame>
    </div>
  );
}
