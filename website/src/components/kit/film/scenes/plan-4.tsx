"use client";
// How it works · Plan step 4 as a product film: track whether the gap is closing. On the Leadership insights screen
// (Trajectory tab), the CraftArc Agent says, aloud, that it checked the Q1 2027 checkpoints against the three focus
// areas the leadership team agreed, by level and by competency: two are closing, and first-time managers have not
// moved since the FY26 review. The focus areas fill in with their trend. The evaluator asks why, and the agent answers
// from the evidence. Then it drafts the Q1 update for the board, with the flat area first under what needs attention,
// and the document scrolls to the focus areas. The evaluator approves it with a quick reply, to go after Thursday's
// leadership meeting, and the update is scheduled for the board. A person approves the board update.
// The camera moves in on the focus areas as they fill, the board update's focus areas, the quick replies and the
// approval (ARC Visual System, section 10). Sample figures (a made-up 45-person firm, as in the step image). The words
// on screen are the words spoken.
import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Sparkles, ArrowRight, Check } from "lucide-react";
import { EVALUATOR } from "@/content/sampleProduct";
import { StatusPill } from "../../primitives";
import { FilmStage, FilmFrame, FilmBody, AgentColumn, AgentTurn, YouTurn, Spoken, appear, shown, cues, orbAt } from "../FilmApp";
import { buildTimeline, type FilmScript } from "../film";
import script from "../scripts/plan-4.json";
import voice from "../scripts/plan-4.voice.json";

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
const FOCUS = [
  { t: "AI & Data Fluency · Partners", from: 89, now: 67, goal: 50, pts: [100, 89, 67], k: "covered" as const, s: "Closing" },
  { t: "Transformation Leadership · all", from: 33, now: 27, goal: 20, pts: [38, 33, 27], k: "covered" as const, s: "Closing" },
  { t: "First-time managers", from: 67, now: 67, goal: 33, pts: [60, 67, 67], k: "probe" as const, s: "Flat" },
];

/** The share below target at the FY25 review, the FY26 review and Q1 2027, drawn as it is read (`g`, 0 to 1). */
function Spark({ pts, g }: { pts: number[]; g: number }) {
  const X = (i: number) => 3 + i * 32, Y = (v: number) => 25 - (v / 100) * 22;
  const len = 70;
  return (
    <svg className="ck-m-spark" width="70" height="28" viewBox="0 0 70 28" aria-hidden="true">
      <polyline points={pts.map((v, i) => `${X(i)},${Y(v)}`).join(" ")} fill="none" stroke="#245de5" strokeWidth="1.8" strokeDasharray={len} strokeDashoffset={len * (1 - g)} />
      <circle cx={X(2)} cy={Y(pts[2])} r="2.8" fill="#245de5" opacity={g >= 1 ? 1 : 0} />
    </svg>
  );
}

/** The board update, scrolled by film time: it holds each stop (`top`, or an element marked data-stop) from its time,
 *  moving there over 900ms. Offsets are measured once, in the document's own pixels. */
function DocScroll({ t, stops, children }: { t: number; stops: [number, string][]; children: ReactNode }) {
  const viewport = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [offsets, setOffsets] = useState<Record<string, number>>({ top: 0 });
  useLayoutEffect(() => {
    const vp = viewport.current, el = inner.current;
    if (!vp || !el) return;
    const max = Math.max(0, el.offsetHeight - vp.clientHeight + 16);
    const next: Record<string, number> = { top: 0, end: max };
    el.querySelectorAll<HTMLElement>("[data-stop]").forEach((m) => { next[m.dataset.stop!] = Math.min(max, Math.max(0, m.offsetTop - 6)); });
    setOffsets(next);
  }, []);
  let y = 0;
  let prev = 0;
  for (const [from, key] of stops) {
    if (t < from) break;
    const to = offsets[key] ?? 0;
    const p = Math.min(1, Math.max(0, (t - from) / 900));
    const e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
    y = prev + (to - prev) * e;
    prev = to;
  }
  const mask = y > 0 ? { WebkitMaskImage: "linear-gradient(to bottom, transparent 0, #000 12px)", maskImage: "linear-gradient(to bottom, transparent 0, #000 12px)" } : undefined;
  return (
    <div className="ck-m-docview" ref={viewport} style={mask}>
      <div ref={inner} style={{ position: "relative", transform: `translateY(${-y}px)` }}>{children}</div>
    </div>
  );
}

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
      <div className="f-plan-4-ev">{children}</div>
      <div className="ck-m-ic-f">{foot}<span className="follow">Ask a follow-up<ArrowRight className="ck-ico" aria-hidden="true" /></span></div>
    </div>
  );
}
/** A progress line with a check, appearing at `at`. */
function Done({ t, at: from, cam, children }: { t: number; at: number; cam?: string; children: ReactNode }) {
  return <div className="ck-m-done" data-cam={cam} style={appear(t, from)}><Check className="ck-ico" aria-hidden="true" />{children}</div>;
}

export default function Scene({ t }: { t: number }) {
  const doc = t >= at("draft");
  const rowsAt = sayAt("check", "three focus areas");
  const chosen = t >= sayAt("you2", "Send");
  const repliesUntil = vEnd("you2") + 300;
  const approved = at("approved", 500);
  const thinking: [number, number][] = [[vEnd("you1"), vStart("why")], [vEnd("you2"), approved]];
  const turns = (
    <>
      <AgentTurn style={appear(t, 0)}>{line("check")}</AgentTurn>
      <Done t={t} at={sayAt("check", "the Q1 2027")}>Read the Q1 2027 checkpoints</Done>
      <Done t={t} at={sayAt("check", "by level")}>Checked 3 focus areas by level and competency</Done>
      {shown(t, at("you1", 200)) && <YouTurn initial={EVALUATOR.initial} style={appear(t, at("you1", 200))}><Spoken tl={tl} t={t} id="you1" /></YouTurn>}
      {shown(t, at("why")) && <AgentTurn style={appear(t, at("why"))}>{line("why")}</AgentTurn>}
      {shown(t, at("draft")) && <AgentTurn style={appear(t, at("draft"))}>{line("draft")}</AgentTurn>}
      {shown(t, at("you2", 200)) && <YouTurn cam="you2" initial={EVALUATOR.initial} style={appear(t, at("you2", 200))}><Spoken tl={tl} t={t} id="you2" /></YouTurn>}
      {shown(t, approved + 300) && <Done t={t} at={approved + 300} cam="sched">Scheduled for the board · 22 Apr</Done>}
      {shown(t, at("done")) && <AgentTurn style={appear(t, at("done"))}>{line("done")}</AgentTurn>}
    </>
  );
  return (
    <FilmStage tl={tl} t={t}>
      <FilmFrame
        t={t}
        crumbs={["Leadership insights"]}
        user={{ name: EVALUATOR.name, role: EVALUATOR.role, initial: EVALUATOR.initial }}
        title="Leadership insights"
        tabs={TABS.map((l) => ({ label: l, on: l === "Trajectory", plain: true }))}
      >
        <FilmBody>
          <AgentColumn
            t={t}
            width={400}
            side
            placeholder="Ask anything…"
            live
            orb={orbAt(tl, t, thinking)}
            replies={{ options: ["Send it now", "Schedule it"], picked: chosen ? 1 : undefined, style: appear(t, at("replies"), repliesUntil) }}
          >
            {turns}
          </AgentColumn>
          <div className="film-work"><div className="f-plan-4-zoom">
            {!doc ? (
              <Insight
                t={t} title="Agreed focus areas" q="Share below target · FY25 review, FY26 review, Q1 2027" yr="Q1 2027"
                read="Two areas are closing. First-time managers are flat at 67%." action="Assign plans to 2 first-time managers"
                readAt={sayAt("check", "Two are closing")} foot="3 focus areas · checked at every checkpoint" style={appear(t, 200)}
              >
                <div data-cam="focus" className="f-plan-4-rows">
                  {FOCUS.map((f, i) => {
                    const from = rowsAt + i * 450;
                    return (
                      <div key={f.t} className="f-plan-4-row" style={appear(t, from)}>
                        <span className="f-plan-4-name">{f.t}<span>Goal {f.goal}%</span></span>
                        <Spark pts={f.pts} g={grow(t, from + 200, 900)} />
                        <span className="ck-tnum f-plan-4-move">{f.from}% to <b>{f.now}%</b></span>
                        <span className="ck-pill-sm f-plan-4-pill"><StatusPill kind={f.k}>{f.s}</StatusPill></span>
                      </div>
                    );
                  })}
                </div>
              </Insight>
            ) : (
              <div className="ck-m-panel" style={{ ...appear(t, at("draft", 300)), gridTemplateRows: "auto minmax(0,1fr)" }}>
                <div className="ck-m-dochd-bar">
                  Board update · Q1 2027
                  <span className="ck-m-approved" data-cam="stamp" style={{ ...appear(t, approved), fontSize: 9.5 }}><Check className="ck-ico" aria-hidden="true" />Approved by {EVALUATOR.name}</span>
                </div>
                <DocScroll t={t} stops={[[0, "top"], [at("doc", 300), "focus"]]}>
                  <div className="ck-m-dochead"><span>CraftArc</span><span>Board update</span><span>April 2027</span></div>
                  <b className="ck-m-doctitle">Leadership Bench Update · Q1 2027</b>
                  <span className="ck-m-docsub">For the board · from the leadership team</span>
                  <div className="ck-m-callout-n"><b>Two of three focus areas are closing. First-time managers need attention.</b>This update draws on the FY26 reviews of 45 people and the Q1 2027 checkpoints. Each figure is the share of people below the target for their level.</div>
                  <span className="ck-m-dochd">Where we stand</span>
                  <p className="ck-m-docp">At the FY26 review, 20% of leaders were below target, down from 44% when targets were raised in FY24. Partners carry the largest share, at 56%, and the gap sits in the emerging competencies.</p>
                  <div data-cam="docfocus" data-stop="focus">
                    <span className="ck-m-dochd">Focus areas</span>
                    <ul className="ck-m-docbul">
                      <li><b>AI &amp; Data Fluency, Partners.</b> From 89% to 67% below target, against a goal of 50% by the FY27 review. Closing.</li>
                      <li><b>Transformation Leadership, all levels.</b> From 33% to 27%. Closing.</li>
                      <li><b>First-time managers.</b> Flat at 67%. Two of the four below target have no development plan.</li>
                    </ul>
                    <span className="ck-m-dochd">What is working</span>
                    <p className="ck-m-docp">Development and hiring closed most of the gap since FY24. People who combine several kinds of development gain the most.</p>
                    <span className="ck-m-dochd">What needs attention</span>
                    <p className="ck-m-docp">First-time managers. The leadership team will review a development path for them at its next meeting.</p>
                  </div>
                  <div className="ck-m-docfoot">Confidential · Board of directors</div>
                </DocScroll>
              </div>
            )}
          </div></div>
        </FilmBody>
      </FilmFrame>
    </FilmStage>
  );
}
