"use client";
// How it works · Plan step 3 as a product film: see which levers are working. On the Leadership insights screen
// (Levers tab), the CraftArc Agent says, aloud, where it read each lever: development plans and promotions in
// CraftArc, hires from the recruiting system and exits from the HR system. Then what each of the six levers closed
// since FY24 fills in, each marked with where it runs. The evaluator asks which ones are yielding, and the agent's
// read opens the card: development and hiring closed the most, borrowing 1 point. Asked whether development spend
// goes to the right levers, the agent shows that people who combine several kinds of development gain the most, and
// says to treat it as correlation and test it before moving budget. People decide where to invest.
// The camera moves in on the levers as they fill, the agent's read with the levers, and the combined-development
// chart as it grows (ARC Visual System, section 10). Sample figures (a made-up 45-person firm, as in the step image).
// The words on screen are the words spoken.
import type { CSSProperties, ReactNode } from "react";
import { Sparkles, ArrowRight, Check } from "lucide-react";
import { EVALUATOR } from "@/content/sampleProduct";
import { FilmStage, FilmFrame, FilmBody, AgentColumn, AgentTurn, YouTurn, Spoken, appear, shown, cues, orbAt } from "../FilmApp";
import { buildTimeline, type FilmScript } from "../film";
import script from "../scripts/plan-3.json";
import voice from "../scripts/plan-3.voice.json";

export const tl = buildTimeline(script as unknown as FilmScript, voice);
const { beat, at, line, vStart, vEnd } = cues(tl);

/** When the voice reaches `phrase` in beat `id`'s line, by its share of the line's letters (as Spoken times words). */
function sayAt(id: string, phrase: string) {
  const s = line(id);
  const i = s.indexOf(phrase);
  if (i < 0) throw new Error(`"${phrase}" is not in the line ${id}`);
  const letters = (x: string) => x.replace(/\s/g, "").length;
  return vStart(id) + (beat(id).voiceMs ?? 0) * (letters(s.slice(0, i)) / letters(s));
}
/** 0 to 1 over `ms` from `from`, eased out. */
const grow = (t: number, from: number, ms = 800) => {
  const p = Math.min(1, Math.max(0, (t - from) / ms));
  return 1 - Math.pow(1 - p, 3);
};

const TABS = ["Overview", "Gap to target", "Trajectory", "Focus", "Levers"];
const LEVERS = [
  { t: "Developing", v: 9, where: "CraftArc", cam: "lv-dev" },
  { t: "Hiring", v: 5, where: "Recruiting system", cam: "lv-hire" },
  { t: "Promoting", v: 4, where: "CraftArc" },
  { t: "Retaining", v: 3, where: "HR system" },
  { t: "Exiting", v: 2, where: "HR system" },
  { t: "Borrowing", v: 1, where: "Staffing plan" },
];
const COMBINED = [{ l: "0 to 1", v: 0.03 }, { l: "2", v: 0.09 }, { l: "3", v: 0.14 }, { l: "4", v: 0.19 }];
/** The chart's value scale: bars stand on a baseline at 0, with light gridlines every 0.05 up to 0.20 (Jason, 8 Dec
 *  2026: without them the bars looked as if they floated). */
const SCALE = [0, 0.05, 0.1, 0.15, 0.2];
const SCALE_MAX = 0.2;
const PLOT_H = 132;

/** The insight card of Leadership insights, as in the step image: the question, the agent's read with its next action,
 *  the evidence, and a follow-up. The read opens at `readAt`, as in the app: it slides open above the evidence. */
function Insight({ t, title, q, yr, read, action, readAt, foot, style, children }: {
  t: number; title: string; q: string; yr: string; read: ReactNode; action: string; readAt: number; foot: ReactNode; style?: CSSProperties; children: ReactNode;
}) {
  const open = grow(t, readAt, 600);
  return (
    <div className="ck-m-ic" style={style}>
      <div className="ck-m-ic-h"><div><b>{title}</b><span className="q">{q}</span></div><span className="ck-yr">{yr}</span></div>
      <div style={{ maxHeight: 80 * open, overflow: "hidden", visibility: open > 0 ? "visible" : "hidden", opacity: Math.min(1, Math.max(0, (t - readAt - 150) / 350)) }}>
        <div className="ck-m-read" data-cam="read">
          <Sparkles className="ck-ico" aria-hidden="true" />
          <div>{read}<br /><span className="act"><ArrowRight className="ck-ico" aria-hidden="true" />{action}</span></div>
        </div>
      </div>
      <div className="f-plan-3-ev">{children}</div>
      <div className="ck-m-ic-f">{foot}<span className="follow">Ask a follow-up<ArrowRight className="ck-ico" aria-hidden="true" /></span></div>
    </div>
  );
}
/** A progress line with a check, appearing at `at`. */
function Done({ t, at: from, children }: { t: number; at: number; children: ReactNode }) {
  return <div className="ck-m-done" style={appear(t, from)}><Check className="ck-ico" aria-hidden="true" />{children}</div>;
}

export default function Scene({ t }: { t: number }) {
  const combined = t >= at("combined");
  const thinking: [number, number][] = [[vEnd("you1"), vStart("yield")], [vEnd("you2"), vStart("partly")]];
  const turns = (
    <>
      <AgentTurn style={appear(t, 0)}>{line("read")}</AgentTurn>
      <Done t={t} at={sayAt("read", "development plans")}>Read development plans and promotions</Done>
      <Done t={t} at={sayAt("read", "hires")}>Read hires from your recruiting system</Done>
      <Done t={t} at={sayAt("read", "exits")}>Read exits from your HR system</Done>
      {shown(t, at("you1", 200)) && <YouTurn initial={EVALUATOR.initial} style={appear(t, at("you1", 200))}><Spoken tl={tl} t={t} id="you1" /></YouTurn>}
      {shown(t, at("yield")) && <AgentTurn style={appear(t, at("yield"))}>{line("yield")}</AgentTurn>}
      {shown(t, at("you2", 200)) && <YouTurn initial={EVALUATOR.initial} style={appear(t, at("you2", 200))}><Spoken tl={tl} t={t} id="you2" /></YouTurn>}
      {shown(t, at("partly")) && <AgentTurn style={appear(t, at("partly"))}>{line("partly")}</AgentTurn>}
    </>
  );
  return (
    <FilmStage tl={tl} t={t}>
      <FilmFrame
        t={t}
        crumbs={["Leadership insights"]}
        user={{ name: EVALUATOR.name, role: EVALUATOR.role, initial: EVALUATOR.initial }}
        title="Leadership insights"
        tabs={TABS.map((l) => ({ label: l, on: l === "Levers", plain: true }))}
      >
        <FilmBody>
          <AgentColumn t={t} width={400} side placeholder="Ask anything…" live orb={orbAt(tl, t, thinking)}>
            {turns}
          </AgentColumn>
          <div className="film-work"><div className="f-plan-3-zoom">
            {!combined ? (
              <Insight
                title="Which levers are closing the gap" q="Points of the gap closed since FY24 · all levels" yr="FY24 to FY26"
                read="Development closed 9 of the 24 points, and hiring 5. Borrowing closed 1." action="Weigh borrowing against development for Partners"
                t={t} readAt={sayAt("yield", "Development")} foot="6 levers · wherever they run" style={appear(t, 200)}
              >
                <div data-cam="levers" className="f-plan-3-levers">
                  {LEVERS.map((l, i) => {
                    const from = at("levers", 300 + i * 420);
                    const g = grow(t, from);
                    return (
                      <div key={l.t} data-cam={l.cam} className="f-plan-3-lever" style={{ opacity: 0.25 + 0.75 * Math.min(1, Math.max(0, (t - from) / 300)) }}>
                        <b>{l.t}</b>
                        <div className="ck-meter"><i style={{ width: `${(l.v / 9) * 100 * g}%`, background: l.where === "CraftArc" ? "var(--ck-blue)" : "#90a1b9" }} /></div>
                        <span className="ck-tnum" style={{ visibility: t >= from ? "visible" : "hidden" }}>{l.v}</span>
                        <span className="ck-m-chip">{l.where === "CraftArc" ? "Runs in CraftArc" : l.where}</span>
                      </div>
                    );
                  })}
                </div>
              </Insight>
            ) : (
              <Insight
                title="Development works better combined" q="Rating gain a year, by kinds of development used" yr="FY22 to FY25"
                read="People who combined four kinds of development (training, mentoring, stretch work and coaching) gained +0.19 levels a year, against +0.03 for one or none."
                action="Encourage plans that combine them" t={t} readAt={sayAt("partly", "People who combine")}
                foot="171 person-years · correlation, not cause" style={appear(t, at("combined"))}
              >
                <div data-cam="combined" className="f-plan-3-chart">
                  <div className="f-plan-3-plot" style={{ height: PLOT_H }}>
                    {SCALE.map((v) => (
                      <i key={v} className={`f-plan-3-grid ${v === 0 ? "f-plan-3-base" : ""}`} style={{ bottom: (v / SCALE_MAX) * PLOT_H }}>
                        <em>{v === 0 ? "0" : `+${v.toFixed(2)}`}</em>
                      </i>
                    ))}
                    <div className="f-plan-3-bars">
                      {COMBINED.map((c, i) => {
                        const from = at("combined", 500 + i * 220);
                        return (
                          <div key={c.l}>
                            <b className="ck-tnum" style={appear(t, from + 500)}>+{c.v.toFixed(2)}</b>
                            <span style={{ height: (c.v / SCALE_MAX) * PLOT_H * grow(t, from), background: i === 3 ? "var(--ck-blue)" : "#90a1b9" }} />
                          </div>
                        );
                      })}
                    </div>
                  </div>
                  <div className="f-plan-3-xl">{COMBINED.map((c) => <em key={c.l}>{c.l} kinds</em>)}</div>
                </div>
              </Insight>
            )}
          </div></div>
        </FilmBody>
      </FilmFrame>
    </FilmStage>
  );
}
