"use client";
// How it works · Plan step 2 as a product film: decide where to focus. On the Leadership insights screen (Focus tab),
// the CraftArc Agent has ranked every shortfall by size and level, and says, aloud, that the leadership team could
// focus on a competency, an emerging skill or a group. The evaluator picks AI & Data Fluency for Partners. The agent
// sets out the four options (accept it, accelerate development, widen the pool of candidates, rethink the role), each
// one appearing as it names it, then joins the discussion with its own view, with the evidence: pair two of them. The
// evaluator answers for the leadership team with a quick reply, and the agreed focus area is recorded for the
// leadership team, to be tracked at every checkpoint. People make the call: the leadership team agrees the focus.
// The camera moves in on the ranked shortfalls, the options with the agent's view, the quick replies and the agreed
// focus area (ARC Visual System, section 10). Sample people and figures (a made-up 45-person firm, as in the step
// image). The words on screen are the words spoken.
import type { CSSProperties, ReactNode } from "react";
import { Sparkles, ArrowRight, Check } from "lucide-react";
import { EVALUATOR } from "@/content/sampleProduct";
import { SourceChip } from "../../parts";
import { FilmStage, FilmFrame, FilmBody, AgentColumn, AgentTurn, YouTurn, Spoken, Tap, appear, shown, cues, orbAt } from "../FilmApp";
import { buildTimeline, type FilmScript } from "../film";
import script from "../scripts/plan-2.json";
import voice from "../scripts/plan-2.voice.json";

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

const TABS = ["Overview", "Gap to target", "Trajectory", "Focus", "Levers"];
const CANDIDATES = [
  { t: "AI & Data Fluency · Partners", s: "An emerging skill · 8 of 9 Partners below target" },
  { t: "Transformation Leadership · all levels", s: "An emerging skill · 15 of 45 people below target" },
  { t: "First-time managers", s: "A group · 4 of 6 people in their first two years below target" },
];
const OPTIONS = [
  { t: "Accept it", s: "Hold the standard, and revisit at the FY27 review.", said: "accept it" },
  { t: "Accelerate development", s: "A targeted path for the 8 Partners below target.", said: "accelerate development", e: "Moved 11 points in two cycles.", eSaid: "Development alone" },
  { t: "Widen the pool of candidates", s: "Consider MDs for Partner roles that need this skill.", said: "widen the pool", e: "13 of 14 MDs meet the standard.", eSaid: "And 13 of 14" },
  { t: "Rethink the role", s: "Share AI work across each deal team.", said: "rethink the role" },
];
const AGREED: [string, string][] = [
  ["Focus", "AI & Data Fluency for Partners"],
  ["Why", "8 of 9 Partners below target, the largest gap at any level"],
  ["Options", "Accelerate development, and widen the pool of candidates"],
  ["Goal", "From 89% to 50% below target by the FY27 review"],
  ["Owner", "Leadership team"],
];

/** The insight card of Leadership insights, as in the step image: the question, the evidence and a follow-up. */
function Insight({ title, q, foot, style, children }: { title: string; q: string; foot: ReactNode; style?: CSSProperties; children: ReactNode }) {
  return (
    <div className="ck-m-ic" style={style}>
      <div className="ck-m-ic-h"><div><b>{title}</b><span className="q">{q}</span></div></div>
      <span />
      <div className="f-plan-2-ev">{children}</div>
      <div className="ck-m-ic-f">{foot}<span className="follow">Ask a follow-up<ArrowRight className="ck-ico" aria-hidden="true" /></span></div>
    </div>
  );
}
/** A progress line with a check, appearing at `at`. */
function Done({ t, at: from, children }: { t: number; at: number; children: ReactNode }) {
  return <div className="ck-m-done" style={appear(t, from)}><Check className="ck-ico" aria-hidden="true" />{children}</div>;
}

export default function Scene({ t }: { t: number }) {
  const picked = t >= at("pick", 650);
  const viewAt = sayAt("view", "pair two");
  const chosen = t >= vStart("you2") + 300;
  const repliesUntil = vEnd("you2") + 300;
  const thinking: [number, number][] = [[vEnd("you1"), vStart("options")], [vEnd("you2"), at("agreed", 900)]];
  const card = t < at("options") ? 0 : t < at("agreed") ? 1 : 2;
  const turns = (
    <>
      <Done t={t} at={0}>Ranked every shortfall by size and level</Done>
      <AgentTurn style={appear(t, 0)}>{line("rank")}</AgentTurn>
      {shown(t, at("you1", 200)) && <YouTurn initial={EVALUATOR.initial} style={appear(t, at("you1", 200))}><Spoken tl={tl} t={t} id="you1" /></YouTurn>}
      {shown(t, at("options")) && <AgentTurn style={appear(t, at("options"))}>{line("options")}</AgentTurn>}
      {shown(t, at("view")) && <AgentTurn style={appear(t, at("view"))}>{line("view")} <SourceChip>FY24 to FY26</SourceChip></AgentTurn>}
      {shown(t, at("you2", 200)) && <YouTurn cam="you2" initial={EVALUATOR.initial} style={appear(t, at("you2", 200))}><Spoken tl={tl} t={t} id="you2" /></YouTurn>}
      {shown(t, at("agreed", 500)) && <Done t={t} at={at("agreed", 500)}>Focus area recorded for the leadership team</Done>}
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
        tabs={TABS.map((l) => ({ label: l, on: l === "Focus", plain: true }))}
      >
        <FilmBody>
          <AgentColumn
            t={t}
            width={400}
            side
            placeholder="Ask anything…"
            live
            orb={orbAt(tl, t, thinking)}
            replies={{ options: ["Go with both", "Discuss other options"], picked: chosen ? 0 : undefined, style: appear(t, at("replies"), repliesUntil) }}
          >
            {turns}
          </AgentColumn>
          <div className="film-work"><div className="f-plan-2-zoom">
            {card === 0 && (
              <Insight title="Where could you focus?" q="Every shortfall, ranked by size · FY26" foot="7 competencies · 3 levels · 2 groups" style={appear(t, 200)}>
                <div data-cam="cands" className="f-plan-2-list">
                  {CANDIDATES.map((c, i) => (
                    <div key={c.t} className={`ck-m-row-sel film-hit ${picked && i === 0 ? "ck-on" : ""}`} style={appear(t, 500 + i * 260)}>
                      <b>{c.t}</b>{c.s}
                      {i === 0 && <Tap t={t} at={at("pick", 500)} />}
                    </div>
                  ))}
                </div>
              </Insight>
            )}
            {card === 1 && (
              <Insight title="Options · AI & Data Fluency for Partners" q="For this shortfall, what could you do?" foot="Your leadership team chooses" style={appear(t, at("options"))}>
                <div data-cam="opts" className="f-plan-2-list">
                  {OPTIONS.map((o) => {
                    const view = !!o.e && t >= viewAt;
                    const on = !!o.e && chosen;
                    return (
                      <div key={o.t} className={`ck-m-opt f-plan-2-opt ${on ? "ck-on" : ""}`} style={{ ...appear(t, sayAt("options", o.said) - 150), ...(view && !on ? { borderStyle: "dashed", borderColor: "var(--ck-blue)" } : undefined) }}>
                        <span className="rad">{on && <i />}</span>
                        <span>
                          <b style={{ display: "inline" }}>{o.t}.</b> {o.s}
                          {o.e && <em className="f-plan-2-e" style={appear(t, sayAt("view", o.eSaid))}>{o.e}</em>}
                        </span>
                        {o.e ? <span className="f-plan-2-view" style={appear(t, viewAt)}><Sparkles className="ck-ico" aria-hidden="true" />Agent&rsquo;s view</span> : <span />}
                      </div>
                    );
                  })}
                </div>
              </Insight>
            )}
            {card === 2 && (
              <Insight title="Agreed focus area" q="Recorded for the leadership team · tracked at every checkpoint" foot="AI & Data Fluency · Partners" style={appear(t, at("agreed"))}>
                <div data-cam="agreed" className="f-plan-2-agreed">
                  <dl className="ck-m-kv">
                    {AGREED.map(([k, v], i) => (
                      <div key={k} style={{ display: "contents" }}>
                        <dt style={appear(t, at("agreed", 300 + i * 180))}>{k}</dt>
                        <dd style={appear(t, at("agreed", 300 + i * 180))}>{v}</dd>
                      </div>
                    ))}
                  </dl>
                  <span className="ck-m-approved" style={appear(t, at("agreed", 1500))}><Check className="ck-ico" aria-hidden="true" />Agreed by the leadership team · 14 Jan 2027</span>
                </div>
              </Insight>
            )}
          </div></div>
        </FilmBody>
      </FilmFrame>
    </FilmStage>
  );
}
