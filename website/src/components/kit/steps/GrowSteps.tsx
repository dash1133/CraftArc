"use client";
// How it works · Grow, animated (Dash's feedback on Define and Assess, applied to Grow, 30 Nov 2026): the tool's own
// screens in the Assess look. Steps 1 and 2 are My Arc's development plan (the approved blend) with the agent on the
// left, live by voice where the person talks to it. Step 3 is the evaluator's view of a widening gap, ending in the
// same checkpoint row as My People. Step 4 is a development path for a group, built from what worked in the firm and
// then made personal. Sample people, deals and numbers. People make every call.
import { Check, Users, GraduationCap, Briefcase, Circle } from "lucide-react";
import { SUBJECT, EVALUATOR, JOURNEY_STEPS } from "@/content/sampleProduct";
import { StepFrame, stepHeading, SourceChip } from "../parts";
import { StatusPill, RatingScale, EvidenceTag, MarkPerson, MarkStandard, MarkNext } from "../primitives";
import { useLoopClock } from "../useLoopClock";
import { SceneDots, Cursor } from "./anim";
import { AppShell, AgentPane, Bubble, YouSay, DoneNote, MiniTable, Journey, JourneyHead } from "./AppShell";

const ME = { name: SUBJECT.name, role: SUBJECT.role, initial: SUBJECT.initial };
const HALE = { name: EVALUATOR.name, role: EVALUATOR.role, initial: EVALUATOR.initial };
const planShell = (on: string) => ({
  crumbs: ["My Arc", "Development plan"], user: ME, title: "Development plan", tight: true,
  tabs: ["Development plan", "Tracking", "Review suggestions"].map((l) => ({ label: l, on: l === on })),
});
const split = (w = 190) => ({ display: "grid", gridTemplateColumns: `${w}px minmax(0,1fr)`, gridTemplateRows: "minmax(0,1fr)", height: "100%" }) as const;
const scenes = (ms: number[], t: number) => {
  let acc = 0;
  for (let i = 0; i < ms.length; i++) { if (t < acc + ms[i]) return { scene: i, local: t - acc }; acc += ms[i]; }
  return { scene: ms.length - 1, local: ms[ms.length - 1] };
};
function Panel({ title, sub, right, children }: { title: string; sub?: string; right?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="ck-m-ic ck-fade-in" style={{ gridTemplateRows: "auto minmax(0,1fr)" }}>
      <div className="ck-m-ic-h"><div><b>{title}</b>{sub && <span className="q">{sub}</span>}</div>{right && <span style={{ marginLeft: "auto" }}>{right}</span>}</div>
      <div style={{ minHeight: 0, display: "grid", alignContent: "start", gap: 6 }}>{children}</div>
    </div>
  );
}
function MarksKey() {
  return (
    <span className="ck-row" style={{ gap: 8, fontSize: 8.5, color: "var(--ck-ink-2)" }}>
      <span className="ck-row" style={{ gap: 3 }}><MarkPerson size={9} />You</span>
      <span className="ck-row" style={{ gap: 3 }}><MarkStandard size={9} />Principal</span>
      <span className="ck-row" style={{ gap: 3 }}><MarkNext size={9} />Managing Director</span>
    </span>
  );
}

/* ---------------- Step 1: your own path to your next role ---------------- */
const G1 = [6600, 5800, 6600];
const NEEDS = [
  { c: "Origination & Relationships", r: 0 as const, b: "Brings in deals through their own relationships. Two of their own leads reach the investment committee each year." },
  { c: "Investment Judgment", r: 1 as const, b: "Writes the investment view on every deal they lead, and defends it at the committee." },
  { c: "People Leadership", r: 2 as const, b: "Coaches associates to lead a workstream. You already meet this." },
];

export function GrowStep1() {
  const { ref, t } = useLoopClock(G1.reduce((a, b) => a + b), G1[0] + G1[1] + 3600);
  const { scene, local } = scenes(G1, t);
  return (
    <div ref={ref} style={{ width: "100%", height: "100%" }}>
      <StepFrame heading={stepHeading("Grow", 1)} dots={<SceneDots count={3} active={scene} />}>
        <div style={{ height: 302 }}>
          <AppShell {...planShell("Development plan")}>
            <div style={split()}>
              <AgentPane placeholder="Ask anything…">
                <YouSay mode="Text">What does Managing Director ask of me that I don&rsquo;t do yet?</YouSay>
                {t >= 1100 && <Bubble>Two things, in behaviors your evaluator can see. Your People Leadership already meets the MD standard. <SourceChip>Leadership model</SourceChip></Bubble>}
                {t >= G1[0] + 200 && <Bubble>Two routes build on your strengths, and your evaluator agreed both are open.</Bubble>}
                {t >= G1[0] + 2200 && <YouSay>Let&rsquo;s go for Managing Director.</YouSay>}
                {t >= G1[0] + 3400 && <DoneNote>Route agreed with {EVALUATOR.name}</DoneNote>}
                {t >= G1[0] + G1[1] + 200 && <Bubble>Here is your plan, with milestones. Request a checkpoint anytime to see if you are on track.</Bubble>}
              </AgentPane>
              <div style={{ minHeight: 0, display: "grid", gridTemplateRows: "minmax(0,1fr)" }}>
                {scene === 0 && (
                  <Panel key="needs" title="What Managing Director asks of you" sub="In behaviors your evaluator can observe">
                    <MarksKey />
                    {NEEDS.map((n, i) => (
                      <div key={n.c} className="ck-m-beh ck-fade-in" style={{ animationDelay: `${0.6 + i * 0.4}s` }}>
                        <div><b>{n.c}</b><RatingScale rating={n.r} target={1} next={2} /></div>
                        <span style={{ color: n.r === 2 ? "var(--ck-muted)" : "var(--ck-ink)" }}>{n.b}</span>
                      </div>
                    ))}
                  </Panel>
                )}
                {scene === 1 && (
                  <Panel key="routes" title="Routes built around your strengths" sub="Up, or across the firm · agreed with the firm">
                    <div className={`ck-m-route ck-fade-in ${local > 2600 ? "ck-on" : ""}`}><span className="tag">Up</span><b>Managing Director, deal team</b>Builds on your investment judgment and your coaching. Origination is the area to build.</div>
                    <div className="ck-m-route ck-fade-in" style={{ animationDelay: ".2s" }}><span className="tag">Across</span><b>Principal, Portfolio Operations</b>Builds on your board and value creation work on Cedar. A move across the firm, with a smaller gap.</div>
                    <span className="ck-m-approved" style={{ fontSize: 9.5, opacity: local > 3400 ? 1 : 0, transition: "opacity .4s" }}><Check className="ck-ico" aria-hidden="true" />Agreed with {EVALUATOR.name}, your evaluator · 18 Jan 2027</span>
                  </Panel>
                )}
                {scene === 2 && (
                  <Panel key="plan" title="Your plan · Managing Director" sub="Goals, milestones and progress" right={<span className="ck-m-btn" style={{ marginTop: 0, fontSize: 8.5, padding: "3px 7px", whiteSpace: "nowrap" }}>Request a checkpoint</span>}>
                    <MiniTable className="ck-m-table-sm" cols={[["Competency", "minmax(0,1fr)"], ["Where you are", "92px"], ["Progress", "54px"]]}>
                      {[["Origination & Relationships", 0, "Own an origination channel", "1 of 3"], ["Investment Judgment", 1, "Write the view on every deal I lead", "2 of 4"]].map(([c, r, g, p]) => (
                        <div key={c as string} style={{ display: "contents" }}>
                          <div className="ck-m-td"><b>{c}</b><span className="ck-m-sub2">{g}</span></div>
                          <div className="ck-m-td"><RatingScale rating={r as 0 | 1} target={1} next={2} /></div>
                          <div className="ck-m-td">{p}<span className="ck-m-sub2">milestones</span></div>
                        </div>
                      ))}
                    </MiniTable>
                    <span className="ck-m-sec" style={{ marginTop: 2 }}>Milestones · own an origination channel</span>
                    <div className="ck-m-ms">
                      <span className="done"><b>Feb</b>Map 20 founders in industrials</span>
                      <span className="now"><b>Apr</b>First outbound series</span>
                      <span><b>Jun</b>Two of my own leads reach the committee</span>
                    </div>
                  </Panel>
                )}
              </div>
            </div>
          </AppShell>
        </div>
      </StepFrame>
    </div>
  );
}

/* ---------------- Step 2: a development assistant ---------------- */
const G2 = [5600, 6600, 7200];
const MATCHES = [
  { icon: Users, t: "Mentor · Priya Nair, MD", s: "Built an origination channel last year" },
  { icon: GraduationCap, t: "Course · Sector mapping", s: "Two half days · next run in February" },
  { icon: Briefcase, t: "Stretch role · founder outreach", s: "Co-lead the Q2 industrials push" },
];

export function GrowStep2() {
  const { ref, t } = useLoopClock(G2.reduce((a, b) => a + b), G2[0] + G2[1] + 5200);
  const { scene, local } = scenes(G2, t);
  const voice = scene === 0 ? undefined : (scene === 1 ? (local < 1600 || local > 3600 ? "speaking" : "listening") : (local < 1500 || local > 3600 ? "speaking" : "listening"));
  return (
    <div ref={ref} style={{ width: "100%", height: "100%" }}>
      <StepFrame heading={stepHeading("Grow", 2)} dots={<SceneDots count={3} active={scene} />}>
        <div style={{ height: 302 }}>
          <AppShell {...planShell(scene === 2 ? "Tracking" : "Development plan")}>
            <div style={split()}>
              <AgentPane placeholder="Ask anything…" voice={voice as "speaking" | "listening" | undefined}>
                <DoneNote>Searched the firm&rsquo;s mentor list</DoneNote>
                {t >= 500 && <DoneNote>Checked the course calendar</DoneNote>}
                {t >= 1000 && <DoneNote>Found a deal that needs outreach help</DoneNote>}
                {t >= 1600 && <Bubble>Three options for &ldquo;Own an origination channel&rdquo;, matched to your gap and your calendar.</Bubble>}
                {t >= G2[0] + 200 && <Bubble>Priya Nair built a channel like this last year. She has 30 minutes on Tuesday. Shall I book it?</Bubble>}
                {t >= G2[0] + 1700 && <YouSay>Book it. Remind me Monday what to bring.</YouSay>}
                {t >= G2[0] + 3600 && <Bubble>Booked. On Monday I will send you three questions from your last review.</Bubble>}
                {t >= G2[0] + G2[1] && <div className="ck-m-sec ck-fade-in" style={{ textAlign: "center", padding: "2px 0" }}>Wednesday, a week later</div>}
                {t >= G2[0] + G2[1] + 200 && <Bubble>How did it go with Priya? Tell me one thing you will try.</Bubble>}
                {t >= G2[0] + G2[1] + 1600 && <YouSay>Five founder calls a week, starting now.</YouSay>}
                {t >= G2[0] + G2[1] + 3600 && <Bubble>Logged, and added to your goal. Maple closes this month, so I moved the course to March.</Bubble>}
              </AgentPane>
              <div style={{ minHeight: 0, display: "grid", gridTemplateRows: "minmax(0,1fr)" }}>
                {scene < 2 ? (
                  <Panel key="match" title="Matched to your goal" sub="Own an origination channel · Developing, target Proficient">
                    {MATCHES.map(({ icon: Icon, t: title, s }, i) => (
                      <div key={title} className="ck-m-match ck-fade-in" style={{ animationDelay: `${i * 0.2}s`, ...(scene === 1 && i === 0 ? { borderColor: "var(--ck-blue)", boxShadow: "0 0 0 2px var(--ck-blue-50)" } : {}) }}>
                        <span className="ck-theme-ic"><Icon className="ck-ico" aria-hidden="true" /></span><span><b>{title}</b>{s}</span>
                      </div>
                    ))}
                    {scene === 1 && local > 3600 && (
                      <div className="ck-m-cal ck-fade-in">
                        <span className="day"><i>JAN</i><b>12</b></span>
                        <span><b>Mentor session · Priya Nair</b>Tue 12 Jan, 9:00 · reminder on Monday</span>
                      </div>
                    )}
                  </Panel>
                ) : (
                  <Panel key="track" title="Own an origination channel" sub="Activities · tracked by the CraftArc Agent" right={<span className="ck-pill-sm"><StatusPill kind="ontrack">On track</StatusPill></span>}>
                    <div className="ck-prog-trk" style={{ height: 6, borderRadius: 3, background: "var(--ck-band)", overflow: "hidden" }}><i style={{ display: "block", height: "100%", width: local > 3600 ? "62%" : "50%", background: "var(--ck-progress)", transition: "width .8s ease" }} /></div>
                    <span style={{ fontSize: 9, color: "var(--ck-muted)" }}>{local > 3600 ? "5 of 8" : "4 of 8"} activities done</span>
                    <div>
                      {[
                        ["Map 20 founders in industrials", "Done · Jan 6", true],
                        ["Mentor session with Priya Nair", "Done · Jan 12", true],
                        ...(local > 3600 ? [["Five founder calls a week", "Started · Jan 20", true] as const] : []),
                        ["Sector mapping course", local > 3600 ? "Moved to March" : "Feb 9", false],
                        ["Co-lead the Q2 industrials push", "From April", false],
                      ].map(([a, w, done]) => (
                        <div key={a as string} className="ck-m-act ck-fade-in">
                          {done ? <Check className="ck-ico" style={{ color: "var(--ck-above)" }} aria-hidden="true" /> : <Circle className="ck-ico" style={{ color: "var(--ck-line-2)" }} aria-hidden="true" />}
                          {a}<em>{w}</em>
                        </div>
                      ))}
                    </div>
                  </Panel>
                )}
              </div>
            </div>
          </AppShell>
        </div>
      </StepFrame>
    </div>
  );
}

/* ---------------- Step 3: spot who is drifting off track, early ---------------- */
const G3 = [6200, 5600, 7000];
const OWEN = [
  { c: "Origination", self: 0.9, col: 0.8, prev: null as null | [number, number] },
  { c: "Investment Judgment", self: 1.8, col: 0.45, prev: [1.05, 0.95] as [number, number] },
  { c: "People Leadership", self: 1.1, col: 1.0, prev: null as null | [number, number] },
];
const SAW = [
  { d: "Linden deal", q: "Two of us raised the customer concentration risk. It wasn't in the memo that went to the committee." },
  { d: "Linden deal", q: "He stopped asking the deal team to challenge the model before the committee met." },
  { d: "Birch deal", q: "The numbers changed twice after the committee met, and the team heard late." },
];

export function GrowStep3() {
  const { ref, t } = useLoopClock(G3.reduce((a, b) => a + b), G3[0] + G3[1] + 5600);
  const { scene, local } = scenes(G3, t);
  const set = scene === 2 && local > 3400;
  const W = 330, x0 = 104, x1 = 318, rowH = 34, top = 22;
  const X = (v: number) => x0 + (v / 2) * (x1 - x0);
  return (
    <div ref={ref} style={{ width: "100%", height: "100%" }}>
      <StepFrame heading={stepHeading("Grow", 3)} dots={<SceneDots count={3} active={scene} />}>
        <div style={{ height: 302 }}>
          <AppShell crumbs={["My People", "Owen Brooks"]} user={HALE} title="Owen Brooks" sub="Principal · Annual review 2026">
            <div style={split()}>
              <AgentPane placeholder="Ask anything…">
                <DoneNote>Compared Owen&rsquo;s self-assessment with 5 colleagues</DoneNote>
                {t >= 500 && <DoneNote>Checked it against Annual review 2025</DoneNote>}
                {t >= 1200 && <Bubble>One gap is widening: investment judgment. Owen rates himself higher than last year, and colleagues see it lower.</Bubble>}
                {t >= G3[0] + 200 && <Bubble>Here is what colleagues saw. All three accounts are first-hand, and his results have not moved yet.</Bubble>}
                {t >= G3[0] + G3[1] + 200 && <Bubble>I am sharing this with you as Owen&rsquo;s evaluator. A checkpoint now could settle it while it is easy to correct. You decide.</Bubble>}
                {set && <DoneNote>Checkpoint set for Owen · Q1 2027</DoneNote>}
              </AgentPane>
              <div style={{ minHeight: 0, display: "grid", gridTemplateRows: "minmax(0,1fr)" }}>
                {scene === 0 && (
                  <Panel key="drift" title="Self-assessment vs colleagues" sub="Annual review 2026, with 2025 behind it">
                    <svg viewBox={`0 0 ${W} ${top + rowH * OWEN.length}`} width="100%" role="img" aria-label="Owen's self-assessment against his colleagues' view, with a widening gap on Investment Judgment">
                      {["Developing", "Proficient", "Distinctive"].map((l, i) => (
                        <g key={l}><line x1={X(i)} x2={X(i)} y1={top - 6} y2={top + rowH * OWEN.length - 10} stroke="#e2e8f0" /><text x={X(i)} y={10} fontSize="8.5" textAnchor={i === 0 ? "start" : i === 2 ? "end" : "middle"} fill="#62748e" fontFamily="Inter, sans-serif">{l}</text></g>
                      ))}
                      {OWEN.map((d, i) => {
                        const y = top + rowH * i + 8;
                        const wide = !!d.prev;
                        return (
                          <g key={d.c}>
                            <text x={0} y={y + 3} fontSize="9.5" fill="#314158" fontWeight={wide ? 600 : 400} fontFamily="Inter, sans-serif">{d.c}</text>
                            {d.prev && <g opacity={0.45}><line x1={X(d.prev[1])} x2={X(d.prev[0])} y1={y + 11} y2={y + 11} stroke="#cad5e2" strokeWidth="1.5" /><circle cx={X(d.prev[1])} cy={y + 11} r="3.5" fill="#245de5" /><circle cx={X(d.prev[0])} cy={y + 11} r="3.5" fill="#fff" stroke="#245de5" strokeWidth="1.5" /><text x={X(d.prev[0]) + 7} y={y + 14} fontSize="7.5" fill="#62748e" fontFamily="Inter, sans-serif">2025</text></g>}
                            <line x1={X(d.col)} x2={X(d.self)} y1={y} y2={y} stroke={wide ? "#e17100" : "#cad5e2"} strokeWidth={wide ? 2.5 : 2} style={{ strokeDasharray: 220, strokeDashoffset: local > 600 ? 0 : 220, transition: "stroke-dashoffset 1s ease" }} />
                            <circle cx={X(d.col)} cy={y} r="5" fill="#245de5" stroke="#fff" strokeWidth="1.5" />
                            <circle cx={X(d.self)} cy={y} r="5" fill="#fff" stroke="#245de5" strokeWidth="1.8" />
                          </g>
                        );
                      })}
                    </svg>
                    <div className="ck-legend" style={{ fontSize: 8.5, gap: 10 }}>
                      <span><svg width="8" height="8" viewBox="0 0 12 12" aria-hidden="true"><circle cx="6" cy="6" r="5" fill="#245de5" /></svg>Colleagues</span>
                      <span><svg width="8" height="8" viewBox="0 0 12 12" aria-hidden="true"><circle cx="6" cy="6" r="4.5" fill="#fff" stroke="#245de5" strokeWidth="1.8" /></svg>Self</span>
                      <span><i className="ck-sq" style={{ background: "var(--ck-below)", height: 3, width: 12, borderRadius: 2 }} />Gap widening</span>
                    </div>
                  </Panel>
                )}
                {scene === 1 && (
                  <Panel key="saw" title="What colleagues saw · Investment Judgment" sub="From the Annual review 2026 interviews · not named">
                    {SAW.map((s, i) => (
                      <div key={s.q} className="ck-m-quote ck-fade-in" style={{ animationDelay: `${i * 0.35}s` }}>
                        &ldquo;{s.q}&rdquo;
                        <span><span className="ck-ev-sm"><EvidenceTag kind="seen" label /></span>{s.d}</span>
                      </div>
                    ))}
                  </Panel>
                )}
                {scene === 2 && (
                  <Panel key="act" title="Shared with you as Owen's evaluator" sub="Investment Judgment · the gap widened in one cycle">
                    <div className="ck-m-b" style={{ fontSize: 9.5 }}>Owen rates his investment judgment Distinctive. Five colleagues see it as Developing, down from Proficient last year. Three of them saw it first-hand on Linden and Birch.</div>
                    {!set && (
                      <span className="ck-row" style={{ gap: 6 }}>
                        <span className="ck-m-btn" style={{ marginTop: 0, boxShadow: local > 2600 && local < 3600 ? "0 0 0 3px var(--ck-blue-50)" : undefined }}>Set a checkpoint</span>
                        <span className="ck-m-btn" style={{ marginTop: 0, background: "#fff", color: "var(--ck-ink-2)", boxShadow: "inset 0 0 0 1px var(--ck-line-2)" }}>Talk to Owen first</span>
                      </span>
                    )}
                    {set && (
                      <div className="ck-fade-in" style={{ display: "grid", gap: 4 }}>
                        <span className="ck-m-sec">My People · Checkpoints · Q1 2027</span>
                        <MiniTable className="ck-m-table-sm" cols={[["Person · period", "104px"], ["Tasks & status", "minmax(0,1fr)"]]} headAlign={[undefined, "center"]}>
                          <div className="ck-m-td" style={{ padding: 0 }} />
                          <div className="ck-m-td" style={{ padding: "3px 0" }}><JourneyHead labels={JOURNEY_STEPS} /></div>
                          <div className="ck-m-td" style={{ background: "#f5f9ff" }}><b>Owen Brooks</b><span className="ck-m-sub2">Checkpoint 1 · Jan to Mar 2027</span></div>
                          <div className="ck-m-td" style={{ background: "#f5f9ff" }}><Journey states={["done", "other", "locked", "locked", "locked"]} initials="OB" /></div>
                        </MiniTable>
                      </div>
                    )}
                  </Panel>
                )}
              </div>
            </div>
            <Cursor x={local > 1800 ? 255 : 380} y={local > 1800 ? 118 : 210} visible={scene === 2 && local > 1000 && local < 4400} clicked={scene === 2 && local > 2600 && local < 3400} />
          </AppShell>
        </div>
      </StepFrame>
    </div>
  );
}

/* ---------------- Step 4: development paths grounded in evidence ---------------- */
const G4 = [6200, 6000, 6800];
const WORKED = [
  { t: "Shadow an MD through a board cycle", v: 82 },
  { t: "Weekly feedback practice with a peer", v: 74 },
  { t: "Lead one hiring loop", v: 61 },
  { t: "Classroom course on management basics", v: 38 },
];

export function GrowStep4() {
  const { ref, t } = useLoopClock(G4.reduce((a, b) => a + b), G4[0] + G4[1] + 4200);
  const { scene, local } = scenes(G4, t);
  return (
    <div ref={ref} style={{ width: "100%", height: "100%" }}>
      <StepFrame heading={stepHeading("Grow", 4)} dots={<SceneDots count={3} active={scene} />}>
        <div style={{ height: 302 }}>
          <AppShell crumbs={["Leadership insights", "Development paths"]} user={HALE} title="Development paths" tight
            tabs={[{ label: "First-time managers", on: true }, { label: "Local leaders into global roles" }]}>
            <div style={split()}>
              <AgentPane placeholder="Ask anything…" replies={t >= G4[0] + G4[1] + 700 && t < G4[0] + G4[1] + 2400 ? ["Send to Mia and her evaluator", "Edit the path first"] : undefined} picked={t >= G4[0] + G4[1] + 1900 ? 0 : undefined}>
                <YouSay mode="Text">We want to speed up our first-time managers. What helps them grow?</YouSay>
                {t >= 900 && <DoneNote>Read research on developing first-time managers</DoneNote>}
                {t >= 1400 && <DoneNote>Read 3 cycles of your results · 18 managers</DoneNote>}
                {t >= 1900 && <DoneNote>Compared each activity with who moved up a level</DoneNote>}
                {t >= G4[0] + 200 && <Bubble>In your firm, practice on the job did better than the classroom. I wove the top three into a path, in the order they worked best.</Bubble>}
                {t >= G4[0] + G4[1] + 200 && <Bubble>I personalized the path for Mia Chen, from where she is and where she wants to go. Review it with her?</Bubble>}
                {t >= G4[0] + G4[1] + 2400 && <YouSay mode="Text">Yes. Send it to Mia and her evaluator.</YouSay>}
              </AgentPane>
              <div style={{ minHeight: 0, display: "grid", gridTemplateRows: "minmax(0,1fr)" }}>
                {scene === 0 && (
                  <Panel key="worked" title="What worked for first-time managers here" sub="Share rated a level higher in People Leadership at the next cycle">
                    {WORKED.map((a, i) => {
                      const on = local >= 2300 + i * 350;
                      return (
                        <div key={a.t} style={{ display: "grid", gap: 3, opacity: on ? 1 : 0.2, transition: "opacity .4s" }}>
                          <div className="ck-row" style={{ justifyContent: "space-between", fontSize: 9.5, gap: 8 }}><span style={{ color: "var(--ck-ink-2)" }}>{a.t}</span><b className="ck-tnum" style={{ color: "var(--ck-ink)" }}>{a.v}%</b></div>
                          <div className="ck-meter" style={{ height: 6 }}><i style={{ width: on ? `${a.v}%` : 0, background: a.v >= 60 ? "var(--ck-blue)" : "#90a1b9", transition: "width .8s ease" }} /></div>
                        </div>
                      );
                    })}
                    <span style={{ fontSize: 8.5, color: "var(--ck-muted)", borderTop: "1px solid var(--ck-line)", paddingTop: 4 }}>3 cycles · 18 first-time managers · updated every cycle</span>
                  </Panel>
                )}
                {scene === 1 && (
                  <Panel key="path" title="Path · first-time managers" sub="Woven from what worked in your firm">
                    {[
                      ["Months 1 to 3", "Weekly feedback practice with a peer", "74%"],
                      ["Months 2 to 6", "Shadow an MD through a board cycle", "82%"],
                      ["Month 6", "Lead one hiring loop", "61%"],
                      ["Only if new to managing", "Classroom course on management basics", "38%"],
                    ].map(([when, what, v], i) => (
                      <div key={what} className="ck-m-match ck-fade-in" style={{ gridTemplateColumns: "86px minmax(0,1fr) auto", alignItems: "center", animationDelay: `${i * 0.25}s`, opacity: i === 3 ? 0.7 : 1 }}>
                        <span style={{ fontSize: 8.5, fontWeight: 700, color: "var(--ck-muted)", textTransform: "uppercase", letterSpacing: ".04em" }}>{when}</span>
                        <b style={{ fontWeight: 600 }}>{what}</b>
                        <span className="ck-tnum" style={{ fontSize: 9, color: "var(--ck-muted)" }}>{v}</span>
                      </div>
                    ))}
                  </Panel>
                )}
                {scene === 2 && (
                  <Panel key="mia" title="Personalized for Mia Chen" sub="Principal · first year managing a team" right={<span className="ck-pill-sm"><StatusPill kind="progress">Draft</StatusPill></span>}>
                    <div className="ck-m-beh"><div><b>People Leadership</b><RatingScale rating={0} target={1} /></div><span>Where she wants to go: <b style={{ display: "inline" }}>lead a deal team</b>, the Managing Director route.</span></div>
                    {[
                      ["Skips the basics course", "She ran a team of four before she joined."],
                      ["Starts with board shadowing on Cedar", "Her portfolio company, with Sam Patel."],
                      ["Weekly feedback practice from February", "Paired with a manager one year ahead."],
                      ["Leads one hiring loop in Q3", "The analyst intake."],
                    ].map(([a, b], i) => (
                      <div key={a} className="ck-m-act ck-fade-in" style={{ animationDelay: `${i * 0.25}s` }}><Check className="ck-ico" style={{ color: "var(--ck-above)" }} aria-hidden="true" /><span><b style={{ fontWeight: 600 }}>{a}.</b> <span style={{ color: "var(--ck-ink-2)" }}>{b}</span></span></div>
                    ))}
                  </Panel>
                )}
              </div>
            </div>
          </AppShell>
        </div>
      </StepFrame>
    </div>
  );
}

export const GROW_STEPS = [GrowStep1, GrowStep2, GrowStep3, GrowStep4];
