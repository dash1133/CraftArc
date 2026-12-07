"use client";
// How it works · Assess step 4 as a product film: the CraftArc Agent does the heavy lifting of synthesis. It opens on
// the evaluator's Eval.coordinator feedback screen for Jordan Ellis. The agent says, aloud, that five contributor
// interviews are in, and that it will read everything first and draft the Executive Committee writeup in the
// evaluator's voice. Morgan Hale tells it to go ahead. The agent reads every input, one line at a time (the
// self-review, last year's feedback, the interviews, the leadership model, the knowledge base, where colleagues agree
// and differ), while the writeup's panel shows the draft in progress. The full writeup appears. Morgan asks where the
// interviews agree and where they differ, and the agent answers. The camera stays on the whole app while they talk,
// and moves in on the reading list and the writeup (ARC Visual System, section 10). Sample people, deals and wording,
// as in the step image (steps/AssessStep45Anim.tsx, step 4). The words on screen are the words spoken.
import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Check, FileText, Download, X } from "lucide-react";
import { SUBJECT, EVALUATOR } from "@/content/sampleProduct";
import { StatusPill } from "../../primitives";
import { EcWriteup } from "../../steps/ReviewDocs";
import { FilmStage, FilmFrame, FilmBody, AgentColumn, AgentTurn, YouTurn, Spoken, appear, shown, cues, orbAt } from "../FilmApp";
import { buildTimeline, type FilmScript } from "../film";
import script from "../scripts/assess-4.json";
import voice from "../scripts/assess-4.voice.json";

export const tl = buildTimeline(script as unknown as FilmScript, voice);
const { at, line } = cues(tl);

const FIRST = SUBJECT.name.split(" ")[0];
/** What the agent reads first, as in the step image. */
const READS: [string, string?][] = [
  [`${FIRST}’s self-review`],
  ["Last year’s feedback"],
  ["5 contributor interviews", "15 facts"],
  ["Leadership model", "Principal"],
  ["Knowledge base", "4 documents"],
  ["Where colleagues agree and differ"],
  ["Every input weighed the same way"],
];
const READ_AT = (i: number) => at("read", 500 + i * 620);
const READ_MS = 460;
/** The draft appears a moment into the "draft" beat, once the loader has said it is writing. */
const DOC_AT = at("draft", 900);

const ease = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
/** A document that scrolls itself by film time: from each stop's time it moves to the element marked
 *  data-stop="key" ("top" and "end" are the ends) over 900 ms. Offsets are measured once, when it first appears.
 *  Each part of the page is also a camera target, "sec-<key>": "sec-top" from the top to the first stop, then each
 *  data-stop part down to the next, so the camera can move in on the part the conversation is about. `glow` lights a
 *  part softly while the camera is on it: [key, from, until]. */
function FilmDoc({ t, stops = [], glow = [], width = 640, style, children }: {
  t: number; stops?: [number, string][]; glow?: [string, number, number][]; width?: number; style?: CSSProperties; children: ReactNode;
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
          return (
            <div key={pt.key} data-cam={`sec-${pt.key}`} aria-hidden="true" className="f-assess-4-sec"
              style={{ top: pt.top, height: pt.h, opacity: o }} />
          );
        })}
      </div>
    </div>
  );
}

export default function Scene({ t }: { t: number }) {
  const reading = READS.findIndex((_, i) => t < READ_AT(i) + READ_MS);
  return (
    <FilmStage tl={tl} t={t}>
      <FilmFrame
        t={t}
        crumbs={["My People", "Eval.coordinator feedback"]}
        user={{ name: EVALUATOR.name, role: EVALUATOR.role, initial: EVALUATOR.initial }}
        title={`Eval.coordinator feedback · ${SUBJECT.name}`}
        tabs={[{ label: "Executive Committee writeup", on: true }, { label: `Note to ${FIRST}` }, { label: "Scorecard" }]}
        status={<StatusPill kind="progress">In progress</StatusPill>}
      >
        <FilmBody>
          <AgentColumn t={t} width={420} side placeholder="Ask anything…" live orb={orbAt(tl, t, [[at("read"), DOC_AT]])}>
            <AgentTurn style={appear(t, 0)}>{line("ready")}</AgentTurn>
            {shown(t, at("you1", 200)) && <YouTurn initial={EVALUATOR.initial} style={appear(t, at("you1", 200))}><Spoken tl={tl} t={t} id="you1" /></YouTurn>}
            {shown(t, at("read")) && (
              <div className="ck-m-check f-assess-4-check" data-cam="check" style={appear(t, at("read"))}>
                <span className="ck-m-check-h">Reading everything first</span>
                {READS.map(([label, note], i) => {
                  const on = t >= READ_AT(i);
                  const done = t >= READ_AT(i) + READ_MS;
                  return (
                    <span key={label} className="ck-m-check-row" style={{ opacity: on ? 1 : 0.3 }}>
                      {done ? <Check className="ck-ico" aria-hidden="true" /> : <span className="ck-spin ck-spin-sm" style={on ? undefined : { animation: "none" }} />}
                      <span>{label}{note && <em> · {note}</em>}</span>
                    </span>
                  );
                })}
              </div>
            )}
            {shown(t, DOC_AT) && (
              <div className="ck-m-done" style={appear(t, DOC_AT)}><Check className="ck-ico" aria-hidden="true" />Drafted the Executive Committee writeup</div>
            )}
            {shown(t, at("you2", 200)) && <YouTurn initial={EVALUATOR.initial} style={appear(t, at("you2", 200))}><Spoken tl={tl} t={t} id="you2" /></YouTurn>}
            {shown(t, at("agree")) && <AgentTurn style={appear(t, at("agree"))}>{line("agree")}</AgentTurn>}
          </AgentColumn>
          <div className="film-work">
            <div className="ck-m-panel" style={{ gridTemplateRows: "auto minmax(0,1fr)", position: "relative" }}>
              {/* the top of the page, where the draft appears: a camera target that is there before the draft is */}
              <div data-cam="pagetop" aria-hidden="true" style={{ position: "absolute", top: 28, left: "50%", width: 640, height: 300, transform: "translateX(-50%)", pointerEvents: "none" }} />
              <div className="ck-m-dochd-bar">Executive Committee writeup<span><FileText className="ck-ico" aria-hidden="true" /><Download className="ck-ico" aria-hidden="true" /><X className="ck-ico" aria-hidden="true" /></span></div>
              {t < at("read") ? (
                <div className="ck-m-loader f-assess-4-empty"><FileText className="ck-ico" aria-hidden="true" /><span className="sub">No draft yet</span></div>
              ) : t < DOC_AT ? (
                <div className="ck-m-loader f-assess-4-loader" style={appear(t, at("read"))}>
                  <span className="ck-spin" />
                  <b>Drafting the Executive Committee writeup</b>
                  <span className="sub">{reading >= 0 ? `Reading ${READS[reading][0]}…` : "Writing in your voice…"}</span>
                  <span className="ck-skels" aria-hidden="true">{[92, 100, 78, 96, 64, 88].map((w, i) => <i key={i} className="ck-skel" style={{ width: `${w}%` }} />)}</span>
                </div>
              ) : (
                <FilmDoc
                  t={t}
                  style={appear(t, DOC_AT, Infinity, 500)}
                  glow={[["ij", at("harbor", 600), at("people", 200)], ["pl", at("people", 600), at("end", 200)]]}
                >
                  <EcWriteup />
                </FilmDoc>
              )}
            </div>
          </div>
        </FilmBody>
      </FilmFrame>
    </FilmStage>
  );
}
