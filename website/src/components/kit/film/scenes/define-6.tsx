"use client";
// How it works · Define step 6 as a product film: rolling out a change to the standard. The CraftArc Agent tells Morgan
// Hale, aloud, that leadership agreed at the March offsite to raise the bar on AI & Data Fluency for Managing
// Directors, and the work panel shows the change: the 2025 definition, the 2026 one, and why it changed. The agent says
// it will apply the new standard in every conversation once Morgan approves it, and Morgan approves with a quick reply.
// The Roll-out tab then shows the change spreading: the approved update to the leadership framework, the agent's own
// prompts and instructions updated, and the change carried into every self-assessment, contributor interview and
// coaching conversation, with no guides rewritten and nobody retrained. A person approves the change, and the agent
// applies it. The camera stays on the whole app while they talk, and moves in on the change, the quick replies, the
// roll-out and the conversations it reaches (ARC Visual System, section 10). Sample wording and numbers, masked
// competencies. The words on screen are the words spoken.
import { Check, FileCheck2, Settings2, Users, ArrowRight } from "lucide-react";
import { EVALUATOR } from "@/content/sampleProduct";
import { StatusPill } from "../../primitives";
import { FilmStage, FilmFrame, FilmBody, AgentColumn, WorkPanel, AgentTurn, YouTurn, Spoken, appear, shown, cues, orbAt } from "../FilmApp";
import { buildTimeline, type FilmScript } from "../film";
import script from "../scripts/define-6.json";
import voice from "../scripts/define-6.voice.json";

export const tl = buildTimeline(script as unknown as FilmScript, voice);
const { at, line, vStart, vEnd } = cues(tl);

const PROMPTS = ["Self-assessment", "Interview guide", "Coaching"];
const CARRIED: [string, string][] = [["Self-assessments", "45"], ["Contributor interviews", "120"], ["Coaching conversations", "45"]];

/** A row that just changed glows for a moment. */
const glow = (t: number, from: number) => {
  const p = (t - from) / 1800;
  return p < 0 || p > 1 ? undefined : { background: `rgba(36, 93, 229, ${0.1 * (1 - p)})` };
};

export default function Scene({ t }: { t: number }) {
  const rollout = t >= at("rollout", 700);
  const approved = t >= at("rollout", 1000);
  const repliesUntil = vEnd("approve") + 300;
  const picked = t >= vStart("approve") + 300 ? 0 : undefined;
  const r = (ms: number) => appear(t, at("rollout", ms));
  // the current standard shows from the start, and why it changed as the agent mentions the offsite; the new one
  // appears when the camera moves in on the change
  const whyAt = vStart("change") + 400;
  return (
    <FilmStage tl={tl} t={t}>
      <FilmFrame
        t={t}
        crumbs={["Leadership standard", "AI & Data Fluency"]}
        user={{ name: EVALUATOR.name, role: EVALUATOR.role, initial: EVALUATOR.initial }}
        title="Update the standard · AI & Data Fluency"
        status={approved ? <StatusPill kind="done" icon>Approved</StatusPill> : <StatusPill kind="progress">Awaiting approval</StatusPill>}
      >
        <FilmBody>
          <AgentColumn
            t={t}
            width={400}
            side
            placeholder="Ask about the change or its roll-out…"
            live
            orb={orbAt(tl, t)}
            replies={{ options: ["Approve and roll out", "Review first"], picked, style: appear(t, at("replies"), repliesUntil) }}
          >
            <AgentTurn>{line("change")}</AgentTurn>
            {shown(t, at("apply")) && <AgentTurn style={appear(t, at("apply"))}>{line("apply")}</AgentTurn>}
            {shown(t, at("approve", 200)) && <YouTurn cam="you" initial={EVALUATOR.initial} style={appear(t, at("approve", 200))}><Spoken tl={tl} t={t} id="approve" /></YouTurn>}
            {shown(t, at("done")) && <AgentTurn style={appear(t, at("done"))}>{line("done")}</AgentTurn>}
          </AgentColumn>
          <WorkPanel
            t={t}
            title="AI & Data Fluency · Proficient, for Managing Directors"
            right={<span className="f-define-6-ver">Version 3</span>}
            tabs={[
              { label: "What changed", on: !rollout },
              { label: "Roll-out", on: rollout, tap: at("rollout", 400) },
            ]}
          >
            {!rollout ? (
              <div className="f-define-6-what" data-cam="evo">
                <div className="f-define-6-evo">
                  <div className="ck-evo" style={appear(t, 600)}>
                    <span className="ck-evo-y">2025</span>
                    <p>Uses AI tools for research and first drafts, and checks what they produce.</p>
                  </div>
                  <span className="f-define-6-arrow" style={appear(t, at("compare", 1000))}><ArrowRight className="ck-ico" aria-hidden="true" /></span>
                  <div className="ck-evo ck-evo-new" style={appear(t, at("compare", 1300))}>
                    <span className="ck-evo-y">2026</span>
                    <p>Uses AI in every deal workstream, and brings what it finds into the investment case.</p>
                  </div>
                </div>
                <div className="f-define-6-why" style={appear(t, whyAt)}>
                  <b>Why it changed.</b> AI now shapes how deals are sourced and underwritten. At the March offsite, leadership agreed to raise the bar for every Managing Director.
                </div>
              </div>
            ) : (
              <div className="f-define-6-flow" data-cam="flow">
                <div className="f-define-6-card" style={r(1000)}>
                  <span className="ck-theme-ic"><FileCheck2 className="ck-ico" aria-hidden="true" /></span>
                  <b>Approved update to the leadership framework</b>
                  <span className="f-define-6-sub">AI &amp; Data Fluency · Version 3</span>
                  <span className="ck-row" style={{ gap: 6, flexWrap: "wrap" }}>
                    <StatusPill kind="done" icon>Approved</StatusPill><span className="f-define-6-sub">by {EVALUATOR.name} · 2 Dec</span>
                  </span>
                </div>
                <span className="f-define-6-arrow" style={r(1700)}><ArrowRight className="ck-ico" aria-hidden="true" /></span>
                <div className="f-define-6-card" style={r(1900)}>
                  <span className="ck-theme-ic"><Settings2 className="ck-ico" aria-hidden="true" /></span>
                  <b>Agent prompts and instructions updated</b>
                  {PROMPTS.map((x, i) => (
                    <span key={x} className="f-define-6-chk" style={r(2300 + i * 300)}><Check className="ck-ico" aria-hidden="true" />{x}</span>
                  ))}
                </div>
                <span className="f-define-6-arrow" style={r(3300)}><ArrowRight className="ck-ico" aria-hidden="true" /></span>
                <div className="f-define-6-card f-define-6-wide" data-cam="carried" style={r(3500)}>
                  <div className="ck-card-t"><b>Carried into every conversation</b><span>Applied the same way, from today</span></div>
                  <div>
                    {CARRIED.map(([k, v], i) => (
                      <div key={k} className="ck-okrow" style={r(3900 + i * 350)}><span className="ck-ok"><Check className="ck-ico" aria-hidden="true" /></span>{k}<b>{v}</b></div>
                    ))}
                    <div className="ck-okrow f-define-6-zero" style={{ ...r(5100), ...glow(t, at("zero", 300)) }}>
                      <span className="ck-ok"><Users className="ck-ico" aria-hidden="true" /></span>
                      Guides rewritten, people retrained<b>0</b>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </WorkPanel>
        </FilmBody>
      </FilmFrame>
    </FilmStage>
  );
}
