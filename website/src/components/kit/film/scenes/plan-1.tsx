"use client";
// How it works · Plan step 1 as a product film: know where your leadership bench stands. Morgan Hale is in Leadership
// insights with the CraftArc Agent, which has read every review (45 people across five cycles) and opens, aloud, with
// its read: Partners carry the shortfall, and the gap sits in the emerging competencies. Morgan asks the leadership
// team's three questions by voice. For each, the agent opens the answer beside the conversation: the question, the
// agent's read with a next action, the evidence, and "Ask a follow-up". By level (Gap to target): Partners stand out.
// By competency and level: one hot spot, AI & Data Fluency for Partners. Over time (Trajectory): since targets were
// raised in FY24, the share below target has more than halved. The conversation plays on the whole app, and the camera
// moves in on the tab and on each answer (ARC Visual System, section 10). The screen (title, tabs and crumbs) is the
// step image's, as in the other Plan films. Figures are the Plan sample (a made-up 45-person firm, sampleProduct.ts).
// The words on screen are the words spoken.
import type { CSSProperties, ReactNode } from "react";
import { Sparkles, ArrowRight } from "lucide-react";
import { BENCH_BY_LEVEL, BENCH_TOTAL, BELOW_BY_COMPETENCY, EVALUATOR } from "@/content/sampleProduct";
import { SourceChip } from "../../parts";
import { StatusLegend } from "../../primitives";
import { FilmStage, FilmFrame, FilmBody, AgentColumn, AgentTurn, YouTurn, Spoken, appear, shown, cues, orbAt } from "../FilmApp";
import { buildTimeline, type FilmScript } from "../film";
import script from "../scripts/plan-1.json";
import voice from "../scripts/plan-1.voice.json";

export const tl = buildTimeline(script as unknown as FilmScript, voice);
const { at, line, vStart, vEnd } = cues(tl);
/** The answer cards are the step image's, enlarged to fill the work area beside the agent (1.4, as in the other Plan films). */
const CARD_ZOOM = 1.4;
const TABS = ["Overview", "Gap to target", "Trajectory", "Focus", "Levers"];

// Emerging competencies first, then the traditional ones with any gap. The two at 0% everywhere go in a note.
const HEAT_ROWS = ["AI & Data Fluency", "Transformation Leadership", "Investment Judgment", "Origination & Relationships", "Portfolio Value Creation"]
  .map((l) => BELOW_BY_COMPETENCY.rows.find((r) => r.label === l)!);
const heatClass = (v: number) => (v === 0 ? "ck-c0" : v < 10 ? "ck-c1" : v < 20 ? "ck-c2" : v < 40 ? "ck-c3" : v < 60 ? "ck-c4" : "ck-c5");
const TREND = { years: ["FY24", "FY25", "FY26"], lines: [
  { label: "Partner", v: [78, 67, 56], color: "#1c2a4c", w: 2 },
  { label: "All", v: [44, 31, 20], color: "#245de5", w: 2.5 },
  { label: "Principal", v: [27, 22, 18], color: "#90a1b9", w: 1.5 },
  { label: "MD", v: [21, 7, 0], color: "#cad5e2", w: 1.5 },
] };
const LABEL_DY: Record<string, number> = { All: -5, Principal: 2.5, MD: 2.5, Partner: 0 };
/** The trend chart's type, in its viewBox units: about the size of the card's own text once drawn (Jason, 8 Dec 2026:
 *  the chart's labels read larger than the card around them). */
const CHART_FONT = 6.4;

/** The answer card: the question, the agent's read with its next action, the evidence, and a follow-up. */
function Insight({ title, q, yr, read, action, foot, style, children }: {
  title: string; q: string; yr: string; read: string; action: string; foot: ReactNode; style?: CSSProperties; children: ReactNode;
}) {
  return (
    <div className="ck-m-ic" data-cam="card" style={{ height: "auto", gridTemplateRows: "auto", gap: 9, padding: "12px 14px 10px", ...style }}>
      <div className="ck-m-ic-h"><div><b>{title}</b><span className="q">{q}</span></div><span className="ck-yr">{yr}</span></div>
      <div className="ck-m-read"><Sparkles className="ck-ico" aria-hidden="true" /><div>{read}<br /><span className="act"><ArrowRight className="ck-ico" aria-hidden="true" />{action}</span></div></div>
      <div style={{ display: "grid", alignContent: "start", gap: 7, paddingTop: 2 }}>{children}</div>
      <div className="ck-m-ic-f">{foot}<span className="follow">Ask a follow-up<ArrowRight className="ck-ico" aria-hidden="true" /></span></div>
    </div>
  );
}

function Levels({ t, from }: { t: number; from: number }) {
  const lit = t >= at("lvl", 700);
  return (
    <>
      {[...BENCH_BY_LEVEL, BENCH_TOTAL].map((r, i) => (
        <div
          key={r.label}
          className="ck-m-lev"
          style={{
            ...appear(t, from + i * 140),
            ...(i === 3 ? { borderTop: "1px solid var(--ck-line)", paddingTop: 6 } : {}),
            ...(i === 0 ? { borderRadius: 5, margin: "0 -5px", padding: "3px 5px", transition: "box-shadow .4s ease", boxShadow: lit ? "0 0 0 1.5px var(--ck-navy)" : "0 0 0 1.5px transparent" } : {}),
          }}
        >
          <div style={{ whiteSpace: "nowrap" }}><b style={{ display: "inline" }}>{r.label === "Managing Director" ? "MD" : r.label}</b> <span className="ck-small" style={{ display: "inline" }}>{r.sub.replace(" people", "")}</span></div>
          <div className="ck-bar" style={{ height: 14 }}>
            {r.below > 0 && <span className="ck-b" style={{ flex: r.below }}>{r.below}</span>}
            {r.at > 0 && <span className="ck-a" style={{ flex: r.at }}>{r.at}</span>}
            {r.above > 0 && <span className="ck-u" style={{ flex: r.above }}>{r.above}</span>}
          </div>
          <span className="ck-pct">{Math.round((r.below / (r.below + r.at + r.above)) * 100)}%</span>
        </div>
      ))}
    </>
  );
}

function Heat({ t, from }: { t: number; from: number }) {
  const hot = t >= at("comp", 700);
  return (
    <>
      <table className="ck-heat" style={{ fontSize: 9 }}>
        <thead><tr><th>Competency</th>{BELOW_BY_COMPETENCY.cols.map((c) => <th key={c}>{c}</th>)}</tr></thead>
        <tbody>
          {HEAT_ROWS.map((r, j) => (
            <tr key={r.label} style={appear(t, from + j * 120)}>
              <td>{r.label}</td>
              {r.values.map((v, i) => (
                <td key={i} className={heatClass(v)} style={{ transition: "box-shadow .4s ease", boxShadow: r.label === "AI & Data Fluency" && i === 2 && hot ? "0 0 0 1.5px var(--ck-navy)" : "0 0 0 1.5px transparent" }}>{v}%</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <span style={{ fontSize: 8.5, color: "var(--ck-muted)", ...appear(t, from + 700) }}>Deal Execution and People Leadership: 0% below at every level.</span>
    </>
  );
}

function Trend({ t, from }: { t: number; from: number }) {
  const W = 300, H = 96, x0 = 26, x1 = 232, y0 = 6, y1 = 76;
  const X = (i: number) => x0 + (i / 2) * (x1 - x0);
  const Y = (v: number) => y1 - (v / 100) * (y1 - y0);
  const p = Math.min(1, Math.max(0, (t - from) / 1400));
  const drawn = 1 - Math.pow(1 - p, 3);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width={440} role="img" aria-label="Share below target by level, FY24 to FY26">
      {[0, 40, 80].map((v) => <g key={v}><line x1={x0} x2={x1} y1={Y(v)} y2={Y(v)} stroke="#e2e8f0" /><text x={x0 - 5} y={Y(v) + 2.2} fontSize={CHART_FONT} textAnchor="end" fill="#62748e" fontFamily="Inter, sans-serif">{v}%</text></g>)}
      {TREND.lines.map((l) => (
        <g key={l.label}>
          <polyline points={l.v.map((v, i) => `${X(i)},${Y(v)}`).join(" ")} fill="none" stroke={l.color} strokeWidth={l.w} strokeLinejoin="round" style={{ strokeDasharray: 400, strokeDashoffset: 400 * (1 - drawn) }} />
          <text x={X(2) + 6} y={Y(l.v[2]) + 2.2 + LABEL_DY[l.label]} fontSize={CHART_FONT} fill={l.label === "MD" ? "#90a1b9" : l.color} fontWeight={l.label === "All" ? 700 : 500} fontFamily="Inter, sans-serif" style={{ opacity: Math.max(0, (p - 0.7) / 0.3) }}>{l.label} {l.v[2]}%</text>
        </g>
      ))}
      {TREND.years.map((y, i) => <text key={y} x={X(i)} y={H - 6} fontSize={CHART_FONT} textAnchor="middle" fill="#62748e" fontFamily="Inter, sans-serif">{y}</text>)}
    </svg>
  );
}

export default function Scene({ t }: { t: number }) {
  const split = t >= at("open");
  const tab = t >= at("a3", 200) ? "Trajectory" : t >= at("open", 400) ? "Gap to target" : "";
  const card1 = at("a1", 500);
  const card2 = at("a2", 500);
  const card3 = at("a3", 500);
  const thinking: [number, number][] = [[vEnd("q1"), vStart("a1")], [vEnd("q2"), vStart("a2")], [vEnd("q3"), vStart("a3")]];
  return (
    <FilmStage tl={tl} t={t}>
      <FilmFrame
        t={t}
        crumbs={["Leadership insights"]}
        user={{ name: EVALUATOR.name, role: EVALUATOR.role, initial: EVALUATOR.initial }}
        title="Leadership insights"
        tabs={TABS.map((l) => ({ label: l, plain: true, on: l === tab, cam: "tabs" }))}
      >
        <FilmBody>
          <AgentColumn t={t} width={split ? 400 : 600} side={split} placeholder="Ask anything…" live orb={orbAt(tl, t, thinking)}>
            <AgentTurn style={appear(t, 0)}>{line("brief")} <SourceChip>45 reviews</SourceChip></AgentTurn>
            {shown(t, at("q1", 200)) && <YouTurn initial={EVALUATOR.initial} style={appear(t, at("q1", 200))}><Spoken tl={tl} t={t} id="q1" /></YouTurn>}
            {shown(t, at("a1")) && <AgentTurn style={appear(t, at("a1"))}>{line("a1")}</AgentTurn>}
            {shown(t, at("q2", 200)) && <YouTurn initial={EVALUATOR.initial} style={appear(t, at("q2", 200))}><Spoken tl={tl} t={t} id="q2" /></YouTurn>}
            {shown(t, at("a2")) && <AgentTurn style={appear(t, at("a2"))}>{line("a2")}</AgentTurn>}
            {shown(t, at("q3", 200)) && <YouTurn initial={EVALUATOR.initial} style={appear(t, at("q3", 200))}><Spoken tl={tl} t={t} id="q3" /></YouTurn>}
            {shown(t, at("a3")) && <AgentTurn style={appear(t, at("a3"))}>{line("a3")}</AgentTurn>}
          </AgentColumn>
          {split && (
            <div className="film-work" style={appear(t, at("open", 200))}>
              <div style={{ zoom: CARD_ZOOM }}>
                {t < card1 && (
                  <div className="ck-m-loader" data-cam="loader" style={{ height: 240 }}><span className="ck-spin" /><span className="sub">Reading the FY26 reviews…</span></div>
                )}
                {shown(t, card1, card2) && (
                  <Insight style={appear(t, card1)} title="Workforce vs target, by level" q="Which level has the most people below target?" yr="FY26"
                    read="Partners carry the shortfall: 5 of 9 below target, against 4 of 22 Principals and none of the 14 MDs." action="Review Partner development plans first"
                    foot={<><StatusLegend /><span style={{ marginLeft: 4 }}>45 people · FY26</span></>}>
                    <Levels t={t} from={card1 + 200} />
                  </Insight>
                )}
                {shown(t, card2, card3) && (
                  <Insight style={appear(t, card2)} title="Share below target, competency by level" q="Which competency falls short at which level?" yr="FY26"
                    read="Hot spot: AI & Data Fluency for Partners, 89% below target." action="Target AI & Data Fluency at Partner level" foot="315 ratings · FY26">
                    <Heat t={t} from={card2 + 200} />
                  </Insight>
                )}
                {shown(t, card3) && (
                  <Insight style={appear(t, card3)} title="Share below target over time" q="Is the below-target group shrinking at each level?" yr="FY24 to FY26"
                    read="Since targets were raised in FY24, the share below target fell from 44% to 20%. Partners still sit highest, at 56%." action="Watch Partners: the highest share still below"
                    foot="45 people · three cycles">
                    <Trend t={t} from={card3 + 300} />
                  </Insight>
                )}
              </div>
            </div>
          )}
        </FilmBody>
      </FilmFrame>
    </FilmStage>
  );
}
