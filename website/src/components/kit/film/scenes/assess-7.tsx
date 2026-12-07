"use client";
// How it works · Assess step 7 as a product film: the evaluator sets checkpoints where performance is in doubt, and
// repeats them until the question is resolved. Morgan Hale is in My People, on the Q1 2027 checkpoints, beside the
// CraftArc Agent. The agent says, aloud, that each checkpoint runs the same five steps as an annual review, and the table
// shows each person's checkpoint, its five steps and its status. Alex has had two checkpoints, and the feedback now puts
// Deal Execution at target: the agent asks whether to close them, and Morgan answers with a quick reply, so the last
// step is done and the status turns Resolved. Priya's second checkpoint is ready for Morgan's feedback. Then Morgan sets
// a checkpoint for Owen Brooks, whose Investment Judgment is in doubt, and it appears as a new row, with Owen's
// Self-review step up next. The conversation plays on the whole app, and the camera moves in on the table, the quick
// replies, Alex's row and the new row (ARC Visual System, section 10). Sample people and wording. The words on screen
// are the words spoken.
import { ChevronDown } from "lucide-react";
import { EVALUATOR, JOURNEY_STEPS } from "@/content/sampleProduct";
import { StatusPill } from "../../primitives";
import { MiniTable, Journey, JourneyHead, JourneyKey, type StepState } from "../../steps/AppShell";
import { FilmStage, FilmFrame, FilmBody, AgentColumn, AgentTurn, YouTurn, Spoken, appear, shown, cues, orbAt } from "../FilmApp";
import { buildTimeline, type FilmScript } from "../film";
import script from "../scripts/assess-7.json";
import voice from "../scripts/assess-7.voice.json";

export const tl = buildTimeline(script as unknown as FilmScript, voice);
const { beat, at, line, vStart, vEnd } = cues(tl);
/** My People is drawn at the step image's scale, enlarged to fill the work area beside the agent. */
const PAGE_ZOOM = 1.5;

type CheckRow = { id: string; n: string; ini: string; focus: string; role: string; cp: string; states: StepState[]; initials?: string; resolved: boolean };

/** A row that just changed glows for a moment. */
const glow = (t: number, from: number) => {
  const p = (t - from) / 1600;
  return p < 0 || p > 1 ? undefined : `rgba(36, 93, 229, ${0.1 * (1 - p)})`;
};

export default function Scene({ t }: { t: number }) {
  const closed = t >= at("resolve", 600);
  const owenAt = at("owen", 700);
  const people: CheckRow[] = [
    { id: "alex", n: "Alex Rivera", ini: "AR", focus: "Deal Execution", role: "Principal", cp: "Checkpoint 2", states: ["done", "read", "read", "read", closed ? "done" : "turn"], resolved: closed },
    { id: "priya", n: "Priya Shah", ini: "PS", focus: "People Leadership", role: "Vice President", cp: "Checkpoint 2", states: ["done", "read", "done", "turn", "locked"], resolved: false },
    ...(t >= owenAt ? [{ id: "owen", n: "Owen Brooks", ini: "OB", focus: "Investment Judgment", role: "Principal", cp: "Checkpoint 1", states: ["done", "other", "locked", "locked", "locked"] as StepState[], initials: "OB", resolved: false }] : []),
  ];
  const repliesUntil = vEnd("you1") + 250;
  const picked = t >= vStart("you1") + (beat("you1").voiceMs ?? 0) * 0.15 ? 0 : undefined;
  const priyaOn = t >= at("priya", 400) && t < owenAt;
  return (
    <FilmStage tl={tl} t={t}>
      <FilmFrame
        t={t}
        crumbs={["My People"]}
        user={{ name: EVALUATOR.name, role: EVALUATOR.role, initial: EVALUATOR.initial }}
        title="My People"
      >
        <FilmBody>
          <AgentColumn
            t={t}
            width={400}
            side
            placeholder="Ask about your people or their checkpoints…"
            live
            orb={orbAt(tl, t)}
            replies={{ options: ["Close as resolved", "Set another checkpoint"], picked, style: appear(t, at("replies"), repliesUntil) }}
          >
            <AgentTurn style={appear(t, 0)}>{line("brief")}</AgentTurn>
            {shown(t, at("alex")) && <AgentTurn style={appear(t, at("alex"))}>{line("alex")}</AgentTurn>}
            {shown(t, at("you1", 200)) && <YouTurn cam="you1" initial={EVALUATOR.initial} style={appear(t, at("you1", 200))}><Spoken tl={tl} t={t} id="you1" /></YouTurn>}
            {shown(t, at("priya")) && <AgentTurn style={appear(t, at("priya"))}>{line("priya")}</AgentTurn>}
            {shown(t, at("you2", 200)) && <YouTurn initial={EVALUATOR.initial} style={appear(t, at("you2", 200))}><Spoken tl={tl} t={t} id="you2" /></YouTurn>}
            {shown(t, at("set")) && <AgentTurn style={appear(t, at("set"))}>{line("set")}</AgentTurn>}
          </AgentColumn>
          <div className="film-work">
            <div style={{ zoom: PAGE_ZOOM, height: "100%" }}>
              <div className="ck-m-page" style={{ padding: "10px 12px", gap: 10 }}>
                <div className="ck-m-pagehead">
                  <div data-cam="head" style={{ flex: "none" }}>
                    <span style={{ display: "flex", alignItems: "center" }}>
                      <span className="ck-m-sel">Checkpoints · Q1 2027<ChevronDown className="ck-ico" style={{ width: 11, height: 11 }} aria-hidden="true" /></span>
                      <span className="ck-m-active">ACTIVE</span>
                    </span>
                    <span className="sub" style={{ marginTop: 3 }}>Checkpoint date: Apr 1 to Apr 30, 2027 · {t >= owenAt ? 3 : 2} people</span>
                  </div>
                  <JourneyKey other="Another role has it" />
                </div>
                <div style={{ minHeight: 0 }}>
                  <div data-cam="table">
                    <MiniTable className="ck-m-table-sm" cols={[["Person · status", "150px"], ["Review period", "78px"], ["Role", "58px"], ["Tasks & status", "minmax(0,1fr)"]]} headAlign={[undefined, undefined, undefined, "center"]}>
                      <div className="ck-m-td" style={{ gridColumn: "1 / 4", padding: 0 }} />
                      <div className="ck-m-td" style={{ padding: "4px 0" }}><JourneyHead labels={JOURNEY_STEPS} /></div>
                      {people.map((p, i) => {
                        const isOwen = p.id === "owen";
                        const hl = p.id === "priya" && priyaOn;
                        const alexOn = p.id === "alex" && t >= at("alex", 300) && !closed;
                        const bg = alexOn || isOwen || hl ? "#f5f9ff" : p.id === "alex" ? glow(t, at("resolve", 600)) : undefined;
                        const st = { ...(isOwen ? appear(t, owenAt) : appear(t, 700 + i * 450)), background: bg, transition: "background .4s ease" };
                        return (
                          <div key={p.id} style={{ display: "contents" }}>
                            <div className="ck-m-td" data-cam={p.id} style={st}>
                              <div className="ck-m-person"><span className="ck-m-ini">{p.ini}</span>
                                <span style={{ minWidth: 0 }}>
                                  <span style={{ display: "flex", alignItems: "center", gap: 4, whiteSpace: "nowrap" }}>
                                    <b style={{ display: "inline" }}>{p.n}</b>
                                    <span style={{ display: "inline-flex", fontSize: 0 }}>{p.resolved ? <StatusPill kind="done">Resolved</StatusPill> : <StatusPill kind="dev">Open</StatusPill>}</span>
                                  </span>
                                  <span className="ck-m-sub2">{p.focus}</span>
                                </span>
                              </div>
                            </div>
                            <div className="ck-m-td" data-cam={p.id} style={st}>Jan to Mar 2027<span className="ck-m-sub2">{p.cp}</span></div>
                            <div className="ck-m-td" data-cam={p.id} style={st}>{p.role}</div>
                            <div className="ck-m-td" data-cam={p.id} style={st}>
                              <Journey states={p.states} initials={p.initials} glow={hl ? 3 : isOwen && t >= at("owen", 1500) ? 1 : alexOn ? 4 : undefined} />
                            </div>
                          </div>
                        );
                      })}
                    </MiniTable>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </FilmBody>
      </FilmFrame>
    </FilmStage>
  );
}
