// How it works · Grow: one image per step (600x375 design, 16:10). Sample data only.
import { Check, CalendarDays, GraduationCap, Users, Briefcase, Flag, AlertTriangle } from "lucide-react";
import { EVALUATOR, SUBJECT, DRIFT } from "@/content/sampleProduct";
import { Card, StepFrame, AgentBubble, YouBubble, VoiceOrb, stepHeading } from "../parts";
import { StatusPill, RatingScale, MarkNext } from "../primitives";

/** Step 1: every person gets their own path to the next role, in observable behaviors, with milestones and checkpoints. */
export function GrowStep1() {
  const stops = [
    { t: "Lead a workstream end to end", s: "Done · Sep", state: "done" as const },
    { t: "Own an origination channel", s: "In progress · checkpoint Feb", state: "now" as const },
    { t: "Run the Q2 board prep", s: "Next · Jun", state: "next" as const },
  ];
  return (
    <StepFrame heading={stepHeading("Grow", 1)}>
      <Card title={`Path to Managing Director · ${SUBJECT.name}`} sub="Agreed with the firm · built around your strengths" right={<StatusPill kind="ontrack">On track</StatusPill>} pad={14}>
        <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1.2fr) minmax(0,.8fr)", gap: 16 }}>
          <div style={{ position: "relative", display: "grid", gap: 12, paddingLeft: 4 }}>
            <div style={{ position: "absolute", left: 14, top: 10, bottom: 10, width: 2, background: "var(--ck-line-2)" }} aria-hidden="true" />
            {stops.map((s) => (
              <div key={s.t} style={{ position: "relative", display: "grid", gridTemplateColumns: "22px minmax(0,1fr)", gap: 10, alignItems: "center" }}>
                <span style={{ width: 22, height: 22, borderRadius: "50%", display: "grid", placeItems: "center", boxShadow: "0 0 0 3px #fff",
                  background: s.state === "done" ? "var(--ck-above-bg)" : s.state === "now" ? "var(--ck-blue)" : "#fff",
                  color: s.state === "done" ? "var(--ck-above)" : "#fff", border: s.state === "next" ? "1.5px solid var(--ck-line-2)" : "none" }}>
                  {s.state === "done" && <Check className="ck-ico" style={{ width: 12, height: 12 }} aria-hidden="true" />}
                  {s.state === "now" && <i style={{ width: 7, height: 7, borderRadius: "50%", background: "#fff", display: "block" }} />}
                </span>
                <div style={{ display: "grid", lineHeight: 1.3 }}><b style={{ fontSize: 12.5, color: "var(--ck-ink)" }}>{s.t}</b><span style={{ fontSize: 11.5, color: "var(--ck-muted)" }}>{s.s}</span></div>
              </div>
            ))}
            <div style={{ position: "relative", display: "grid", gridTemplateColumns: "22px minmax(0,1fr)", gap: 10, alignItems: "center" }}>
              <span style={{ width: 22, height: 22, borderRadius: "50%", background: "var(--ck-band)", display: "grid", placeItems: "center", boxShadow: "0 0 0 3px #fff" }}><MarkNext /></span>
              <b style={{ fontSize: 12.5, color: "var(--ck-navy)" }}>Managing Director</b>
            </div>
          </div>
          <div className="ck-stack-v" style={{ gap: 7, alignContent: "start" }}>
            <span className="ck-caps" style={{ fontSize: 10.5 }}>The next role asks for</span>
            {["Brings deals through their own relationships", "Coaches Principals to lead work alone"].map((b) => (
              <div key={b} className="ck-note" style={{ padding: "7px 9px", fontSize: 12 }}>{b}</div>
            ))}
            <span className="ck-small" style={{ fontSize: 11.5 }}>Or a move across the firm: Portfolio Operations</span>
          </div>
        </div>
      </Card>
    </StepFrame>
  );
}

/** Step 2: a development assistant that researches options, books the time and follows up. */
export function GrowStep2() {
  const matches = [
    { icon: Users, t: "Mentor", s: "Priya Nair · built an origination channel" },
    { icon: GraduationCap, t: "Course", s: "Sector mapping · 2 half days" },
    { icon: Briefcase, t: "Stretch project", s: "Co-lead the Q1 founder outreach" },
  ];
  return (
    <StepFrame heading={stepHeading("Grow", 2)}>
      <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1.05fr) minmax(0,.95fr)", gap: 12, alignItems: "center" }}>
        <Card icon={<VoiceOrb state="speaking" size={26} />} title="Development plan" sub="CraftArc Agent" pad={9}>
          <div className="ck-stack-v" style={{ gap: 8 }}>
            <AgentBubble style={{ fontSize: 12, padding: "9px 12px" }}>Priya Nair built an origination channel last year. She has 30 minutes on Tuesday. Book it?</AgentBubble>
            <YouBubble style={{ fontSize: 12.5 }}>Yes. Remind me Monday what to bring.</YouBubble>
            <div className="ck-notice ck-notice-ok" style={{ fontSize: 12, padding: "8px 10px" }}><CalendarDays className="ck-ico" style={{ color: "var(--ck-above)", width: 14, height: 14 }} aria-hidden="true" />Booked · Tue 8 Dec, 9:00 · reminder set</div>
          </div>
        </Card>
        <div className="ck-stack-v" style={{ gap: 8 }}>
          <span className="ck-caps" style={{ fontSize: 10.5 }}>Matched to “Own an origination channel”</span>
          {matches.map(({ icon: Icon, t, s }) => (
            <div key={t} className="ck-note" style={{ display: "flex", gap: 9, alignItems: "center", padding: "8px 10px" }}>
              <span className="ck-theme-ic" style={{ width: 26, height: 26 }}><Icon className="ck-ico" style={{ width: 14, height: 14 }} aria-hidden="true" /></span>
              <div style={{ display: "grid", lineHeight: 1.3 }}><b style={{ fontSize: 12.5, color: "var(--ck-ink)" }}>{t}</b><span style={{ fontSize: 11.5, color: "var(--ck-muted)" }}>{s}</span></div>
            </div>
          ))}
        </div>
      </div>
    </StepFrame>
  );
}

/** Step 3: spot who is drifting off track early, by comparing the self-assessment with how colleagues see them. */
export function GrowStep3() {
  const W = 300, x0 = 116, x1 = 290, rowH = 44, top = 30;
  const X = (v: number) => x0 + (v / 2) * (x1 - x0);
  return (
    <StepFrame heading={stepHeading("Grow", 3)}>
      <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1.3fr) minmax(0,.7fr)", gap: 12, alignItems: "center" }}>
        <Card title={`Drift check · ${SUBJECT.name}`} sub="Self-assessment vs how colleagues see them" pad={10}>
          <svg viewBox={`0 0 ${W} ${top + rowH * DRIFT.length}`} width="100%" role="img" aria-label="Self-assessment versus colleague view for three competencies, with a widening gap on Investment Judgment">
            {["Developing", "Proficient", "Distinctive"].map((l, i) => (
              <g key={l}><line x1={X(i)} x2={X(i)} y1={top - 8} y2={top + rowH * DRIFT.length - 8} stroke="#e2e8f0" /><text x={X(i)} y={13} fontSize="10.5" textAnchor={i === 0 ? "start" : i === 2 ? "end" : "middle"} fill="#62748e" fontFamily="Inter, sans-serif">{l}</text></g>
            ))}
            {DRIFT.map((d, i) => {
              const y = top + rowH * i + 10;
              return (
                <g key={d.label}>
                  <text x={0} y={y + 4} fontSize="12.5" fill="#314158" fontFamily="Inter, sans-serif">{d.label}</text>
                  <line x1={X(d.colleagues)} x2={X(d.self)} y1={y} y2={y} stroke={d.widening ? "#e17100" : "#cad5e2"} strokeWidth={d.widening ? 2.5 : 2} />
                  <circle cx={X(d.colleagues)} cy={y} r="6" fill="#245de5" stroke="#fff" strokeWidth="2" />
                  <circle cx={X(d.self)} cy={y} r="6" fill="#fff" stroke="#245de5" strokeWidth="2" />
                </g>
              );
            })}
          </svg>
          <div className="ck-legend" style={{ fontSize: 11.5, marginTop: 2 }}>
            <span><svg width="10" height="10" viewBox="0 0 12 12" aria-hidden="true"><circle cx="6" cy="6" r="5" fill="#245de5" /></svg>Colleagues</span>
            <span><svg width="10" height="10" viewBox="0 0 12 12" aria-hidden="true"><circle cx="6" cy="6" r="4.5" fill="#fff" stroke="#245de5" strokeWidth="1.8" /></svg>Self</span>
            <span><i className="ck-sq" style={{ background: "var(--ck-below)", height: 3, width: 14, borderRadius: 2 }} />Gap widening</span>
          </div>
        </Card>
        <div className="ck-stack-v" style={{ gap: 10 }}>
          <div className="ck-notice" style={{ fontSize: 12.5 }}><AlertTriangle className="ck-ico" style={{ color: "var(--ck-below-ink)", width: 15, height: 15 }} aria-hidden="true" /><span><b style={{ color: "var(--ck-ink)" }}>Investment Judgment:</b> the gap grew since the last checkpoint.</span></div>
          <AgentBubble style={{ fontSize: 12.5 }}>Shared with {EVALUATOR.name}, the evaluator. A checkpoint now could settle it while it is easy to correct.</AgentBubble>
          <div className="ck-row" style={{ gap: 6, fontSize: 12, color: "var(--ck-ink-2)" }}><Flag className="ck-ico" style={{ width: 14, height: 14, color: "var(--ck-navy)" }} aria-hidden="true" />{EVALUATOR.name} decides on a checkpoint</div>
        </div>
      </div>
    </StepFrame>
  );
}

/** Step 4: development paths grounded in evidence for a group, then made personal. */
export function GrowStep4() {
  const acts = [
    { t: "Shadow an MD through a board cycle", v: 82 },
    { t: "Weekly feedback practice with a peer", v: 74 },
    { t: "Lead one hiring loop", v: 61 },
    { t: "Classroom course on management basics", v: 38 },
  ];
  return (
    <StepFrame heading={stepHeading("Grow", 4)}>
      <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1.2fr) minmax(0,.8fr)", gap: 12, alignItems: "center" }}>
        <Card title="Path · first-time managers" sub="Activities ranked by what worked in your firm" pad={11}>
          <div className="ck-stack-v" style={{ gap: 9 }}>
            {acts.map((a) => (
              <div key={a.t} style={{ display: "grid", gap: 4 }}>
                <div className="ck-row" style={{ justifyContent: "space-between", fontSize: 12, gap: 8 }}><span style={{ color: "var(--ck-ink-2)" }}>{a.t}</span><b className="ck-tnum" style={{ color: "var(--ck-ink)" }}>{a.v}%</b></div>
                <div className="ck-meter"><i style={{ width: `${a.v}%`, background: a.v >= 60 ? "var(--ck-blue)" : "#90a1b9" }} /></div>
              </div>
            ))}
            <span className="ck-small" style={{ fontSize: 11 }}>Share of managers rated a level higher at the next cycle · 3 cycles</span>
          </div>
        </Card>
        <div className="ck-stack-v" style={{ gap: 8 }}>
          <Card title="Personalized for Mia Chen" sub="Where she is, and where she wants to go" pad={10}>
            <div className="ck-stack-v" style={{ gap: 7, fontSize: 12, color: "var(--ck-ink-2)" }}>
              <div className="ck-row" style={{ gap: 6 }}><Check className="ck-ico" style={{ width: 13, height: 13, color: "var(--ck-above)" }} aria-hidden="true" />Skips the basics course</div>
              <div className="ck-row" style={{ gap: 6 }}><Check className="ck-ico" style={{ width: 13, height: 13, color: "var(--ck-above)" }} aria-hidden="true" />Starts with board shadowing</div>
              <div style={{ width: "100%", marginTop: 2 }}><RatingScale rating={0} target={1} next={2} /></div>
            </div>
          </Card>
        </div>
      </div>
    </StepFrame>
  );
}

export const GROW_STEPS = [GrowStep1, GrowStep2, GrowStep3, GrowStep4];
