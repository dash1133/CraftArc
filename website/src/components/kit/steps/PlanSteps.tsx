"use client";
// How it works · Plan, animated (Dash's feedback on Define and Assess, applied to Plan, 30 Nov 2026): every image is the
// tool's Leadership insights screen in the Assess look (the approved blend), with the agent on the left and the work on
// the right, told in a few scenes. Each answer opens with the agent's read, shows the evidence and takes follow-ups.
// People make every decision. Figures are the Plan PDF's own sample (a made-up 45-person firm).
import { Sparkles, ArrowRight, Check } from "lucide-react";
import { BENCH_BY_LEVEL, BENCH_TOTAL, BELOW_BY_COMPETENCY, EVALUATOR } from "@/content/sampleProduct";
import { StepFrame, stepHeading, SourceChip } from "../parts";
import { StatusPill, StatusLegend } from "../primitives";
import { useLoopClock } from "../useLoopClock";
import { SceneDots, Cursor } from "./anim";
import { AppShell, AgentPane, Bubble, YouSay, DoneNote } from "./AppShell";
import { ScrollDoc } from "./ScrollDoc";

const TABS = ["Overview", "Gap to target", "Trajectory", "Focus", "Levers"];
const shell = (on: string) => ({
  crumbs: ["Leadership insights"],
  user: { name: EVALUATOR.name, role: EVALUATOR.role, initial: EVALUATOR.initial },
  title: "Leadership insights",
  tabs: TABS.map((l) => ({ label: l, on: l === on, plain: true })),
  tight: true,
});
const split = (w = 190) => ({ display: "grid", gridTemplateColumns: `${w}px minmax(0,1fr)`, gridTemplateRows: "minmax(0,1fr)", height: "100%" }) as const;
const scenes = (ms: number[], t: number) => {
  let acc = 0;
  for (let i = 0; i < ms.length; i++) { if (t < acc + ms[i]) return { scene: i, local: t - acc }; acc += ms[i]; }
  return { scene: ms.length - 1, local: t - acc + ms[ms.length - 1] };
};

/** The insight card: the question, the agent's read with its next action, the evidence, and a follow-up. */
function Insight({ title, q, yr, read, action, foot, children }: { title: string; q: string; yr?: string; read?: React.ReactNode; action?: string; foot: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="ck-m-ic ck-fade-in">
      <div className="ck-m-ic-h"><div><b>{title}</b><span className="q">{q}</span></div>{yr && <span className="ck-yr">{yr}</span>}</div>
      {read ? (
        <div className="ck-m-read ck-fade-in"><Sparkles className="ck-ico" aria-hidden="true" /><div>{read}{action && <><br /><span className="act"><ArrowRight className="ck-ico" aria-hidden="true" />{action}</span></>}</div></div>
      ) : <span />}
      <div style={{ minHeight: 0, overflow: "hidden", display: "grid", alignContent: "start", gap: 5, paddingTop: 2 }}>{children}</div>
      <div className="ck-m-ic-f">{foot}<span className="follow">Ask a follow-up<ArrowRight className="ck-ico" aria-hidden="true" /></span></div>
    </div>
  );
}
function Loading({ text }: { text: string }) {
  return <div className="ck-m-loader"><span className="ck-spin" /><span className="sub">{text}</span></div>;
}

/* ---------------- Step 1: know where your leadership bench stands ---------------- */
const P1 = [6200, 6000, 6800];
// Emerging competencies first, then the traditional ones with any gap. The two at 0% everywhere go in a note.
const HEAT_ROWS = ["AI & Data Fluency", "Transformation Leadership", "Investment Judgment", "Origination & Relationships", "Portfolio Value Creation"].map((l) => BELOW_BY_COMPETENCY.rows.find((r) => r.label === l)!);
const heatClass = (v: number) => (v === 0 ? "ck-c0" : v < 10 ? "ck-c1" : v < 20 ? "ck-c2" : v < 40 ? "ck-c3" : v < 60 ? "ck-c4" : "ck-c5");
const TREND = { years: ["FY24", "FY25", "FY26"], lines: [
  { label: "Partner", v: [78, 67, 56], color: "#1c2a4c", w: 2 },
  { label: "All", v: [44, 31, 20], color: "#245de5", w: 2.5 },
  { label: "Principal", v: [27, 22, 18], color: "#90a1b9", w: 1.5 },
  { label: "MD", v: [21, 7, 0], color: "#cad5e2", w: 1.5 },
] };

export function PlanStep1() {
  const { ref, t } = useLoopClock(P1.reduce((a, b) => a + b), 15800);
  const { scene, local } = scenes(P1, t);
  const W = 300, H = 84, x0 = 30, x1 = 226, y0 = 5, y1 = 60;
  const X = (i: number) => x0 + (i / 2) * (x1 - x0);
  const Y = (v: number) => y1 - (v / 100) * (y1 - y0);
  return (
    <div ref={ref} style={{ width: "100%", height: "100%" }}>
      <StepFrame heading={stepHeading("Plan", 1)} dots={<SceneDots count={3} active={scene} />}>
        <div style={{ height: 302 }}>
          <AppShell {...shell(scene === 2 ? "Trajectory" : "Gap to target")}>
            <div style={split()}>
              <AgentPane placeholder="Ask anything…">
                <DoneNote>Read 45 people&rsquo;s reviews across five cycles</DoneNote>
                {t >= 600 && <Bubble><b>Agent brief.</b> Partners carry the shortfall, and the gap sits in the emerging competencies. <SourceChip>45 reviews</SourceChip></Bubble>}
                {t >= 1500 && <YouSay mode="Text">How many leaders are below target, at each level?</YouSay>}
                {t >= 2400 && <Bubble>Here is FY26 by level. Partners stand out.</Bubble>}
                {t >= P1[0] + 200 && <YouSay mode="Text">Which competencies fall short, and where?</YouSay>}
                {t >= P1[0] + 1100 && <Bubble>One hot spot, and it is an emerging competency.</Bubble>}
                {t >= P1[0] + P1[1] + 200 && <YouSay mode="Text">Is the gap closing?</YouSay>}
                {t >= P1[0] + P1[1] + 1100 && <Bubble>Yes. Since targets were raised in FY24, the share below target has more than halved.</Bubble>}
              </AgentPane>
              <div style={{ minHeight: 0, display: "grid", gridTemplateRows: "minmax(0,1fr)" }}>
                {scene === 0 && (local < 2200 ? <Loading text="Reading the FY26 reviews…" /> : (
                  <Insight key="lvl" title="Workforce vs target, by level" q="Which level has the most people below target?" yr="FY26"
                    read="Partners carry the shortfall: 5 of 9 below target, against 4 of 22 Principals and none of the 14 MDs." action="Review Partner development plans first" foot={<><StatusLegend /><span style={{ marginLeft: 4 }}>45 people · FY26</span></>}>
                    {[...BENCH_BY_LEVEL, BENCH_TOTAL].map((r, i) => (
                      <div key={r.label} className="ck-m-lev ck-fade-in" style={{ animationDelay: `${i * 0.12}s`, ...(i === 3 ? { borderTop: "1px solid var(--ck-line)", paddingTop: 5 } : {}) }}>
                        <div style={{ whiteSpace: "nowrap" }}><b style={{ display: "inline" }}>{r.label === "Managing Director" ? "MD" : r.label}</b> <span className="ck-small" style={{ display: "inline" }}>{r.sub.replace(" people", "")}</span></div>
                        <div className="ck-bar" style={{ height: 13 }}>
                          {r.below > 0 && <span className="ck-b" style={{ flex: r.below }}>{r.below}</span>}
                          {r.at > 0 && <span className="ck-a" style={{ flex: r.at }}>{r.at}</span>}
                          {r.above > 0 && <span className="ck-u" style={{ flex: r.above }}>{r.above}</span>}
                        </div>
                        <span className="ck-pct">{Math.round((r.below / (r.below + r.at + r.above)) * 100)}%</span>
                      </div>
                    ))}
                  </Insight>
                ))}
                {scene === 1 && (
                  <Insight key="comp" title="Share below target, competency by level" q="Which competency falls short at which level?" yr="FY26"
                    read="Hot spot: AI & Data Fluency for Partners, 89% below target." action="Target AI & Data Fluency at Partner level" foot="315 ratings · FY26">
                    <table className="ck-heat">
                      <thead><tr><th>Competency</th>{BELOW_BY_COMPETENCY.cols.map((c) => <th key={c}>{c}</th>)}</tr></thead>
                      <tbody>
                        {HEAT_ROWS.map((r) => (
                          <tr key={r.label}><td>{r.label}</td>{r.values.map((v, i) => <td key={i} className={heatClass(v)} style={r.label === "AI & Data Fluency" && i === 2 && local > 1600 ? { boxShadow: "0 0 0 1.5px var(--ck-navy)" } : undefined}>{v}%</td>)}</tr>
                        ))}
                      </tbody>
                    </table>
                    <span style={{ fontSize: 8.5, color: "var(--ck-muted)" }}>Deal Execution and People Leadership: 0% below at every level.</span>
                  </Insight>
                )}
                {scene === 2 && (
                  <Insight key="trend" title="Share below target over time" q="Is the below-target group shrinking at each level?" yr="FY24 to FY26"
                    read="Since targets were raised in FY24, the share below target fell from 44% to 20%. Partners still sit highest, at 56%." action="Watch Partners: the highest share still below" foot="45 people · three cycles">
                    <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label="Share below target by level, FY24 to FY26">
                      {[0, 40, 80].map((v) => <g key={v}><line x1={x0} x2={x1} y1={Y(v)} y2={Y(v)} stroke="#e2e8f0" /><text x={x0 - 5} y={Y(v) + 3} fontSize="8" textAnchor="end" fill="#62748e" fontFamily="Inter, sans-serif">{v}%</text></g>)}
                      {TREND.lines.map((l) => (
                        <g key={l.label}>
                          <polyline points={l.v.map((v, i) => `${X(i)},${Y(v)}`).join(" ")} fill="none" stroke={l.color} strokeWidth={l.w} strokeLinejoin="round" style={{ strokeDasharray: 400, strokeDashoffset: local > 300 ? 0 : 400, transition: "stroke-dashoffset 1.4s ease" }} />
                          <text x={X(2) + 6} y={Y(l.v[2]) + 3 + ({ All: -4, Principal: 3, MD: 8, Partner: 0 } as Record<string, number>)[l.label]} fontSize="8.5" fill={l.label === "MD" ? "#90a1b9" : l.color} fontWeight={l.label === "All" ? 700 : 500} fontFamily="Inter, sans-serif">{l.label} {l.v[2]}%</text>
                        </g>
                      ))}
                      {TREND.years.map((y, i) => <text key={y} x={X(i)} y={H - 4} fontSize="8.5" textAnchor="middle" fill="#62748e" fontFamily="Inter, sans-serif">{y}</text>)}
                    </svg>
                  </Insight>
                )}
              </div>
            </div>
          </AppShell>
        </div>
      </StepFrame>
    </div>
  );
}

/* ---------------- Step 2: decide where to focus ---------------- */
const P2 = [5600, 7000, 6000];
const CANDIDATES = [
  { t: "AI & Data Fluency · Partners", s: "An emerging skill · 8 of 9 Partners below target" },
  { t: "Transformation Leadership · all levels", s: "An emerging skill · 15 of 45 people below target" },
  { t: "First-time managers", s: "A group · 4 of 6 people in their first two years below target" },
];
const OPTIONS = [
  { t: "Accept it", s: "Hold the standard, and revisit at the FY27 review.", e: "" },
  { t: "Accelerate development", s: "A targeted path for the 8 Partners below target.", e: "Moved 11 points in two cycles.", pick: true },
  { t: "Widen the pool of candidates", s: "Consider MDs for Partner roles that need this skill.", e: "13 of 14 MDs meet the standard.", pick: true },
  { t: "Rethink the role", s: "Share AI work across each deal team.", e: "" },
];

export function PlanStep2() {
  const { ref, t } = useLoopClock(P2.reduce((a, b) => a + b), P2[0] + P2[1] + 3000);
  const { scene, local } = scenes(P2, t);
  const picked = scene === 0 && local > 3300;
  const voice = scene === 0 ? undefined : scene === 1 ? (local > 1500 && local < 5600 ? "speaking" : "listening") : "listening";
  return (
    <div ref={ref} style={{ width: "100%", height: "100%" }}>
      <StepFrame heading={stepHeading("Plan", 2)} dots={<SceneDots count={3} active={scene} />}>
        <div style={{ height: 302 }}>
          <AppShell {...shell("Focus")}>
            <div style={split()}>
              <AgentPane placeholder="Ask anything…" voice={voice as "speaking" | "listening" | undefined}>
                <DoneNote>Ranked every shortfall by size and level</DoneNote>
                {t >= 500 && <Bubble>Three places you could focus: a competency, an emerging skill or a group. Pick one, and I will set out your options.</Bubble>}
                {t >= P2[0] + 200 && <YouSay>AI &amp; Data Fluency for Partners. What would you do?</YouSay>}
                {t >= P2[0] + 1500 && <Bubble>I would pair two options. Development alone moved this gap slowly: in two cycles, from all nine Partners below target to eight. And 13 of 14 MDs already meet the Partner standard here. <SourceChip>FY24 to FY26</SourceChip></Bubble>}
                {t >= P2[0] + P2[1] + 300 && <YouSay>Agreed. Accelerate development and widen the pool.</YouSay>}
                {t >= P2[0] + P2[1] + 1300 && <DoneNote>Focus area recorded for the leadership team</DoneNote>}
              </AgentPane>
              <div style={{ minHeight: 0, display: "grid", gridTemplateRows: "minmax(0,1fr)" }}>
                {scene === 0 && (
                  <Insight key="cands" title="Where could you focus?" q="Every shortfall, ranked by size · FY26" foot="7 competencies · 3 levels · 2 groups">
                    {CANDIDATES.map((c, i) => (
                      <div key={c.t} className={`ck-m-row-sel ck-fade-in ${picked && i === 0 ? "ck-on" : ""}`} style={{ animationDelay: `${i * 0.15}s` }}><b>{c.t}</b>{c.s}</div>
                    ))}
                  </Insight>
                )}
                {scene === 1 && (
                  <Insight key="opts" title="Options · AI & Data Fluency for Partners" q="For this shortfall, what could you do?" foot="Your leadership team chooses">
                    {OPTIONS.map((o) => (
                      <div key={o.t} className="ck-m-opt" style={o.pick && local > 2600 ? { borderStyle: "dashed", borderColor: "var(--ck-blue)" } : undefined}>
                        <span className="rad" />
                        <span><b style={{ display: "inline" }}>{o.t}.</b> {o.s}{o.pick && <><br /><em>{o.e}</em>{local > 2600 && <span style={{ fontSize: 8, fontWeight: 600, color: "var(--ck-blue)", marginLeft: 6 }}>Agent&rsquo;s view</span>}</>}</span>
                      </div>
                    ))}
                  </Insight>
                )}
                {scene === 2 && (
                  <Insight key="agreed" title="Agreed focus area" q="Recorded for the leadership team · tracked at every checkpoint" foot="AI & Data Fluency · Partners">
                    <dl className="ck-m-kv">
                      <dt>Focus</dt><dd>AI &amp; Data Fluency for Partners</dd>
                      <dt>Why</dt><dd>8 of 9 Partners below target, the largest gap at any level</dd>
                      <dt>Options</dt><dd>Accelerate development, and widen the pool of candidates</dd>
                      <dt>Goal</dt><dd>From 89% to 50% below target by the FY27 review</dd>
                      <dt>Owner</dt><dd>Leadership team</dd>
                    </dl>
                    <span className="ck-m-approved" style={{ opacity: local > 1300 ? 1 : 0, transition: "opacity .4s" }}><Check className="ck-ico" aria-hidden="true" />Agreed by the leadership team · 14 Jan 2027</span>
                  </Insight>
                )}
              </div>
            </div>
            <Cursor x={picked ? 330 : 420} y={picked ? 60 : 190} visible={scene === 0 && local > 1800} clicked={scene === 0 && local > 3300 && local < 4100} />
          </AppShell>
        </div>
      </StepFrame>
    </div>
  );
}

/* ---------------- Step 3: see which levers are working ---------------- */
const P3 = [6000, 6400, 6800];
const LEVERS = [
  { t: "Developing", v: 9, where: "CraftArc" },
  { t: "Hiring", v: 5, where: "Recruiting system" },
  { t: "Promoting", v: 4, where: "CraftArc" },
  { t: "Retaining", v: 3, where: "HR system" },
  { t: "Exiting", v: 2, where: "HR system" },
  { t: "Borrowing", v: 1, where: "Staffing plan" },
];
const COMBINED = [{ l: "0 to 1", v: 0.03, n: 10 }, { l: "2", v: 0.09, n: 37 }, { l: "3", v: 0.14, n: 73 }, { l: "4", v: 0.19, n: 51 }];

export function PlanStep3() {
  const { ref, t } = useLoopClock(P3.reduce((a, b) => a + b), P3[0] + 3400);
  const { scene, local } = scenes(P3, t);
  return (
    <div ref={ref} style={{ width: "100%", height: "100%" }}>
      <StepFrame heading={stepHeading("Plan", 3)} dots={<SceneDots count={3} active={scene} />}>
        <div style={{ height: 302 }}>
          <AppShell {...shell("Levers")}>
            <div style={split()}>
              <AgentPane placeholder="Ask anything…">
                <DoneNote>Read development plans and promotions</DoneNote>
                {t >= 500 && <DoneNote>Read hires from your recruiting system</DoneNote>}
                {t >= 1000 && <DoneNote>Read exits from your HR system</DoneNote>}
                {t >= 1700 && <Bubble>Six levers moved your gap since FY24. Here is what each one closed.</Bubble>}
                {t >= P3[0] + 200 && <YouSay mode="Text">Which ones are yielding?</YouSay>}
                {t >= P3[0] + 1100 && <Bubble>Development and hiring closed the most. Borrowing closed 1 point.</Bubble>}
                {t >= P3[0] + P3[1] + 200 && <YouSay mode="Text">Is development spend going to the right levers?</YouSay>}
                {t >= P3[0] + P3[1] + 1100 && <Bubble>Partly. People who combine several kinds of development gain the most. Treat that as correlation, and test it before you move budget.</Bubble>}
              </AgentPane>
              <div style={{ minHeight: 0, display: "grid", gridTemplateRows: "minmax(0,1fr)" }}>
                {scene < 2 ? (
                  <Insight key="levers" title="Which levers are closing the gap" q="Points of the gap closed since FY24 · all levels" yr="FY24 to FY26"
                    read={scene === 1 ? "Development closed 9 of the 24 points, and hiring 5. Borrowing closed 1." : undefined} action={scene === 1 ? "Weigh borrowing against development for Partners" : undefined} foot="6 levers · wherever they run">
                    {LEVERS.map((l, i) => {
                      const on = scene === 1 || local >= 1700 + i * 300;
                      return (
                        <div key={l.t} style={{ display: "grid", gridTemplateColumns: "62px minmax(0,1fr) 16px 86px", gap: 7, alignItems: "center", fontSize: 9.5, lineHeight: 1.2, opacity: on ? 1 : 0.2, transition: "opacity .4s" }}>
                          <b style={{ color: "var(--ck-ink)", fontWeight: 600 }}>{l.t}</b>
                          <div className="ck-meter" style={{ height: 8 }}><i style={{ width: on ? `${(l.v / 9) * 100}%` : 0, background: l.where === "CraftArc" ? "var(--ck-blue)" : "#90a1b9", transition: "width .8s ease" }} /></div>
                          <span className="ck-tnum" style={{ textAlign: "right", fontWeight: 600, color: "var(--ck-ink)" }}>{l.v}</span>
                          <span className="ck-m-chip" style={{ fontSize: 7.5, padding: "0 6px", justifySelf: "start" }}>{l.where === "CraftArc" ? "Runs in CraftArc" : l.where}</span>
                        </div>
                      );
                    })}
                  </Insight>
                ) : (
                  <Insight key="combined" title="Development works better combined" q="Rating gain a year, by kinds of development used" yr="FY22 to FY25"
                    read="People who combined four kinds of development (training, mentoring, stretch work and coaching) gained +0.19 levels a year, against +0.03 for one or none." action="Encourage plans that combine them" foot="171 person-years · correlation, not cause">
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0,1fr))", gap: 10, alignItems: "end", height: 92, padding: "0 6px" }}>
                      {COMBINED.map((c, i) => (
                        <div key={c.l} style={{ display: "grid", gap: 3, justifyItems: "center", alignContent: "end", height: "100%" }}>
                          <b className="ck-tnum" style={{ fontSize: 9.5, color: "var(--ck-ink)" }}>+{c.v.toFixed(2)}</b>
                          <span style={{ width: "70%", height: local > 300 ? `${(c.v / 0.19) * 56}px` : 0, background: i === 3 ? "var(--ck-blue)" : "#90a1b9", borderRadius: "3px 3px 0 0", transition: `height .8s ease ${i * 0.12}s` }} />
                          <span style={{ fontSize: 8.5, color: "var(--ck-ink-2)" }}>{c.l} kinds</span>
                        </div>
                      ))}
                    </div>
                  </Insight>
                )}
              </div>
            </div>
          </AppShell>
        </div>
      </StepFrame>
    </div>
  );
}

/* ---------------- Step 4: track whether the gap is closing ---------------- */
const P4 = [7200, 11000];
const FOCUS = [
  { t: "AI & Data Fluency · Partners", from: 89, now: 67, goal: 50, pts: [100, 89, 67], k: "covered" as const, s: "Closing" },
  { t: "Transformation Leadership · all", from: 33, now: 27, goal: 20, pts: [38, 33, 27], k: "covered" as const, s: "Closing" },
  { t: "First-time managers", from: 67, now: 67, goal: 33, pts: [60, 67, 67], k: "probe" as const, s: "Flat" },
];
function Spark({ pts }: { pts: number[] }) {
  const X = (i: number) => 2 + i * 23, Y = (v: number) => 20 - (v / 100) * 18;
  return <svg className="ck-m-spark" width="50" height="22" viewBox="0 0 50 22" aria-hidden="true"><polyline points={pts.map((v, i) => `${X(i)},${Y(v)}`).join(" ")} fill="none" stroke="#245de5" strokeWidth="1.6" /><circle cx={X(2)} cy={Y(pts[2])} r="2.4" fill="#245de5" /></svg>;
}

export function PlanStep4() {
  const { ref, t } = useLoopClock(P4.reduce((a, b) => a + b), P4[0] + 4800);
  const { scene, local } = scenes(P4, t);
  return (
    <div ref={ref} style={{ width: "100%", height: "100%" }}>
      <StepFrame heading={stepHeading("Plan", 4)} dots={<SceneDots count={2} active={scene} />}>
        <div style={{ height: 302 }}>
          <AppShell {...shell("Trajectory")}>
            <div style={split()}>
              <AgentPane placeholder="Ask anything…" replies={t >= P4[0] + 1000 && t < P4[0] + 3200 ? ["Send it now", "Schedule it"] : undefined} picked={t >= P4[0] + 2700 ? 1 : undefined}>
                <DoneNote>Read the Q1 2027 checkpoints</DoneNote>
                {t >= 500 && <DoneNote>Checked 3 focus areas by level and competency</DoneNote>}
                {t >= 1200 && <Bubble>Two focus areas are closing. First-time managers have not moved since the FY26 review.</Bubble>}
                {t >= P4[0] + 200 && <Bubble>I drafted the Q1 update for the board. The flat area comes first under what needs attention.</Bubble>}
                {t >= P4[0] + 3200 && <YouSay mode="Text">Looks right. Send it after Thursday&rsquo;s leadership meeting.</YouSay>}
                {t >= P4[0] + 4300 && <DoneNote>Scheduled for the board · 22 Apr</DoneNote>}
              </AgentPane>
              <div style={{ minHeight: 0, display: "grid", gridTemplateRows: "minmax(0,1fr)" }}>
                {scene === 0 ? (
                  <Insight key="track" title="Agreed focus areas" q="Share below target · FY25 review, FY26 review, Q1 2027" yr="Q1 2027"
                    read={local > 1200 ? "Two areas are closing. First-time managers are flat at 67%." : undefined}
                    action={local > 1200 ? "Assign plans to 2 first-time managers" : undefined} foot="3 focus areas · checked at every checkpoint">
                    {FOCUS.map((f, i) => (
                      <div key={f.t} className="ck-fade-in" style={{ animationDelay: `${i * 0.15}s`, display: "grid", gridTemplateColumns: "minmax(0,1fr) 50px 68px 44px", gap: 6, alignItems: "center", padding: "4px 0", borderBottom: i < 2 ? "1px solid var(--ck-line)" : undefined, fontSize: 9.5 }}>
                        <span style={{ color: "var(--ck-ink)", fontWeight: 600, lineHeight: 1.3 }}>{f.t}<span style={{ display: "block", fontWeight: 400, fontSize: 8.5, color: "var(--ck-muted)" }}>Goal {f.goal}%</span></span>
                        <Spark pts={f.pts} />
                        <span className="ck-tnum" style={{ color: "var(--ck-ink-2)" }}>{f.from}% to <b style={{ color: "var(--ck-ink)" }}>{f.now}%</b></span>
                        <span className="ck-pill-sm" style={{ justifySelf: "end" }}><StatusPill kind={f.k}>{f.s}</StatusPill></span>
                      </div>
                    ))}
                  </Insight>
                ) : (
                  <div className="ck-m-panel ck-fade-in" style={{ gridTemplateRows: "auto minmax(0,1fr)" }}>
                    <div className="ck-m-dochd-bar">Board update · Q1 2027<span className="ck-m-approved" style={{ fontSize: 9, opacity: local > 4300 ? 1 : 0, transition: "opacity .4s" }}><Check className="ck-ico" style={{ width: 10, height: 10 }} aria-hidden="true" />Approved by {EVALUATOR.name}</span></div>
                    <ScrollDoc t={local} stops={[[0, "top"], [5200, "focus"], [8200, "end"]]}>
                      <div className="ck-m-dochead"><span>CraftArc</span><span>Board update</span><span>April 2027</span></div>
                      <b className="ck-m-doctitle">Leadership Bench Update · Q1 2027</b>
                      <span className="ck-m-docsub">For the board · from the leadership team</span>
                      <div className="ck-m-callout-n"><b>Two of three focus areas are closing. First-time managers need attention.</b>This update draws on the FY26 reviews of 45 people and the Q1 2027 checkpoints. Each figure is the share of people below the target for their level.</div>
                      <span className="ck-m-dochd">Where we stand</span>
                      <p className="ck-m-docp">At the FY26 review, 20% of leaders were below target, down from 44% when targets were raised in FY24. Partners carry the largest share, at 56%, and the gap sits in the emerging competencies.</p>
                      <span className="ck-m-dochd" data-stop="focus">Focus areas</span>
                      <ul className="ck-m-docbul">
                        <li><b>AI &amp; Data Fluency, Partners.</b> From 89% to 67% below target, against a goal of 50% by the FY27 review. Closing.</li>
                        <li><b>Transformation Leadership, all levels.</b> From 33% to 27%. Closing.</li>
                        <li><b>First-time managers.</b> Flat at 67%. Two of the four below target have no development plan.</li>
                      </ul>
                      <span className="ck-m-dochd">What is working</span>
                      <p className="ck-m-docp">Development and hiring closed most of the gap since FY24. People who combine several kinds of development gain the most.</p>
                      <span className="ck-m-dochd">What needs attention</span>
                      <p className="ck-m-docp">First-time managers. The leadership team will review a development path for them at its next meeting.</p>
                      <div className="ck-m-docfoot">Confidential · Board of directors</div>
                    </ScrollDoc>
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

export const PLAN_STEPS = [PlanStep1, PlanStep2, PlanStep3, PlanStep4];
