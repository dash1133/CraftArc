"use client";
// How it works · Grow step 3 as a product film: spot who is drifting off track, early. Morgan Hale, the evaluator, has
// Owen Brooks open in My People. The CraftArc Agent opens, aloud, by flagging Owen to her as his evaluator: it compared
// his self-assessment with how five colleagues see him, and one gap is widening. The camera moves in on the chart,
// where the Investment Judgment gap turns amber against last year's. Morgan asks what colleagues saw, and the agent
// opens the three first-hand accounts. It suggests a checkpoint while the gap is still easy to correct, and leaves the
// call to her. She answers with a quick reply, and the checkpoint row appears in My People, set by her. The agent will
// run the same comparison at the checkpoint. People make every call. Sample people, deals and wording. The words on
// screen are the words spoken.
import type { CSSProperties } from "react";
import { Check } from "lucide-react";
import { EVALUATOR, JOURNEY_STEPS, LEVELS } from "@/content/sampleProduct";
import { StatusPill, EvidenceTag } from "../../primitives";
import { MiniTable, Journey, JourneyHead } from "../../steps/AppShell";
import { FilmStage, FilmFrame, FilmBody, AgentColumn, WorkPanel, AgentTurn, YouTurn, Spoken, appear, shown, cues, orbAt } from "../FilmApp";
import { buildTimeline, type FilmScript } from "../film";
import script from "../scripts/grow-3.json";
import voice from "../scripts/grow-3.voice.json";

export const tl = buildTimeline(script as unknown as FilmScript, voice);
const { at, line, vStart, vEnd } = cues(tl);
const HALE = EVALUATOR;
/** The height the quick replies take above the composer, in the kit's step-image pixels. */
const TRAY_H = 44;

/** Owen's self-assessment and his colleagues' view on a 0 to 2 scale (Developing to Distinctive), as in the step image.
 *  `prev` is Annual review 2025: [self, colleagues]. */
const OWEN = [
  { c: "Origination & Relationships", self: 0.9, col: 0.8, prev: null as null | [number, number] },
  { c: "Investment Judgment", self: 1.8, col: 0.45, prev: [1.05, 0.95] as [number, number] },
  { c: "People Leadership", self: 1.1, col: 1.0, prev: null as null | [number, number] },
];
const SAW = [
  { d: "Linden deal", q: "Two of us raised the customer concentration risk. It wasn’t in the memo that went to the committee." },
  { d: "Linden deal", q: "He stopped asking the deal team to challenge the model before the committee met." },
  { d: "Birch deal", q: "The numbers changed twice after the committee met, and the team heard late." },
];

/** 0 to 1 as film time `t` goes from `a` to `a + ms`. */
const ramp = (t: number, a: number, ms: number) => Math.min(1, Math.max(0, (t - a) / ms));
/** A row that just changed glows for a moment. */
const glow = (t: number, from: number): CSSProperties | undefined => {
  const p = (t - from) / 1800;
  return p < 0 || p > 1 ? undefined : { background: `rgba(36, 93, 229, ${0.1 * (1 - p)})` };
};

/** The chart: each competency's self-assessment (open dot) against the colleagues' view (filled dot), on the three
 *  levels, with Annual review 2025 behind Investment Judgment. The lines draw in as the agent explains, then the
 *  widening gap turns amber. */
function DriftChart({ t }: { t: number }) {
  const W = 800, x0 = 262, x1 = 770, top = 50, rowH = 92;
  const X = (v: number) => x0 + (v / 2) * (x1 - x0);
  const draw = ramp(t, at("flag", 2600), 1200);
  const past = ramp(t, at("chart", 500), 500);
  const warn = ramp(t, at("chart", 1300), 600);
  const amber = `rgb(${Math.round(202 + (225 - 202) * warn)}, ${Math.round(213 + (113 - 213) * warn)}, ${Math.round(226 + (0 - 226) * warn)})`;
  return (
    <svg viewBox={`0 0 ${W} ${top + rowH * OWEN.length}`} width="100%" role="img" aria-label="Owen's self-assessment against his colleagues' view, with a widening gap on Investment Judgment">
      {LEVELS.map((l, i) => (
        <g key={l}>
          <line x1={X(i)} x2={X(i)} y1={top - 10} y2={top + rowH * OWEN.length - 14} stroke="#e2e8f0" />
          <text x={X(i)} y={18} fontSize="13" textAnchor={i === 0 ? "start" : i === 2 ? "end" : "middle"} fill="#62748e" fontFamily="Inter, sans-serif">{l}</text>
        </g>
      ))}
      {OWEN.map((d, i) => {
        const y = top + rowH * i + 16;
        const wide = !!d.prev;
        const len = Math.abs(X(d.self) - X(d.col));
        return (
          <g key={d.c}>
            <text x={0} y={y + 5} fontSize="14" fill="#314158" fontWeight={wide ? 600 : 400} fontFamily="Inter, sans-serif">{d.c}</text>
            {d.prev && (
              <g opacity={0.5 * past}>
                <line x1={X(d.prev[1])} x2={X(d.prev[0])} y1={y + 26} y2={y + 26} stroke="#cad5e2" strokeWidth="2" />
                <circle cx={X(d.prev[1])} cy={y + 26} r="6" fill="#245de5" />
                <circle cx={X(d.prev[0])} cy={y + 26} r="6" fill="#fff" stroke="#245de5" strokeWidth="2" />
                <text x={X(d.prev[0]) + 12} y={y + 30} fontSize="12" fill="#62748e" fontFamily="Inter, sans-serif">2025</text>
              </g>
            )}
            <line x1={X(d.col)} x2={X(d.col) + (X(d.self) - X(d.col)) * draw} y1={y} y2={y}
              stroke={wide ? amber : "#cad5e2"} strokeWidth={wide ? 3 + 1.5 * warn : 3} strokeLinecap="round" opacity={len ? 1 : 0} />
            <circle cx={X(d.col)} cy={y} r="8" fill="#245de5" stroke="#fff" strokeWidth="2" />
            <circle cx={X(d.self)} cy={y} r="8" fill="#fff" stroke="#245de5" strokeWidth="2.6" opacity={draw} />
            {wide && <text x={X(d.self) + 14} y={y + 5} fontSize="12" fill="#62748e" fontFamily="Inter, sans-serif" opacity={past}>2026</text>}
          </g>
        );
      })}
    </svg>
  );
}

export default function Scene({ t }: { t: number }) {
  // A tab opens as its beat starts, so the camera moves straight to it.
  const tab = t >= at("set") ? 2 : t >= at("saw") ? 1 : 0;
  const repliesUntil = vEnd("you2") + 300;
  const picked = t >= vStart("you2") + 500 ? 0 : undefined;
  // The orb rises while the quick replies are open, so they never cover it, and settles again after.
  const lift = Math.min(ramp(t, at("replies"), 380), 1 - ramp(t, repliesUntil, 260));
  const orb = orbAt(tl, t, [[vEnd("you1"), at("saw", 600)], [vEnd("you2"), at("set", 600)]]);
  return (
    <FilmStage tl={tl} t={t}>
      <FilmFrame
        t={t}
        crumbs={["My People", "Owen Brooks"]}
        user={{ name: HALE.name, role: HALE.role, initial: HALE.initial }}
        title="Owen Brooks · Annual review 2026"
      >
        <FilmBody>
          <AgentColumn
            t={t}
            width={400}
            side
            placeholder="Ask anything…"
            live
            orb={orb}
            orbStyle={{ paddingBottom: 12 + TRAY_H * lift }}
            replies={{ options: ["Set a checkpoint", "Talk to Owen first"], picked, style: appear(t, at("replies"), repliesUntil) }}
          >
            <div className="ck-m-done" style={appear(t, 0, Infinity, 1)}><Check className="ck-ico" aria-hidden="true" />Compared Owen’s self-assessment with 5 colleagues</div>
            <div className="ck-m-done" style={appear(t, 0, Infinity, 1)}><Check className="ck-ico" aria-hidden="true" />Checked it against Annual review 2025</div>
            <AgentTurn style={appear(t, 0, Infinity, 1)}>{line("flag")}</AgentTurn>
            {shown(t, at("read")) && <AgentTurn style={appear(t, at("read"))}>{line("read")}</AgentTurn>}
            {shown(t, at("you1", 200)) && <YouTurn initial={HALE.initial} style={appear(t, at("you1", 200))}><Spoken tl={tl} t={t} id="you1" /></YouTurn>}
            {shown(t, at("early")) && <AgentTurn style={appear(t, at("early"))}>{line("early")}</AgentTurn>}
            {shown(t, at("you2", 200)) && <YouTurn cam="you2" initial={HALE.initial} style={appear(t, at("you2", 200))}><Spoken tl={tl} t={t} id="you2" /></YouTurn>}
            {shown(t, at("set", 900)) && <div className="ck-m-done" style={appear(t, at("set", 900))}><Check className="ck-ico" aria-hidden="true" />Checkpoint set for Owen · Q1 2027</div>}
            {shown(t, at("done")) && <AgentTurn style={appear(t, at("done"))}>{line("done")}</AgentTurn>}
            {/* room for the orb (and the quick replies) docked over the end of the conversation */}
            <div aria-hidden="true" style={{ height: 78 + TRAY_H * lift }} />
          </AgentColumn>
          <WorkPanel
            t={t}
            title="Shared with you as Owen’s evaluator"
            right={<span className="ck-pill-sm f-grow-3-pill" data-cam="flagpill" style={appear(t, at("chart", 1500))}><StatusPill kind="risk">Gap widening · Investment Judgment</StatusPill></span>}
            tabs={[
              { label: "Self-assessment vs colleagues", on: tab === 0, cam: "subtabs" },
              { label: "What colleagues saw", on: tab === 1, cam: "subtabs" },
              { label: "Checkpoints", on: tab === 2, cam: "subtabs" },
            ]}
          >
            {tab === 0 && (
              <div className="f-grow-3-pane" data-cam="chart">
                <span className="f-grow-3-q">Annual review 2026, with 2025 behind it · 5 colleagues</span>
                <DriftChart t={t} />
                <div className="ck-legend f-grow-3-legend">
                  <span><svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><circle cx="6" cy="6" r="5" fill="#245de5" /></svg>Colleagues</span>
                  <span><svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><circle cx="6" cy="6" r="4.5" fill="#fff" stroke="#245de5" strokeWidth="1.8" /></svg>Self</span>
                  <span style={appear(t, at("chart", 1300))}><i className="ck-sq" style={{ background: "var(--ck-below)", height: 4, width: 18, borderRadius: 2 }} />Gap widening</span>
                </div>
              </div>
            )}
            {tab === 1 && (
              <div className="f-grow-3-pane" data-cam="quotes">
                <span className="f-grow-3-q">Investment Judgment · from the Annual review 2026 interviews · not named</span>
                {SAW.map((s, i) => (
                  <div key={s.q} className="ck-m-quote f-grow-3-quote" style={appear(t, at("saw", 700 + i * 450))}>
                    &ldquo;{s.q}&rdquo;
                    <span><span className="ck-ev-sm"><EvidenceTag kind="seen" label /></span>{s.d}</span>
                  </div>
                ))}
              </div>
            )}
            {tab === 2 && (
              <div className="f-grow-3-pane" data-cam="checkpoint" style={appear(t, at("set", 300))}>
                <span className="ck-m-sec f-grow-3-sec">My People · Checkpoints · Q1 2027</span>
                <div className="f-grow-3-cp">
                  <MiniTable className="ck-m-table-sm" cols={[["Person · period", "150px"], ["Tasks & status", "minmax(0,1fr)"]]} headAlign={[undefined, "center"]}>
                    <div className="ck-m-td" style={{ padding: 0 }} />
                    <div className="ck-m-td" style={{ padding: "4px 0" }}><JourneyHead labels={JOURNEY_STEPS} /></div>
                    <div className="ck-m-td" style={{ background: "#f5f9ff", ...glow(t, at("set", 900)) }}><b>Owen Brooks</b><span className="ck-m-sub2">Checkpoint 1 · Jan to Mar 2027</span></div>
                    <div className="ck-m-td" style={{ background: "#f5f9ff", ...glow(t, at("set", 900)) }}><Journey states={["done", "other", "locked", "locked", "locked"]} initials="OB" /></div>
                  </MiniTable>
                  <span className="f-grow-3-by" style={appear(t, at("set", 1500))}>Set by {HALE.name}, Owen’s evaluator</span>
                </div>
              </div>
            )}
          </WorkPanel>
        </FilmBody>
      </FilmFrame>
    </FilmStage>
  );
}

