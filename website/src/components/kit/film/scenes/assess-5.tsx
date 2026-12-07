"use client";
// How it works · Assess step 5 as a product film: two versions of the same assessment. It opens on the evaluator's
// Eval.coordinator feedback screen, with the Executive Committee writeup for Jordan Ellis drafted. The CraftArc Agent
// asks, aloud, what Morgan Hale wants to sharpen. Morgan asks about the board pack point and last year's feedback, and
// the agent, as a sounding board, answers from past feedback and the evidence. Morgan asks for the note to Jordan, and
// the two versions open side by side, with the same points highlighted in both: frank for the Executive Committee,
// written for Jordan the way he likes feedback, with the substance kept. Morgan approves both with a quick reply:
// people make every call. The camera stays on the whole app while they talk, and moves in on the two versions, the
// quick replies and the approvals (ARC Visual System, section 10). Sample people, deals and wording, as in the step
// image (steps/AssessStep45Anim.tsx, step 5, and steps/ReviewDocs.tsx). The words on screen are the words spoken.
import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Check } from "lucide-react";
import { SUBJECT, EVALUATOR } from "@/content/sampleProduct";
import { StatusPill } from "../../primitives";
import { EcWriteup, NoteToSubject } from "../../steps/ReviewDocs";
import { FilmStage, FilmFrame, FilmBody, AgentColumn, AgentTurn, YouTurn, Spoken, appear, shown, cues, orbAt } from "../FilmApp";
import { buildTimeline, type FilmScript } from "../film";
import script from "../scripts/assess-5.json";
import voice from "../scripts/assess-5.voice.json";

export const tl = buildTimeline(script as unknown as FilmScript, voice);
const { at, line, vStart, vEnd } = cues(tl);

const FIRST = SUBJECT.name.split(" ")[0];
/** The panel splits into the two versions, and the note is drafted a moment later. */
const SPLIT = at("split", 700);
const NOTE_AT = at("split", 2000);
/** The height the quick replies take above the composer, in the kit's step-image pixels (as in the pilot). */
const TRAY_H = 44;

const ease = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
/** A document that scrolls itself by film time: from each stop's time it moves to the element marked
 *  data-stop="key" ("top" and "end" are the ends) over 900 ms. Offsets are measured once, when it first appears.
 *  Each part of the page is also a camera target, "<cam>-<key>": "<cam>-top" from the top to the first stop, then
 *  each data-stop part down to the next. `glow` lights a part softly while it is talked about: [key, from, until]. */
function FilmDoc({ t, cam, stops = [], glow = [], width = 640, style, children }: {
  t: number; cam: string; stops?: [number, string][]; glow?: [string, number, number][]; width?: number; style?: CSSProperties; children: ReactNode;
}) {
  const viewport = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [offsets, setOffsets] = useState<Record<string, number>>({ top: 0 });
  const [parts, setParts] = useState<{ key: string; top: number; h: number }[]>([]);
  useLayoutEffect(() => {
    const vp = viewport.current, el = inner.current;
    if (!vp || !el) return;
    const max = Math.max(0, el.offsetHeight - vp.clientHeight + 24);
    const next: Record<string, number> = { top: 0, end: max };
    const marks = [...el.querySelectorAll<HTMLElement>("[data-stop]")];
    marks.forEach((m) => { next[m.dataset.stop!] = Math.min(max, Math.max(0, m.offsetTop - 6)); });
    const tops = [0, ...marks.map((m) => m.offsetTop), el.offsetHeight];
    setParts(["top", ...marks.map((m) => m.dataset.stop!)].map((key, i) => ({ key, top: tops[i], h: tops[i + 1] - tops[i] - 4 })));
    setOffsets(next);
  }, []);
  let y = 0;
  stops.forEach(([from, key], i) => {
    if (t < from) return;
    const until = stops[i + 1]?.[0] ?? Infinity;
    const p = Math.min(1, (Math.min(t, until) - from) / 900);
    y += ((offsets[key] ?? 0) - y) * ease(p);
  });
  const mask = y > 1 ? { WebkitMaskImage: "linear-gradient(to bottom, transparent 0, #000 14px)", maskImage: "linear-gradient(to bottom, transparent 0, #000 14px)" } : undefined;
  return (
    <div className="ck-m-docview" ref={viewport} style={{ ...mask, ...style }}>
      <div ref={inner} style={{ position: "relative", maxWidth: width, margin: "0 auto", transform: `translateY(${-y}px)` }}>
        {children}
        {parts.map((pt) => {
          const g = glow.find(([k]) => k === pt.key);
          const o = g ? Math.min(1, Math.max(0, (t - g[1]) / 400), Math.max(0, (g[2] - t) / 400)) : 0;
          return <div key={pt.key} data-cam={`${cam}-${pt.key}`} aria-hidden="true" className="f-assess-5-sec" style={{ top: pt.top, height: pt.h, opacity: o }} />;
        })}
      </div>
    </div>
  );
}

/** The approval on a version's header, once Morgan approves both. */
function Stamp({ t, released }: { t: number; released?: boolean }) {
  return (
    <span className="ck-m-approved" style={appear(t, at("approved", 400))}>
      <Check className="ck-ico" aria-hidden="true" />Approved{released && t >= at("approved", 1500) ? " · released" : ""}
    </span>
  );
}

export default function Scene({ t }: { t: number }) {
  const split = t >= SPLIT;
  const approved = t >= at("approved", 400);
  const marks = t >= at("marks", 2500) ? [1, 2] : t >= at("marks", 600) ? [1] : [];
  // The quick replies stay open while Morgan answers, and "Approve both" lights up as she says it. The orb rises to
  // make room while they are open, as in the pilot.
  const repliesUntil = vEnd("you3") + 300;
  const lift = Math.min(1, Math.max(0, (t - at("replies")) / 380), Math.max(0, (repliesUntil + 260 - t) / 260));
  const turns = (
    <>
      <AgentTurn style={appear(t, 0)}>{line("open")}</AgentTurn>
      {shown(t, at("you1", 200)) && <YouTurn initial={EVALUATOR.initial} style={appear(t, at("you1", 200))}><Spoken tl={tl} t={t} id="you1" /></YouTurn>}
      {shown(t, at("past")) && <AgentTurn style={appear(t, at("past"))}>{line("past")}</AgentTurn>}
      {shown(t, at("you2", 200)) && <YouTurn initial={EVALUATOR.initial} style={appear(t, at("you2", 200))}><Spoken tl={tl} t={t} id="you2" /></YouTurn>}
      {shown(t, at("two")) && <AgentTurn style={appear(t, at("two"))}>{line("two")}</AgentTurn>}
      {shown(t, at("you3", 200)) && <YouTurn cam="you3" initial={EVALUATOR.initial} style={appear(t, at("you3", 200))}><Spoken tl={tl} t={t} id="you3" /></YouTurn>}
    </>
  );
  return (
    <FilmStage tl={tl} t={t}>
      <FilmFrame
        t={t}
        crumbs={["My People", "Eval.coordinator feedback"]}
        user={{ name: EVALUATOR.name, role: EVALUATOR.role, initial: EVALUATOR.initial }}
        title={`Eval.coordinator feedback · ${SUBJECT.name}`}
        tabs={[{ label: "Executive Committee writeup", on: true }, { label: `Note to ${FIRST}`, on: split }, { label: "Scorecard" }]}
        status={<span data-cam="status">{approved ? <StatusPill kind="done" icon>Approved</StatusPill> : <StatusPill kind="progress">In progress</StatusPill>}</span>}
      >
        <FilmBody>
          <AgentColumn
            t={t}
            width={380}
            side
            placeholder="Ask anything…"
            live
            orb={orbAt(tl, t, [[SPLIT, NOTE_AT]])}
            orbStyle={{ paddingBottom: 12 + TRAY_H * lift }}
            replies={{ options: ["Approve both", "Edit first"], picked: t >= vStart("you3") + 300 ? 0 : undefined, style: appear(t, at("replies"), repliesUntil) }}
          >
            {turns}
          </AgentColumn>
          <div className="film-work" data-cam="docs">
            {!split ? (
              <div className="ck-m-panel" style={{ gridTemplateRows: "auto minmax(0,1fr)" }}>
                <div className="ck-m-twohead f-assess-5-head"><span><b>Executive Committee writeup</b></span></div>
                <FilmDoc t={t} cam="ec" glow={[["dev", at("you1", 900), SPLIT]]}><EcWriteup /></FilmDoc>
              </div>
            ) : (
              <div className="ck-m-panel f-assess-5-two" style={{ gridTemplateRows: "auto minmax(0,1fr)", ...appear(t, SPLIT, Infinity, 300) }}>
                <div className="ck-m-tonebar f-assess-5-tone"><i aria-hidden="true" />The same points, two tones: frank for the Executive Committee, written for {FIRST}, with the substance kept.</div>
                <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr) minmax(0,1fr)", gridTemplateRows: "minmax(0,1fr)", minHeight: 0 }}>
                  <div style={{ display: "grid", gridTemplateRows: "auto minmax(0,1fr)", minHeight: 0, borderRight: "1px solid var(--ck-line)" }}>
                    <div className="ck-m-twohead f-assess-5-head" data-cam="heads"><span><b>Executive Committee writeup</b></span><Stamp t={t} /></div>
                    <FilmDoc t={t} cam="ec" stops={[[SPLIT, "top"], [at("marks", 300), "ij"], [at("marks", 2200), "dev"]]}><EcWriteup on={marks} /></FilmDoc>
                  </div>
                  <div style={{ display: "grid", gridTemplateRows: "auto minmax(0,1fr)", minHeight: 0 }}>
                    <div className="ck-m-twohead f-assess-5-head" data-cam="heads"><span><b>Note to {FIRST}</b></span><Stamp t={t} released /></div>
                    {t < NOTE_AT ? (
                      <div className="ck-m-loader f-assess-5-loader">
                        <span className="ck-spin" />
                        <b>Drafting the note to {FIRST}</b>
                        <span className="ck-skels" aria-hidden="true">{[92, 100, 78, 96, 64, 88].map((w, i) => <i key={i} className="ck-skel" style={{ width: `${w}%` }} />)}</span>
                      </div>
                    ) : (
                      <FilmDoc t={t} cam="note" style={appear(t, NOTE_AT, Infinity, 450)} stops={[[NOTE_AT, "top"], [at("marks", 2200), "dev"]]}><NoteToSubject on={marks} /></FilmDoc>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </FilmBody>
      </FilmFrame>
    </FilmStage>
  );
}
