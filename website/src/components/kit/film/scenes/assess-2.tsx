"use client";
// How it works · Assess step 2 as a product film: the evaluator designs the feedback with the CraftArc Agent. The agent
// suggests what the interviews cover, given the role, and the evaluator adds a question by voice. Then the
// "Contributors & coverage" tab opens beside the conversation: the Roster, where the agent has checked who saw which
// work first-hand, and Coverage & focus, where it flags the gaps. The evaluator adds two contributors, and the
// coverage updates. The conversation plays on the whole app, and the camera moves in on the tab, the tables and the
// quick replies (ARC Visual System, section 10). Sample people and wording. The words on screen are the words spoken.
import { SUBJECT, EVALUATOR } from "@/content/sampleProduct";
import { StatusPill, type PillKind } from "../../primitives";
import { MiniTable } from "../../steps/AppShell";
import { FilmStage, FilmFrame, FilmBody, AgentColumn, WorkPanel, AgentTurn, YouTurn, Spoken, appear, shown, cues, orbAt } from "../FilmApp";
import { buildTimeline, type FilmScript } from "../film";
import script from "../scripts/assess-2.json";
import voice from "../scripts/assess-2.voice.json";

export const tl = buildTimeline(script as unknown as FilmScript, voice);
const { at, line, vStart, vEnd } = cues(tl);

const ROSTER: { n: string; r: string; v: string; s: string; k: PillKind }[] = [
  { n: "Lena Ortiz", r: "Principal", v: "Harbor deal team", s: "Accepted", k: "done" },
  { n: "Sam Patel", r: "MD", v: "Harbor, first 100 days", s: "Accepted", k: "done" },
  { n: "Tom Reyes", r: "VP Finance", v: "Saw only the closing", s: "Not accepted", k: "cancelled" },
  { n: "Mia Chen", r: "Vice President", v: "Jordan's team on Birch", s: "Accepted", k: "done" },
];
type Cov = { c: string; who: string; s: string; k: PillKind; note?: string };
const BEFORE: Cov[] = [
  { c: "Investment Judgment", who: "Lena Ortiz, Sam Patel", s: "Covered", k: "covered" },
  { c: "Deal Execution", who: "Lena Ortiz, Sam Patel", s: "Covered", k: "covered" },
  { c: "Origination & Relationships", who: "Unassigned", s: "Action required", k: "required", note: "Add an MD who saw the banker meetings." },
  { c: "People Leadership", who: "Mia Chen", s: "Probe", k: "probe", note: "One view only. Add a second contributor." },
];
const AFTER: Cov[] = BEFORE.map((r) =>
  r.c.startsWith("Origination") ? { c: r.c, who: "Ravi Menon", s: "Covered", k: "covered", note: "Ran the banker meetings." }
    : r.c === "People Leadership" ? { c: r.c, who: "Mia Chen, Omar Haddad", s: "Covered", k: "covered", note: "Two views." } : r);

/** A row that just changed glows for a moment. */
const glow = (t: number, from: number) => {
  const p = (t - from) / 1600;
  return p < 0 || p > 1 ? undefined : { background: `rgba(36, 93, 229, ${0.1 * (1 - p)})` };
};

export default function Scene({ t }: { t: number }) {
  const split = t >= at("open", 1000);
  const coverage = t >= at("coverage", 900);
  const updated = t >= at("update", 600);
  const repliesUntil = vEnd("you2") + 300;
  const picked = t >= vStart("you2") + 500 ? 0 : undefined;
  const turns = (
    <>
      <AgentTurn style={appear(t, 0)}>
        {line("brief").split(" Is there")[0].replace(/\.$/, ":")}
        <span style={{ display: "flex", gap: 4, flexWrap: "wrap", margin: "5px 0" }}>
          {["Investment Judgment", "Origination & Relationships", "Deal Execution", "People Leadership"].map((c) => <span key={c} className="ck-m-chip">{c}</span>)}
        </span>
        Is there anything specific you want to add?
      </AgentTurn>
      {shown(t, at("you1", 200)) && <YouTurn initial={EVALUATOR.initial} style={appear(t, at("you1", 200))}><Spoken tl={tl} t={t} id="you1" /></YouTurn>}
      {shown(t, at("added")) && <AgentTurn style={appear(t, at("added"))}>{line("added")}</AgentTurn>}
      {shown(t, at("checked")) && <AgentTurn style={appear(t, at("checked"))}>{line("checked")}</AgentTurn>}
      {shown(t, at("gaps")) && <AgentTurn style={appear(t, at("gaps"))}>{line("gaps")}</AgentTurn>}
      {shown(t, at("you2", 200)) && <YouTurn cam="you2" initial={EVALUATOR.initial} style={appear(t, at("you2", 200))}><Spoken tl={tl} t={t} id="you2" /></YouTurn>}
      {shown(t, at("done")) && <AgentTurn style={appear(t, at("done"))}>{line("done")}</AgentTurn>}
    </>
  );
  const rows = coverage ? (updated ? AFTER : BEFORE) : null;
  return (
    <FilmStage tl={tl} t={t}>
      <FilmFrame
        t={t}
        crumbs={["My People", "Contributor interviews"]}
        user={{ name: EVALUATOR.name, role: EVALUATOR.role, initial: EVALUATOR.initial }}
        title={`Contributor interviews · ${SUBJECT.name}`}
        tabs={[
          { label: "View self-review", cam: "tabs" },
          { label: "Contributors & coverage", on: split, cam: "tabs", tap: at("open", 700) },
        ]}
        status={<StatusPill kind="progress">In progress</StatusPill>}
      >
        <FilmBody>
          <AgentColumn
            t={t}
            width={split ? 400 : 600}
            side={split}
            placeholder="Ask about the brief, contributors or coverage…"
            live
            orb={orbAt(tl, t)}
            replies={{ options: ["Add Ravi", "Keep the list"], picked, style: appear(t, at("replies"), repliesUntil) }}
          >
            {turns}
          </AgentColumn>
          {split && (
            <WorkPanel
              t={t}
              style={appear(t, at("open", 1000))}
              title="Monitor survey"
              right={coverage ? <span className="ck-livetag" style={{ fontSize: 10 }}><i />Live · flags update as you change the roster</span> : undefined}
              tabs={[
                { label: "Roster", on: !coverage, cam: "subtabs" },
                { label: "Coverage & focus", on: coverage, cam: "subtabs", tap: at("coverage", 600) },
              ]}
            >
              <div data-cam="table">
                {!rows ? (
                  <MiniTable cols={[["Contributor", "1.1fr", "sort"], ["Vantage point", "1.5fr", "info"], ["Status", "auto"]]}>
                    {ROSTER.map((r, i) => {
                      const st = appear(t, at("roster", 300 + i * 260));
                      return (
                        <div key={r.n} style={{ display: "contents" }}>
                          <div className="ck-m-td" style={st}><b>{r.n}</b>{r.r}</div>
                          <div className="ck-m-td" style={st}>{r.v}</div>
                          <div className="ck-m-td" style={st}><StatusPill kind={r.k}>{r.s}</StatusPill></div>
                        </div>
                      );
                    })}
                  </MiniTable>
                ) : (
                  <MiniTable cols={[["Competency", "1.25fr", "sort"], ["Contributors", "1fr", "info"], ["Suggested action", "1.3fr", "info"]]}>
                    {rows.map((r, i) => {
                      const changed = updated && r !== BEFORE[i];
                      const st = { ...appear(t, at("coverage", 1100 + i * 220)), ...(changed ? glow(t, at("update", 600)) : undefined) };
                      return (
                        <div key={r.c} style={{ display: "contents" }}>
                          <div className="ck-m-td" style={st}><b>{r.c}</b></div>
                          <div className="ck-m-td" style={{ ...st, color: r.who === "Unassigned" ? "var(--ck-faint)" : undefined }}>{r.who}</div>
                          <div className="ck-m-td" style={st}><StatusPill kind={r.k}>{r.s}</StatusPill>{r.note && <span style={{ display: "block", marginTop: 3, fontSize: 9.5 }}>{r.note}</span>}</div>
                        </div>
                      );
                    })}
                  </MiniTable>
                )}
              </div>
            </WorkPanel>
          )}
        </FilmBody>
      </FilmFrame>
    </FilmStage>
  );
}
