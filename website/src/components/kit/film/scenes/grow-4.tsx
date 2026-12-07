"use client";
// How it works · Grow step 4 as a product film: development paths grounded in evidence. Morgan Hale has Leadership
// insights open at Development paths, on the group the firm chose to speed up, first-time managers (local leaders
// moving into global roles is the other tab). The CraftArc Agent opens, aloud: it read the research on what helps
// that group grow, and three cycles of the firm's own results. The camera moves in as the activities fill in, by the
// share rated a level higher at the next cycle. The agent weaves the top three into a path, and Morgan opens it. She
// asks how it would look for Mia Chen, and the agent adds a version personalized around where Mia is and where she
// wants to go. Morgan sends it to Mia and her evaluator with a quick reply, for them to review. People make every call.
// Sample people and numbers. The words on screen are the words spoken.
import type { CSSProperties } from "react";
import { Check } from "lucide-react";
import { EVALUATOR } from "@/content/sampleProduct";
import { StatusPill, RatingScale, MarkPerson, MarkStandard } from "../../primitives";
import { FilmStage, FilmFrame, FilmBody, AgentColumn, WorkPanel, AgentTurn, YouTurn, Spoken, appear, shown, cues, orbAt } from "../FilmApp";
import { buildTimeline, type FilmScript } from "../film";
import script from "../scripts/grow-4.json";
import voice from "../scripts/grow-4.voice.json";

export const tl = buildTimeline(script as unknown as FilmScript, voice);
const { at, line, vStart, vEnd } = cues(tl);
const HALE = EVALUATOR;
/** The height the quick replies take above the composer, in the kit's step-image pixels. */
const TRAY_H = 44;

/** What worked for first-time managers in the firm, as in the step image: the share rated a level higher in People
 *  Leadership at the next cycle. */
const WORKED = [
  { t: "Shadow an MD through a board cycle", v: 82 },
  { t: "Weekly feedback practice with a peer", v: 74 },
  { t: "Lead one hiring loop", v: 61 },
  { t: "Classroom course on management basics", v: 38 },
];
const PATH = [
  { when: "Months 1 to 3", what: "Weekly feedback practice with a peer", v: 74 },
  { when: "Months 2 to 6", what: "Shadow an MD through a board cycle", v: 82 },
  { when: "Month 6", what: "Lead one hiring loop", v: 61 },
  { when: "Only if new to managing", what: "Classroom course on management basics", v: 38 },
];
const MIA = [
  ["Skips the basics course", "She ran a team of four before she joined."],
  ["Starts with board shadowing on Cedar", "Her portfolio company, with Sam Patel."],
  ["Weekly feedback practice from February", "Paired with a manager one year ahead."],
  ["Leads one hiring loop in Q3", "The analyst intake."],
];

/** 0 to 1 as film time `t` goes from `a` to `a + ms`. */
const ramp = (t: number, a: number, ms: number) => Math.min(1, Math.max(0, (t - a) / ms));
const easeOut = (p: number) => 1 - Math.pow(1 - p, 3);

export default function Scene({ t }: { t: number }) {
  // A tab opens as its beat starts, so the camera moves straight to it.
  const tab = t >= at("mia") ? 2 : t >= at("path") ? 1 : 0;
  const sent = t >= vEnd("you2") + 300;
  const repliesUntil = vEnd("you2") + 300;
  const picked = t >= vStart("you2") + 400 ? 0 : undefined;
  // The orb rises while the quick replies are open, so they never cover it, and settles again after.
  const lift = Math.min(ramp(t, at("replies"), 380), 1 - ramp(t, repliesUntil, 260));
  const orb = orbAt(tl, t, [[vEnd("you1"), at("mia", 600)]]);
  return (
    <FilmStage tl={tl} t={t}>
      <FilmFrame
        t={t}
        crumbs={["Leadership insights", "Development paths"]}
        user={{ name: HALE.name, role: HALE.role, initial: HALE.initial }}
        title="Development paths"
        tabs={[
          { label: "First-time managers", on: true, plain: true },
          { label: "Local leaders into global roles", plain: true },
        ]}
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
            replies={{ options: ["Send to Mia and her evaluator", "Edit the path first"], picked, style: appear(t, at("replies"), repliesUntil) }}
          >
            <div className="ck-m-done" style={appear(t, 0, Infinity, 1)}><Check className="ck-ico" aria-hidden="true" />Read research on developing first-time managers</div>
            <div className="ck-m-done" style={appear(t, 0, Infinity, 1)}><Check className="ck-ico" aria-hidden="true" />Read 3 cycles of your results · 18 managers</div>
            <div className="ck-m-done" style={appear(t, 0, Infinity, 1)}><Check className="ck-ico" aria-hidden="true" />Compared each activity with next-cycle ratings</div>
            <AgentTurn style={appear(t, 0, Infinity, 1)}>{line("open")}</AgentTurn>
            {shown(t, at("finding")) && <AgentTurn style={appear(t, at("finding"))}>{line("finding")}</AgentTurn>}
            {shown(t, at("you1", 200)) && <YouTurn initial={HALE.initial} style={appear(t, at("you1", 200))}><Spoken tl={tl} t={t} id="you1" /></YouTurn>}
            {shown(t, at("fit")) && <AgentTurn style={appear(t, at("fit"))}>{line("fit")}</AgentTurn>}
            {shown(t, at("you2", 200)) && <YouTurn cam="you2" initial={HALE.initial} style={appear(t, at("you2", 200))}><Spoken tl={tl} t={t} id="you2" /></YouTurn>}
            {sent && <div className="ck-m-done" style={appear(t, vEnd("you2") + 300)}><Check className="ck-ico" aria-hidden="true" />Sent to Mia Chen and her evaluator for review</div>}
            {/* room for the orb (and the quick replies) docked over the end of the conversation */}
            <div aria-hidden="true" style={{ height: 78 + TRAY_H * lift }} />
          </AgentColumn>
          <WorkPanel
            t={t}
            title="First-time managers · development path"
            right={<span className="f-grow-4-meta">3 cycles · 18 first-time managers · updated every cycle</span>}
            tabs={[
              { label: "What worked here", on: tab === 0, cam: "subtabs" },
              { label: "Path", on: tab === 1, cam: "subtabs", tap: at("path") - 250 },
              ...(t >= at("mia") ? [{ label: "For Mia Chen", on: tab === 2, cam: "subtabs" }] : []),
            ]}
          >
            {tab === 0 && (
              <div className="f-grow-4-pane" data-cam="worked">
                <span className="f-grow-4-q">Share rated a level higher in People Leadership at the next cycle</span>
                {WORKED.map((a, i) => {
                  const p = easeOut(ramp(t, at("worked", 500 + i * 500), 800));
                  return (
                    <div key={a.t} className="f-grow-4-bar" style={{ opacity: 0.3 + 0.7 * Math.min(1, p * 3) }}>
                      <div><span>{a.t}</span><b className="ck-tnum" style={{ visibility: p > 0 ? "visible" : "hidden" }}>{Math.round(a.v * p)}%</b></div>
                      <div className="ck-meter"><i style={{ width: `${a.v * p}%`, background: a.v >= 60 ? "var(--ck-blue)" : "#90a1b9" }} /></div>
                    </div>
                  );
                })}
              </div>
            )}
            {tab === 1 && (
              <div className="f-grow-4-pane" data-cam="path">
                <span className="f-grow-4-q">Woven from what worked in your firm, in the order it worked best</span>
                {PATH.map((r, i) => (
                  <div key={r.what} className="ck-m-match f-grow-4-step" style={dimmed(appear(t, at("path", 500 + i * 320)), i === 3)}>
                    <span className="f-grow-4-when">{r.when}</span>
                    <b>{r.what}</b>
                    <span className="ck-tnum f-grow-4-v">{r.v}%</span>
                  </div>
                ))}
              </div>
            )}
            {tab === 2 && (
              <div className="f-grow-4-pane" data-cam="mia" style={appear(t, at("mia", 300))}>
                <div className="f-grow-4-who">
                  <span><b>Personalized for Mia Chen</b>Principal · first year managing a team</span>
                  <span className="ck-pill-sm f-grow-4-pill">{sent ? <StatusPill kind="task">Sent for review</StatusPill> : <StatusPill kind="progress">Draft</StatusPill>}</span>
                </div>
                <div className="ck-m-beh f-grow-4-beh" style={appear(t, at("mia", 700))}>
                  <div>
                    <b>People Leadership</b>
                    <RatingScale rating={0} target={1} />
                    <span className="f-grow-4-key"><MarkPerson size={10} />Mia<MarkStandard size={10} />Principal</span>
                  </div>
                  <span>Where she wants to go: <b style={{ display: "inline" }}>lead a deal team</b>, the Managing Director route.</span>
                </div>
                {MIA.map(([a, b], i) => (
                  <div key={a} className="ck-m-act f-grow-4-act" style={appear(t, at("mia", 1100 + i * 300))}>
                    <Check className="ck-ico" aria-hidden="true" />
                    <span><b>{a}.</b> <span>{b}</span></span>
                  </div>
                ))}
              </div>
            )}
          </WorkPanel>
        </FilmBody>
      </FilmFrame>
    </FilmStage>
  );
}

/** The classroom course is only for managers new to managing, so it sits a little back. */
const dimmed = (st: CSSProperties, dim: boolean): CSSProperties => (dim ? { ...st, opacity: Number(st.opacity) * 0.7 } : st);
