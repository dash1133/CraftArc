"use client";
// How it works · Define step 5 as a product film: the learning loop. After the 2026 review cycle, the CraftArc Agent
// tells Morgan Hale, aloud, that it read every conversation and grouped what people said into three themes, and that
// every transcript is anonymized. Beside the conversation, the work panel shows the conversations it read, then the
// three themes with their counts (points of confusion, suggested new competencies, breakdowns in experience). Morgan
// asks what confused people most. The agent opens Points of confusion (by process, then theme, then anonymized quotes)
// and suggests clarifying both points in the leadership framework. Morgan answers with a quick reply, the agent drafts
// the two changes beside the themes, and the leadership team approves them before the next cycle.
// The camera stays on the whole app while they talk, and moves in on the themes, the quotes, the quick replies and the
// drafted changes (ARC Visual System, section 10). Sample numbers, quotes and wording. The words on screen are the
// words spoken.
import { HelpCircle, Lightbulb, Frown, Lock, MessageSquareQuote } from "lucide-react";
import { EVALUATOR } from "@/content/sampleProduct";
import { StatusPill } from "../../primitives";
import { FilmStage, FilmFrame, FilmBody, AgentColumn, WorkPanel, AgentTurn, YouTurn, Spoken, appear, shown, cues, orbAt } from "../FilmApp";
import { buildTimeline, type FilmScript } from "../film";
import script from "../scripts/define-5.json";
import voice from "../scripts/define-5.voice.json";

export const tl = buildTimeline(script as unknown as FilmScript, voice);
const { at, line, vStart, vEnd } = cues(tl);

const READ = [{ n: 46, label: "Contributor interviews" }, { n: 18, label: "Self-reviews" }, { n: 6, label: "Evaluator sessions" }];
const THEMES = [
  { icon: HelpCircle, label: "Points of confusion", n: 12 },
  { icon: Lightbulb, label: "Suggested new competencies", n: 7 },
  { icon: Frown, label: "Breakdowns in experience", n: 5 },
];
const GROUPS = [
  {
    process: "Self-review",
    theme: "Which deals count as evidence?",
    people: 5,
    quotes: [
      { who: "User 1", where: "Describing deals", text: "Do I list every deal, or only the ones I led?" },
      { who: "User 2", where: "Choosing a rating", text: "A deal closed after year-end. Does it count for this cycle?" },
    ],
    draft: "Count every deal you worked on that closed in this cycle, and say which ones you led.",
  },
  {
    process: "Contributor interviews",
    theme: "Which level is the standard?",
    people: 4,
    quotes: [{ who: "User 3", where: "First question", text: "Am I comparing them to other Principals, or to what an MD does?" }],
    draft: "Contributors compare the person with the target for their current role.",
  },
];

/** A row that just changed glows for a moment. */
const glow = (t: number, from: number) => {
  const p = (t - from) / 1600;
  return p < 0 || p > 1 ? undefined : { background: `rgba(36, 93, 229, ${0.08 * (1 - p)})` };
};

export default function Scene({ t }: { t: number }) {
  const opened = t >= at("open", 700);
  const repliesUntil = vEnd("yes") + 300;
  const picked = t >= vStart("yes") + 300 ? 0 : undefined;
  // "Every transcript is anonymized" shows as the agent says it, at the end of its first line
  const anonAt = vStart("read") + (vEnd("read") - vStart("read")) * 0.74;
  // the counts run up as the themes appear
  const count = (n: number, i: number) => Math.round(n * Math.min(1, Math.max(0, (t - at("themes", 400 + i * 200)) / 1100)));
  let q = 0;
  return (
    <FilmStage tl={tl} t={t}>
      <FilmFrame
        t={t}
        crumbs={["Leadership standard", "Learning loop"]}
        user={{ name: EVALUATOR.name, role: EVALUATOR.role, initial: EVALUATOR.initial }}
        title="Learning loop · 2026 review cycle"
      >
        <FilmBody>
          <AgentColumn
            t={t}
            width={400}
            side
            placeholder="Ask about the cycle…"
            live
            orb={orbAt(tl, t, [[at("open"), at("open", 900)]])}
            replies={{ options: ["Draft the changes", "Not now"], picked, style: appear(t, at("replies"), repliesUntil) }}
          >
            <AgentTurn>{line("read")}</AgentTurn>
            {shown(t, at("ask", 200)) && <YouTurn initial={EVALUATOR.initial} style={appear(t, at("ask", 200))}><Spoken tl={tl} t={t} id="ask" /></YouTurn>}
            {shown(t, at("most")) && <AgentTurn style={appear(t, at("most"))}>{line("most")}</AgentTurn>}
            {shown(t, at("suggest")) && <AgentTurn style={appear(t, at("suggest"))}>{line("suggest")}</AgentTurn>}
            {shown(t, at("yes", 200)) && <YouTurn cam="you2" initial={EVALUATOR.initial} style={appear(t, at("yes", 200))}><Spoken tl={tl} t={t} id="yes" /></YouTurn>}
            {shown(t, at("done")) && <AgentTurn style={appear(t, at("done"))}>{line("done")}</AgentTurn>}
          </AgentColumn>
          <WorkPanel
            title="What people said"
            right={<span className="f-define-5-anon" style={appear(t, anonAt)}><Lock className="ck-ico" aria-hidden="true" />Every transcript is anonymized</span>}
          >
            <div className="f-define-5-body">
              <div data-cam="stats">
                <span className="ck-caps f-define-5-caps">Conversations read</span>
                <div className="f-define-5-read">
                  {READ.map((r, i) => (
                    <span key={r.label} style={appear(t, 1200 + i * 500)}><b className="ck-tnum">{r.n}</b>{r.label}</span>
                  ))}
                </div>
              </div>
              <div className="f-define-5-themes" data-cam="themes">
                {THEMES.map(({ icon: Icon, label, n }, i) => (
                  <div key={label} className={`f-define-5-theme ${i === 0 && opened ? "f-define-5-on" : ""}`} style={appear(t, at("themes", 200 + i * 200))}>
                    <span className="ck-row" style={{ justifyContent: "space-between" }}>
                      <span className="ck-theme-ic"><Icon className="ck-ico" aria-hidden="true" /></span>
                      <b className="ck-tnum">{count(n, i)}</b>
                    </span>
                    <span className="f-define-5-tl">{label}</span>
                  </div>
                ))}
              </div>
              <div className="f-define-5-list" data-cam="list">
                {GROUPS.map((g, gi) => (
                  <div key={g.process} className="f-define-5-group" style={appear(t, at("open", 900 + gi * 900))}>
                    <span className="ck-caps f-define-5-caps">{g.process}</span>
                    <div className="f-define-5-box">
                      <div className="ck-row" style={{ justifyContent: "space-between", gap: 8 }}>
                        <b className="f-define-5-q">{g.theme}</b>
                        <span className="f-define-5-n">{g.people} people</span>
                      </div>
                      {g.quotes.map((x) => {
                        q += 1;
                        return (
                          <div key={x.who} className="f-define-5-quote" style={appear(t, at("open", 1300 + gi * 900 + (q - 1) * 300))}>
                            <MessageSquareQuote className="ck-ico" aria-hidden="true" />
                            <span><span>&ldquo;{x.text}&rdquo;</span><i>{x.who} · {x.where}</i></span>
                          </div>
                        );
                      })}
                      {shown(t, at("drafted", 500 + gi * 700)) && (
                        <div className="f-define-5-draft" style={{ ...appear(t, at("drafted", 500 + gi * 700)), ...glow(t, at("drafted", 500 + gi * 700)) }}>
                          <StatusPill kind="progress">Draft change</StatusPill>
                          <span>{g.draft}</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </WorkPanel>
        </FilmBody>
      </FilmFrame>
    </FilmStage>
  );
}
