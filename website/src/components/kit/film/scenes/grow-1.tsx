"use client";
// How it works · Grow step 1 as a product film: the person's own path to their next role, in My Arc's development plan.
// The CraftArc Agent opens, aloud, by offering to plan Jordan's path, and Jordan asks what Managing Director asks of
// him that he does not do yet. The plan's panel opens beside the conversation: what the role asks, in behaviors his
// evaluator can observe, against his ratings. Then two routes built on his strengths, one up and one across the firm,
// which his evaluator agreed are open. Jordan chooses Managing Director with a quick reply, the route shows as agreed
// with his evaluator, and the agent sets out his development plan with milestones and the "Request a checkpoint"
// button. People agree the route: the agent spells out the role and helps build the plan, and predicts nothing.
// The conversation plays on the whole app, and the camera moves in on the panel as it fills, the quick replies, the
// chosen route and the checkpoint button (ARC Visual System, section 10). Sample people and wording. The words on
// screen are the words spoken.
import type { CSSProperties, ReactNode } from "react";
import { Check } from "lucide-react";
import { SUBJECT, EVALUATOR, type Level } from "@/content/sampleProduct";
import { SourceChip } from "../../parts";
import { RatingScale, MarkPerson, MarkStandard, MarkNext } from "../../primitives";
import { MiniTable } from "../../steps/AppShell";
import { FilmStage, FilmFrame, FilmBody, AgentColumn, AgentTurn, YouTurn, Spoken, appear, shown, cues, orbAt } from "../FilmApp";
import { buildTimeline, type FilmScript } from "../film";
import script from "../scripts/grow-1.json";
import voice from "../scripts/grow-1.voice.json";

export const tl = buildTimeline(script as unknown as FilmScript, voice);
const { beat, at, line, vStart, vEnd } = cues(tl);
/** The height the quick replies take above the composer, in the kit's step-image pixels. */
const TRAY_H = 44;

/** What the next role asks, in behaviors the evaluator can observe (the step image's wording and ratings). */
const NEEDS: { c: string; r: Level; b: string }[] = [
  { c: "Origination & Relationships", r: 0, b: "Brings in deals through their own relationships. Two of their own leads reach the investment committee each year." },
  { c: "Investment Judgment", r: 1, b: "Writes the investment view on every deal they lead, and defends it at the committee." },
  { c: "People Leadership", r: 2, b: "Coaches associates to lead a workstream. You already meet this." },
];
/** The plan as it starts on the day the route is agreed: no milestone done yet, the first one under way. */
const GOALS: { c: string; r: Level; g: string; p: string }[] = [
  { c: "Origination & Relationships", r: 0, g: "Own an origination channel", p: "0 of 3" },
  { c: "Investment Judgment", r: 1, g: "Write the view on every deal I lead", p: "0 of 4" },
];
const MILESTONES = [
  { m: "Feb", s: "Map 20 founders in industrials", now: true },
  { m: "Apr", s: "First outbound series" },
  { m: "Jun", s: "Two of my own leads reach the committee" },
];

/** A panel of the development plan: the header (title, a line under it, and anything on the right), then its content.
 *  `cam` names the header and content together, so the camera frames what is there, not the empty space under it. */
function Pane({ title, sub, right, cam, style, children }: { title: string; sub: string; right?: ReactNode; cam: string; style: CSSProperties; children: ReactNode }) {
  return (
    <div className="f-grow-1-pane" style={style}>
      <div data-cam={cam}>
        <div className="f-grow-1-ph"><span><b>{title}</b><span className="q">{sub}</span></span>{right}</div>
        <div className="f-grow-1-pb">{children}</div>
      </div>
    </div>
  );
}

function MarksKey() {
  return (
    <span className="f-grow-1-key">
      <span><MarkPerson size={11} />You</span>
      <span><MarkStandard size={11} />Principal</span>
      <span><MarkNext size={11} />Managing Director</span>
    </span>
  );
}

export default function Scene({ t }: { t: number }) {
  const split = t >= at("needs");
  // Each panel stays drawn (fading out) a little after the next one opens, so the camera can leave it smoothly.
  const needsOn = shown(t, at("needs"), at("routes", 1400));
  const routesOn = shown(t, at("routes"), at("plan", 1400));
  const planOn = t >= at("plan");
  // The quick replies stay open while Jordan answers, and "Managing Director" lights up as he says it. The orb rises to
  // make room while they are open, and settles again after.
  const trayUntil = vEnd("you2") + 250;
  const trayLift = Math.min(1, Math.max(0, (t - at("replies")) / 380), Math.max(0, (trayUntil + 260 - t) / 260));
  const picked = t >= vStart("you2") + (beat("you2").voiceMs ?? 0) * 0.55 ? 0 : undefined;
  const chosen = t >= at("agreed", 250);
  // "Your evaluator agreed both are open": the agreement shows as the agent says it.
  const agreedAt = vStart("open") + (beat("open").voiceMs ?? 0) * 0.78;
  const ckptPulse = Math.max(0, Math.sin(Math.min(1, Math.max(0, (t - at("checkpoint", 200)) / 1600)) * Math.PI));
  return (
    <FilmStage tl={tl} t={t}>
      <FilmFrame
        t={t}
        crumbs={["My Arc", "Development plan"]}
        user={{ name: SUBJECT.name, role: SUBJECT.role, initial: SUBJECT.initial }}
        title="Development plan"
        tabs={[{ label: "Development plan", on: true }, { label: "Tracking" }, { label: "Review suggestions" }]}
      >
        <FilmBody>
          {/* The conversation keeps clear of the orb and the quick replies (see grow-1.css). */}
          <div className="f-grow-1-col" style={{ "--f-grow-1-lift": `${TRAY_H * trayLift}px` } as CSSProperties}>
            <AgentColumn
              t={t}
              width={split ? 400 : 600}
              side={split}
              placeholder="Ask anything…"
              live
              orb={orbAt(tl, t)}
              orbStyle={{ paddingBottom: 12 + TRAY_H * trayLift }}
              replies={{ options: ["Managing Director", "Portfolio Operations"], picked, style: appear(t, at("replies"), trayUntil) }}
            >
              <AgentTurn style={appear(t, 0)}>{line("welcome")}</AgentTurn>
              {shown(t, at("you1")) && <YouTurn initial={SUBJECT.initial} style={appear(t, at("you1", 200))}><Spoken tl={tl} t={t} id="you1" /></YouTurn>}
              {shown(t, at("two")) && <AgentTurn style={appear(t, at("two"))}>{line("two")} <SourceChip>Leadership model</SourceChip></AgentTurn>}
              {shown(t, at("open")) && <AgentTurn style={appear(t, at("open"))}>{line("open")}</AgentTurn>}
              {shown(t, at("you2")) && <YouTurn cam="you2" initial={SUBJECT.initial} style={appear(t, at("you2", 200))}><Spoken tl={tl} t={t} id="you2" /></YouTurn>}
              {shown(t, at("agreed", 300)) && (
                <div className="ck-m-done" style={appear(t, at("agreed", 300))}><Check className="ck-ico" aria-hidden="true" />Route agreed with {EVALUATOR.name}</div>
              )}
              {shown(t, at("milestones")) && <AgentTurn style={appear(t, at("milestones"))}>{line("milestones")}</AgentTurn>}
            </AgentColumn>
          </div>
          {split && (
            <div className="film-work f-grow-1-work">
              {needsOn && (
                <Pane cam="needs" title="What Managing Director asks of you" sub="In behaviors your evaluator can observe" style={appear(t, at("needs"), at("routes", 260))}>
                  <div style={appear(t, at("needs", 300))}><MarksKey /></div>
                  <div>
                    {NEEDS.map((n, i) => (
                      <div key={n.c} className="ck-m-beh" style={appear(t, at("needs", 600 + i * 450))}>
                        <div><b>{n.c}</b><RatingScale rating={n.r} target={1} next={2} /></div>
                        <span style={{ color: n.r === 2 ? "var(--ck-muted)" : "var(--ck-ink)" }}>{n.b}</span>
                      </div>
                    ))}
                  </div>
                </Pane>
              )}
              {routesOn && (
                <Pane cam="routes" title="Routes built around your strengths" sub="Up, or across the firm · agreed with the firm" style={appear(t, at("routes"), at("plan", 260))}>
                  <div className="f-grow-1-routes">
                    <div className={`ck-m-route ${chosen ? "ck-on" : ""}`} data-cam="up" style={appear(t, at("routes", 300))}>
                      <span className="tag">Up</span><b>Managing Director, deal team</b>Builds on your investment judgment and your coaching. Origination is the area to build.
                    </div>
                    <div className="ck-m-route" style={appear(t, at("routes", 600))}>
                      <span className="tag">Across</span><b>Principal, Portfolio Operations</b>Builds on your board and value creation work on Cedar. A move across the firm, with a smaller gap.
                    </div>
                  </div>
                  <span className="ck-m-approved" data-cam="agreed" style={appear(t, agreedAt)}>
                    <Check className="ck-ico" aria-hidden="true" />Agreed with {EVALUATOR.name}, your evaluator · 18 Jan 2027
                  </span>
                </Pane>
              )}
              {planOn && (
                <Pane
                  cam="plan"
                  title="Your plan · Managing Director"
                  sub="Goals, milestones and progress"
                  style={appear(t, at("plan"))}
                  right={
                    <span className="ck-m-btn f-grow-1-ckpt" data-cam="ckpt" style={{ boxShadow: `0 0 0 ${2 + 4 * ckptPulse}px rgba(36, 93, 229, ${0.28 * ckptPulse})` }}>
                      Request a checkpoint
                    </span>
                  }
                >
                  <MiniTable cols={[["Competency", "minmax(0,1fr)"], ["Where you are", "150px"], ["Progress", "110px"]]}>
                    {GOALS.map((g, i) => {
                      const st = appear(t, at("plan", 400 + i * 350));
                      return (
                        <div key={g.c} style={{ display: "contents" }}>
                          <div className="ck-m-td" style={st}><b>{g.c}</b><span className="f-grow-1-sub">{g.g}</span></div>
                          <div className="ck-m-td" style={st}><RatingScale rating={g.r} target={1} next={2} /></div>
                          <div className="ck-m-td" style={st}>{g.p}<span className="f-grow-1-sub">milestones</span></div>
                        </div>
                      );
                    })}
                  </MiniTable>
                  <div style={appear(t, at("plan", 1300))}>
                    <span className="ck-m-sec">Milestones · own an origination channel</span>
                    <div className="ck-m-ms f-grow-1-ms">
                      {MILESTONES.map((m) => <span key={m.m} className={m.now ? "now" : undefined}><b>{m.m}</b>{m.s}</span>)}
                    </div>
                  </div>
                </Pane>
              )}
            </div>
          )}
        </FilmBody>
      </FilmFrame>
    </FilmStage>
  );
}
