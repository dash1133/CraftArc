"use client";
// How it works · Assess step 6 as a product film: anyone can request their own checkpoint. Jordan Ellis is in My
// Reviews, beside the CraftArc Agent. The agent says, aloud, that the 2026 annual review is complete and that a
// checkpoint can be requested at any time. Jordan presses "Request a checkpoint", says what he wants feedback on (the
// Cedar board packs he raised in his self-assessment), and the agent drafts the request: a Q1 2027 checkpoint reviews
// January to March and runs in April. Jordan answers with a quick reply, and the checkpoint appears as a new row in My
// Reviews, with the same five steps as an annual review, no evaluation coordinator, and the Self-review step up next.
// The conversation plays on the whole app, and the camera moves in on the button, the request, the quick replies and
// the new row (ARC Visual System, section 10). Sample people and wording. The words on screen are the words spoken.
import type { ReactNode } from "react";
import { SUBJECT, EVALUATOR, JOURNEY_STEPS } from "@/content/sampleProduct";
import { MiniTable, Journey, JourneyHead, JourneyKey, type StepState } from "../../steps/AppShell";
import { FilmStage, FilmFrame, FilmBody, AgentColumn, AgentTurn, YouTurn, Spoken, Tap, appear, shown, cues, orbAt } from "../FilmApp";
import { buildTimeline, type FilmScript } from "../film";
import script from "../scripts/assess-6.json";
import voice from "../scripts/assess-6.voice.json";

export const tl = buildTimeline(script as unknown as FilmScript, voice);
const { beat, at, line, vStart, vEnd } = cues(tl);
/** My Reviews is drawn at the step image's scale, enlarged to fill the work area beside the agent. */
const PAGE_ZOOM = 1.5;

function Coordinator({ name, role, initials }: { name: string; role: string; initials: string }) {
  return <div className="ck-m-person"><span className="ck-m-ini">{initials}</span><span style={{ minWidth: 0 }}><b>{name}</b>{role}</span></div>;
}
type ReviewRow = { name: string; date: string; period: string; coordinator: ReactNode; states: StepState[]; isNew?: boolean };
const HALE = <Coordinator name={EVALUATOR.name} role="Partner" initials="MH" />;
const ROWS: ReviewRow[] = [
  { name: "Annual review 2026", date: "Nov 1 to Dec 31, 2026", period: "Jan to Dec 2026", coordinator: HALE, states: ["done", "read", "done", "read", "read"] },
  { name: "Annual review 2025", date: "Nov 1 to Dec 31, 2025", period: "Jan to Dec 2025", coordinator: HALE, states: ["read", "read", "read", "read", "read"] },
];
const CHECKPOINT: ReviewRow = {
  name: "Checkpoint · Q1 2027", date: "Apr 5 to Apr 30, 2027", period: "Jan to Mar 2027",
  coordinator: <span style={{ color: "var(--ck-muted)" }}>None</span>, states: ["done", "turn", "locked", "locked", "locked"], isNew: true,
};

export default function Scene({ t }: { t: number }) {
  const pressed = at("request", 1000);
  const added = at("added", 650);
  const rows = t >= added ? [CHECKPOINT, ...ROWS] : ROWS;
  const repliesUntil = vEnd("you2") + 250;
  const picked = t >= vStart("you2") + (beat("you2").voiceMs ?? 0) * 0.3 ? 0 : undefined;
  return (
    <FilmStage tl={tl} t={t}>
      <FilmFrame
        t={t}
        crumbs={["My Reviews"]}
        user={{ name: SUBJECT.name, role: SUBJECT.role, initial: SUBJECT.initial }}
        title="My Reviews"
      >
        <FilmBody>
          <AgentColumn
            t={t}
            width={400}
            side
            placeholder="Ask about your reviews or a checkpoint…"
            live
            orb={orbAt(tl, t)}
            replies={{ options: ["Request it", "Change the dates"], picked, style: appear(t, at("replies"), repliesUntil) }}
          >
            <AgentTurn style={appear(t, 0)}>{line("welcome")}</AgentTurn>
            {shown(t, at("focus")) && <AgentTurn style={appear(t, at("focus"))}>{line("focus")}</AgentTurn>}
            {shown(t, at("you1", 200)) && <YouTurn initial={SUBJECT.initial} style={appear(t, at("you1", 200))}><Spoken tl={tl} t={t} id="you1" /></YouTurn>}
            {shown(t, at("draft")) && (
              <AgentTurn cam="draft" style={appear(t, at("draft"))}>
                {line("draft")}
                <div className="ck-m-card" style={{ gap: 4, padding: "6px 8px" }}>
                  <b style={{ fontSize: 10.5 }}>Checkpoint · Q1 2027</b>
                  <dl className="ck-m-kv" style={{ margin: 0, fontSize: 10 }}>
                    <dt>Focus</dt><dd>Cedar board packs</dd>
                    <dt>Review period</dt><dd>Jan to Mar 2027</dd>
                    <dt>Checkpoint date</dt><dd>Apr 5 to Apr 30, 2027</dd>
                  </dl>
                </div>
              </AgentTurn>
            )}
            {shown(t, at("you2", 200)) && <YouTurn cam="you2" initial={SUBJECT.initial} style={appear(t, at("you2", 200))}><Spoken tl={tl} t={t} id="you2" /></YouTurn>}
            {shown(t, at("done")) && <AgentTurn style={appear(t, at("done"))}>{line("done")}</AgentTurn>}
          </AgentColumn>
          <div className="film-work">
            <div style={{ zoom: PAGE_ZOOM, height: "100%" }}>
              <div className="ck-m-page" style={{ padding: "10px 12px", gap: 9 }}>
                <div style={{ display: "grid", gap: 6 }}>
                  <div className="ck-m-pagehead" style={{ alignItems: "center" }}>
                    <span className="sub" style={{ fontSize: 10 }}>Every annual review you&rsquo;re part of, and what each one is waiting on.</span>
                    <span
                      className="ck-m-btn film-hit"
                      data-cam="request"
                      style={{ marginLeft: "auto", marginTop: 0, flex: "none", transition: "box-shadow .3s", boxShadow: t >= pressed && t < at("focus", 600) ? "0 0 0 3px var(--ck-blue-50)" : undefined }}
                    >
                      Request a checkpoint<Tap t={t} at={pressed} />
                    </span>
                  </div>
                  <JourneyKey other="Someone else’s turn" />
                </div>
                <div style={{ minHeight: 0 }}>
                  <div data-cam="table">
                    <MiniTable className="ck-m-table-sm" wrapHead cols={[["Annual review", "106px"], ["Review period", "56px"], ["Role", "46px"], ["Evaluation coordinator", "94px"], ["Tasks & status", "minmax(0,1fr)"]]} headAlign={[undefined, undefined, undefined, undefined, "center"]}>
                      <div className="ck-m-td" style={{ gridColumn: "1 / 5", padding: 0 }} />
                      <div className="ck-m-td" style={{ padding: "4px 0" }}><JourneyHead labels={JOURNEY_STEPS} /></div>
                      {rows.map((r) => {
                        const cell = { ...(r.isNew ? appear(t, added) : undefined), background: r.isNew ? "#f5f9ff" : undefined };
                        return (
                          <div key={r.name} style={{ display: "contents" }}>
                            <div className="ck-m-td" style={cell}><b>{r.name}</b><span className="ck-m-sub2">{r.date}</span></div>
                            <div className="ck-m-td" style={cell}>{r.period}</div>
                            <div className="ck-m-td" style={cell}>Principal</div>
                            <div className="ck-m-td" style={cell}>{r.coordinator}</div>
                            <div className="ck-m-td" style={cell}><Journey states={r.states} glow={r.isNew && t >= at("added", 1500) ? 1 : undefined} /></div>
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
