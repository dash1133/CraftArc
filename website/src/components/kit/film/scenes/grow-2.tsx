"use client";
// How it works · Grow step 2 as a product film: the development assistant. The CraftArc Agent opens, aloud, with the
// legwork already done for Jordan's goal, "Own an origination channel": it searched the mentor list, the course
// calendar and the firm's deals, and three options open beside the conversation, matched to his gap and his calendar
// (a mentor, a course and a stretch role). It offers to book Priya Nair, Jordan says "Book it" by voice with a quick
// reply, and the session lands on his calendar with a reminder. A week later the agent follows up, Jordan says what he
// will try, and the Tracking tab logs it against the goal and moves the course to March, after the Maple closing.
// The conversation plays on the whole app, and the camera moves in on the options as they fill, the quick replies, the
// booking and the activities that update (ARC Visual System, section 10). Sample people, deals and dates. The words on
// screen are the words spoken.
import type { CSSProperties, ReactNode } from "react";
import { Check, Circle, Users, GraduationCap, Briefcase } from "lucide-react";
import { SUBJECT } from "@/content/sampleProduct";
import { StatusPill } from "../../primitives";
import { FilmStage, FilmFrame, FilmBody, AgentColumn, AgentTurn, YouTurn, Spoken, appear, shown, cues, orbAt } from "../FilmApp";
import { buildTimeline, type FilmScript } from "../film";
import script from "../scripts/grow-2.json";
import voice from "../scripts/grow-2.voice.json";

export const tl = buildTimeline(script as unknown as FilmScript, voice);
const { beat, at, line, vStart, vEnd } = cues(tl);
/** The height the quick replies take above the composer, in the kit's step-image pixels. */
const TRAY_H = 44;

const MATCHES = [
  { icon: Users, title: "Mentor · Priya Nair, MD", s: "Built an origination channel last year", cam: "mentor" },
  { icon: GraduationCap, title: "Course · Sector mapping", s: "Two half days · next run in February" },
  { icon: Briefcase, title: "Stretch role · founder outreach", s: "Co-lead the Q2 industrials push" },
];
const PROGRESS = ["Searched the firm’s mentor list", "Checked the course calendar", "Found a deal that needs outreach help"];

/** A row that just changed glows for a moment. */
const glow = (t: number, from: number): CSSProperties | undefined => {
  const p = (t - from) / 1600;
  return p < 0 || p > 1 ? undefined : { background: `rgba(36, 93, 229, ${0.1 * (1 - p)})` };
};

/** A panel of the development plan: the header (title, a line under it, and anything on the right), then its content.
 *  `cam` names the header and content together, so the camera frames what is there, not the empty space under it. */
function Pane({ title, sub, right, cam, style, children }: { title: string; sub: string; right?: ReactNode; cam: string; style: CSSProperties; children: ReactNode }) {
  return (
    <div className="f-grow-2-pane" style={style}>
      <div data-cam={cam}>
        <div className="f-grow-2-ph"><span><b>{title}</b><span className="q">{sub}</span></span>{right}</div>
        <div className="f-grow-2-pb">{children}</div>
      </div>
    </div>
  );
}

export default function Scene({ t }: { t: number }) {
  const split = t >= at("match");
  const tracking = t >= at("later");
  // Each panel stays drawn (fading out) a little after the next one opens, so the camera can leave it smoothly.
  const matchOn = shown(t, at("match"), at("later", 1400));
  const updated = t >= at("track", 600);
  const repliesUntil = vEnd("you1") + 250;
  const trayLift = Math.min(1, Math.max(0, (t - at("replies")) / 380), Math.max(0, (repliesUntil + 260 - t) / 260));
  // "Book it" lights up as Jordan says it.
  const picked = t >= vStart("you1") + (beat("you1").voiceMs ?? 0) * 0.2 ? 0 : undefined;
  const fill = updated ? 50 + 12 * Math.min(1, (t - at("track", 600)) / 800) : 50;
  const acts: { a: string; w: string; done: boolean; at?: number }[] = [
    { a: "Map 20 founders in industrials", w: "Done · Jan 6", done: true },
    { a: "Mentor session with Priya Nair", w: "Done · Jan 12", done: true },
    ...(updated ? [{ a: "Five founder calls a week", w: "Started · Jan 13", done: true, at: at("track", 600) }] : []),
    { a: "Sector mapping course", w: updated ? "Moved to March" : "Feb 9", done: false, at: updated ? at("track", 900) : undefined },
    { a: "Co-lead the Q2 industrials push", w: "From April", done: false },
  ];
  return (
    <FilmStage tl={tl} t={t}>
      <FilmFrame
        t={t}
        crumbs={["My Arc", "Development plan"]}
        user={{ name: SUBJECT.name, role: SUBJECT.role, initial: SUBJECT.initial }}
        title="Development plan"
        tabs={[{ label: "Development plan", on: !tracking }, { label: "Tracking", on: tracking }, { label: "Review suggestions" }]}
      >
        <FilmBody>
          {/* The conversation keeps clear of the orb and the quick replies (see grow-2.css). */}
          <div className="f-grow-2-col" style={{ "--f-grow-2-lift": `${TRAY_H * trayLift}px` } as CSSProperties}>
            <AgentColumn
              t={t}
              width={split ? 400 : 600}
              side={split}
              placeholder="Ask anything…"
              live
              orb={orbAt(tl, t)}
              orbStyle={{ paddingBottom: 12 + TRAY_H * trayLift }}
              replies={{ options: ["Book it", "Find another time"], picked, style: appear(t, at("replies"), repliesUntil) }}
            >
              {PROGRESS.map((p) => (
                <div key={p} className="ck-m-done" style={appear(t, 0)}><Check className="ck-ico" aria-hidden="true" />{p}</div>
              ))}
              <AgentTurn style={appear(t, 0)}>{line("found")}</AgentTurn>
              {shown(t, at("priya")) && <AgentTurn style={appear(t, at("priya"))}>{line("priya")}</AgentTurn>}
              {shown(t, at("you1")) && <YouTurn cam="you1" initial={SUBJECT.initial} style={appear(t, at("you1", 200))}><Spoken tl={tl} t={t} id="you1" /></YouTurn>}
              {shown(t, at("booked")) && <AgentTurn style={appear(t, at("booked"))}>{line("booked")}</AgentTurn>}
              {shown(t, at("later", 300)) && <div className="ck-m-sec f-grow-2-later" style={appear(t, at("later", 300))}>Wednesday, a week later</div>}
              {shown(t, at("follow")) && <AgentTurn style={appear(t, at("follow"))}>{line("follow")}</AgentTurn>}
              {shown(t, at("you2")) && <YouTurn initial={SUBJECT.initial} style={appear(t, at("you2", 200))}><Spoken tl={tl} t={t} id="you2" /></YouTurn>}
              {shown(t, at("logged")) && <AgentTurn style={appear(t, at("logged"))}>{line("logged")}</AgentTurn>}
            </AgentColumn>
          </div>
          {split && (
            <div className="film-work f-grow-2-work">
              {matchOn && (
                <Pane cam="match" title="Matched to your goal" sub="Own an origination channel · Developing, target Proficient" style={appear(t, at("match"), at("later", 260))}>
                  <div className="f-grow-2-matches">
                    {MATCHES.map(({ icon: Icon, title, s, cam }, i) => (
                      <div
                        key={title}
                        className={`ck-m-match ${i === 0 && t >= at("priya") ? "f-grow-2-on" : ""}`}
                        data-cam={cam}
                        style={appear(t, at("match", 400 + i * 400))}
                      >
                        <span className="ck-theme-ic"><Icon className="ck-ico" aria-hidden="true" /></span><span><b>{title}</b>{s}</span>
                      </div>
                    ))}
                    <div className="ck-m-cal" data-cam="cal" style={appear(t, at("booked", 300))}>
                      <span className="day"><i>JAN</i><b>12</b></span>
                      <span><b>Mentor session · Priya Nair</b>Tue 12 Jan, 9:00 · reminder on Monday</span>
                    </div>
                  </div>
                </Pane>
              )}
              {tracking && (
                <Pane
                  cam="track"
                  title="Own an origination channel"
                  sub="Activities · tracked by the CraftArc Agent"
                  style={appear(t, at("later"))}
                  right={<span className="ck-pill-sm f-grow-2-pill"><StatusPill kind="ontrack">On track</StatusPill></span>}
                >
                  <div>
                    <div className="ck-prog-trk f-grow-2-bar"><i style={{ width: `${fill}%`, transition: "none" }} /></div>
                    <span className="f-grow-2-count">{updated ? "5 of 8" : "4 of 8"} activities done</span>
                  </div>
                  <div>
                    {acts.map((r) => (
                      <div key={r.a} className="ck-m-act" style={{ ...(r.at ? glow(t, r.at) : undefined), ...(r.a.startsWith("Five") ? appear(t, at("track", 600)) : undefined) }}>
                        {r.done ? <Check className="ck-ico" style={{ color: "var(--ck-above)" }} aria-hidden="true" /> : <Circle className="ck-ico" style={{ color: "var(--ck-line-2)" }} aria-hidden="true" />}
                        {r.a}<em>{r.w}</em>
                      </div>
                    ))}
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
