// How it works · Plan: one image per step (600x375 design, 16:10). Sample data only (the Plan PDF's made-up 45-person firm).
import { Sparkles, ArrowRight, Info, Check, Send } from "lucide-react";
import { BENCH_BY_LEVEL } from "@/content/sampleProduct";
import { Card, StepFrame, SourceChip, stepHeading } from "../parts";
import { StatusPill, StatusLegend } from "../primitives";

function Read({ children, action }: { children: React.ReactNode; action?: string }) {
  return (
    <div className="ck-read">
      <Sparkles className="ck-ico" aria-hidden="true" />
      <div>{children}{action && <><br /><span className="ck-read-act"><ArrowRight className="ck-ico" aria-hidden="true" />{action}</span></>}</div>
    </div>
  );
}

/** Step 1: know where the bench stands. The agent answers the leadership team's question with its read and the evidence. */
export function PlanStep1() {
  return (
    <StepFrame heading={stepHeading("Plan", 1)}>
      <div className="ck-icard" style={{ boxShadow: "0 12px 28px -12px rgba(15,23,42,.18)", gap: 9, padding: "12px 14px 11px" }}>
        <div className="ck-icard-h">
          <div><b>How many leaders are below target, at each level?</b></div>
          <div className="ck-row" style={{ marginLeft: "auto", gap: 6 }}><span className="ck-yr">FY26</span><span className="ck-sqbtn"><Info className="ck-ico" aria-hidden="true" /></span><span className="ck-sqbtn ck-sqbtn-ask"><Sparkles className="ck-ico" aria-hidden="true" /></span></div>
        </div>
        <Read action="Review Partner development plans first">Partners carry the shortfall: 5 of 9 below target, against 18% of Principals and none of the MDs.</Read>
        <div className="ck-stack" style={{ gap: 6 }}>
          {BENCH_BY_LEVEL.map((r) => {
            const total = r.below + r.at + r.above;
            return (
              <div key={r.label} className="ck-stack-row" style={{ gridTemplateColumns: "120px minmax(0,1fr) 40px" }}>
                <div><b>{r.label}</b><span className="ck-small">{r.sub}</span></div>
                <div className="ck-bar" style={{ height: 18 }}>
                  {r.below > 0 && <span className="ck-b" style={{ flex: r.below }}>{r.below}</span>}
                  {r.at > 0 && <span className="ck-a" style={{ flex: r.at }}>{r.at}</span>}
                  {r.above > 0 && <span className="ck-u" style={{ flex: r.above }}>{r.above}</span>}
                </div>
                <span className="ck-pct">{Math.round((r.below / total) * 100)}%</span>
              </div>
            );
          })}
        </div>
        <div className="ck-icard-f"><StatusLegend /><span className="ck-follow">Ask a follow-up<ArrowRight className="ck-ico" aria-hidden="true" /></span></div>
      </div>
    </StepFrame>
  );
}

/** Step 2: decide where to focus. For each shortfall, the options, and an independent point of view. */
export function PlanStep2() {
  const options = [
    { t: "Accept it", s: "Hold the standard and revisit next cycle" },
    { t: "Accelerate development", s: "Targeted paths for the 8 Partners below", on: true },
    { t: "Widen the pool of candidates", s: "Look across practices and offices" },
    { t: "Rethink the role", s: "Share AI work across the deal team" },
  ];
  return (
    <StepFrame heading={stepHeading("Plan", 2)}>
      <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1.15fr) minmax(0,.85fr)", gap: 12, alignItems: "center" }}>
        <Card title="AI & Data Fluency · Partners" sub="Shortfall · 8 of 9 below target" right={<span className="ck-pill ck-pill-risk">89% below</span>} pad={10}>
          <div className="ck-stack-v" style={{ gap: 6 }}>
            {options.map((o) => (
              <div key={o.t} style={{ display: "grid", gridTemplateColumns: "18px minmax(0,1fr)", gap: 9, alignItems: "center", padding: "7px 9px", borderRadius: 8, border: `1px solid ${o.on ? "var(--ck-blue)" : "var(--ck-line)"}`, background: o.on ? "var(--ck-blue-50)" : "#fff" }}>
                <span style={{ width: 16, height: 16, borderRadius: "50%", border: `1.5px solid ${o.on ? "var(--ck-blue)" : "var(--ck-line-2)"}`, display: "grid", placeItems: "center" }}>{o.on && <i style={{ width: 8, height: 8, borderRadius: "50%", background: "var(--ck-blue)", display: "block" }} />}</span>
                <div style={{ display: "grid", lineHeight: 1.3 }}><b style={{ fontSize: 12.5, color: "var(--ck-ink)" }}>{o.t}</b><span style={{ fontSize: 11.5, color: "var(--ck-muted)" }}>{o.s}</span></div>
              </div>
            ))}
          </div>
        </Card>
        <div className="ck-stack-v" style={{ gap: 10 }}>
          <Read><b style={{ color: "var(--ck-ink)", display: "block", marginBottom: 3 }}>Independent view</b>Development alone moved this gap slowly at Principal level. Pair it with widening the pool.</Read>
          <span className="ck-small" style={{ fontSize: 11.5 }}>Your leadership team chooses. The CraftArc Agent sets out the options and the evidence.</span>
        </div>
      </div>
    </StepFrame>
  );
}

/** Step 3: see which levers are working. Some run in this system, others elsewhere, such as hiring in recruiting. */
export function PlanStep3() {
  const levers = [
    { t: "Developing", v: 6, where: "Here" },
    { t: "Hiring", v: 4, where: "Recruiting system" },
    { t: "Promoting", v: 3, where: "Here" },
    { t: "Retaining", v: 2, where: "Here" },
    { t: "Exiting", v: 2, where: "HR system" },
    { t: "Borrowing", v: 1, where: "Staffing" },
  ];
  const max = 6;
  return (
    <StepFrame heading={stepHeading("Plan", 3)}>
      <Card title="Which levers are closing the gap" sub="Points of the gap closed since FY25 · all levels" right={<SourceChip>6 levers tracked</SourceChip>} pad={12}>
        <div className="ck-stack-v" style={{ gap: 6 }}>
          {levers.map((l) => (
            <div key={l.t} style={{ display: "grid", gridTemplateColumns: "92px minmax(0,1fr) 26px 124px", gap: 10, alignItems: "center", fontSize: 12.5 }}>
              <b style={{ color: "var(--ck-ink)", fontWeight: 600 }}>{l.t}</b>
              <div className="ck-meter" style={{ height: 10, borderRadius: 4 }}><i style={{ width: `${(l.v / max) * 100}%`, borderRadius: 4, background: l.where === "Here" ? "var(--ck-blue)" : "#90a1b9" }} /></div>
              <span className="ck-tnum" style={{ textAlign: "right", fontWeight: 600, color: "var(--ck-ink)" }}>{l.v}</span>
              <span className="ck-chip" style={{ padding: "3px 8px", fontSize: 11, justifySelf: "start" }}>{l.where === "Here" ? "Runs in CraftArc" : l.where}</span>
            </div>
          ))}
          <span className="ck-small" style={{ fontSize: 11.5, borderTop: "1px solid var(--ck-line)", paddingTop: 7 }}>The CraftArc Agent tracks each lever&rsquo;s effect, wherever it runs.</span>
        </div>
      </Card>
    </StepFrame>
  );
}

/** Step 4: track whether the gap is closing, by level and competency, and keep the board updated. */
export function PlanStep4() {
  // Share below target for the agreed focus area, FY24 to FY26 plus Q1 FY27 (sample).
  const pts = [100, 94, 89, 72];
  const labels = ["FY24", "FY25", "FY26", "Q1 FY27"];
  const W = 300, H = 150, x0 = 34, y0 = 14, w = W - x0 - 30, h = H - y0 - 26;
  const X = (i: number) => x0 + (i / (pts.length - 1)) * w;
  const Y = (v: number) => y0 + (1 - v / 100) * h;
  const goal = 50;
  return (
    <StepFrame heading={stepHeading("Plan", 4)}>
      <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1.1fr) minmax(0,.9fr)", gap: 12, alignItems: "center" }}>
        <Card title="AI & Data Fluency · Partners" sub="Share below target · agreed focus area" pad={10}>
          <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label="Share below target falling from 100% to 72%, against a goal of 50%">
            {[0, 50, 100].map((v) => (
              <g key={v}><line x1={x0} x2={x0 + w} y1={Y(v)} y2={Y(v)} stroke="#e2e8f0" /><text x={x0 - 6} y={Y(v) + 4} fontSize="10" textAnchor="end" fill="#62748e" fontFamily="Inter, sans-serif">{v}%</text></g>
            ))}
            <line x1={x0} x2={x0 + w} y1={Y(goal)} y2={Y(goal)} stroke="#1c2a4c" strokeWidth="1.5" strokeDasharray="4 4" />
            <text x={x0 + 4} y={Y(goal) - 5} fontSize="10" textAnchor="start" fill="#1c2a4c" fontFamily="Inter, sans-serif" fontWeight="600">Goal 50%</text>
            <polyline points={pts.map((v, i) => `${X(i)},${Y(v)}`).join(" ")} fill="none" stroke="#245de5" strokeWidth="2" strokeLinejoin="round" />
            {pts.map((v, i) => <circle key={i} cx={X(i)} cy={Y(v)} r={i === pts.length - 1 ? 4.5 : 3} fill={i === pts.length - 1 ? "#245de5" : "#fff"} stroke="#245de5" strokeWidth="2" />)}
            <text x={X(3)} y={Y(72) - 9} fontSize="11" textAnchor="middle" fill="#1d293d" fontWeight="600" fontFamily="Inter, sans-serif">72%</text>
            {labels.map((l, i) => <text key={l} x={X(i)} y={H - 6} fontSize="10" textAnchor="middle" fill="#62748e" fontFamily="Inter, sans-serif">{l}</text>)}
          </svg>
        </Card>
        <div className="ck-stack-v" style={{ gap: 8 }}>
          <span className="ck-caps" style={{ fontSize: 10.5 }}>Focus areas</span>
          {[
            ["AI & Data Fluency · Partners", "Closing", "covered"],
            ["Transformation Leadership · all", "Closing", "covered"],
            ["People Leadership · first-time managers", "Flat", "probe"],
          ].map(([t, s, k]) => (
            <div key={t} className="ck-note" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, padding: "7px 10px" }}>
              <span style={{ fontSize: 12 }}>{t}</span><StatusPill kind={k as "covered" | "probe"}>{s}</StatusPill>
            </div>
          ))}
          <div className="ck-row" style={{ gap: 7, fontSize: 12, color: "var(--ck-ink-2)", marginTop: 2 }}>
            <span className="ck-ok" style={{ width: 20, height: 20, borderRadius: "50%", background: "var(--ck-blue-50)", color: "var(--ck-blue)", display: "grid", placeItems: "center" }}><Send className="ck-ico" style={{ width: 11, height: 11 }} aria-hidden="true" /></span>
            Board update sent · 1 Dec
            <Check className="ck-ico" style={{ width: 13, height: 13, color: "var(--ck-above)" }} aria-hidden="true" />
          </div>
        </div>
      </div>
    </StepFrame>
  );
}

export const PLAN_STEPS = [PlanStep1, PlanStep2, PlanStep3, PlanStep4];
