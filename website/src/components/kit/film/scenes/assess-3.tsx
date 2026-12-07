"use client";
// How it works · Assess step 3 as a product film: the CraftArc Agent gathers the evidence, on the evaluator's behalf.
// It opens on Lena Ortiz's contributor interview about Jordan Ellis. The agent asks, aloud, what she saw on the Harbor
// deal, and she answers in her own voice. Beside the conversation, "Evidence so far" tags each fact as it is heard:
// seen first-hand, heard from others, or opinion. Her point on board updates starts as opinion. The agent asks for the
// last time it happened and whether she was there, and the fact is tagged again as heard from others. Then the film
// moves to the evaluator, Morgan Hale: the agent has written the contributor interview file, every fact tagged, and
// suggests who to ask directly. The camera stays on the whole app while they talk, and moves in on the evidence panel
// and the file (ARC Visual System, section 10). Sample people, deals and wording, as in the step image
// (steps/AssessStep3Anim.tsx). The words on screen are the words spoken.
import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Check, FileText, Download, X } from "lucide-react";
import { SUBJECT, EVALUATOR } from "@/content/sampleProduct";
import { EvidenceTag, StatusPill } from "../../primitives";
import { FilmStage, FilmFrame, FilmBody, AgentColumn, WorkPanel, AgentTurn, YouTurn, Spoken, appear, shown, cues, orbAt } from "../FilmApp";
import { buildTimeline, type FilmScript } from "../film";
import script from "../scripts/assess-3.json";
import voice from "../scripts/assess-3.voice.json";

export const tl = buildTimeline(script as unknown as FilmScript, voice);
const { at, line } = cues(tl);

const FIRST = SUBJECT.name.split(" ")[0];
// Lena is a Principal on the Harbor deal team, as on the roster in Assess step 2.
const CONTRIBUTOR = { name: "Lena Ortiz", role: "Principal, New York", initial: "L" };
const C_FIRST = CONTRIBUTOR.name.split(" ")[0];

/** The move from Lena's interview to Morgan's screen: once the camera is back on the whole app, Lena's screen fades
 *  out to the page color and Morgan's fades in. */
const CUT_FROM = at("file", 1050);
const CUT_MID = at("file", 1300);
const CUT_TO = at("file", 1600);

type Kind = "seen" | "heard" | "opinion";
const Tag = ({ kind }: { kind: Kind }) => <span className="f-assess-3-tag"><EvidenceTag kind={kind} label /></span>;

/** A fact that just changed glows for a moment. */
function glow(t: number, from: number): CSSProperties | undefined {
  const p = (t - from) / 2000;
  if (p < 0 || p > 1) return undefined;
  const a = Math.sin(Math.PI * Math.min(1, p * 1.6));
  return { borderColor: `rgba(36, 93, 229, ${0.35 + 0.65 * a})`, boxShadow: `0 0 0 ${2 * a}px rgba(36, 93, 229, .18)` };
}

/** One fact in "Evidence so far": the competency, the fact and its tag. */
function Fact({ label, tag, style, children }: { label: string; tag: Kind; style?: CSSProperties; children: ReactNode }) {
  return (
    <div className="f-assess-3-fact" style={style}>
      <span><b>{label}</b><p>{children}</p></span>
      <Tag kind={tag} />
    </div>
  );
}

/* ---------------- Lena's contributor interview ---------------- */
function Interview({ t }: { t: number }) {
  const retagged = t >= at("retag", 500);
  return (
    <FilmFrame
      t={t}
      crumbs={["My Reviews", "Contributor interview"]}
      user={CONTRIBUTOR}
      title={`About ${SUBJECT.name}`}
      status={<StatusPill kind="progress">Interview in progress</StatusPill>}
    >
      <FilmBody>
        <AgentColumn t={t} width={560} side placeholder="Type or speak your answer…" live orb={orbAt(tl, t)}>
          <AgentTurn style={appear(t, 0)}>{line("welcome")}</AgentTurn>
          {shown(t, at("you1", 200)) && <YouTurn initial={CONTRIBUTOR.initial} style={appear(t, at("you1", 200))}><Spoken tl={tl} t={t} id="you1" /></YouTurn>}
          {shown(t, at("probe")) && <AgentTurn style={appear(t, at("probe"))}>{line("probe")}</AgentTurn>}
          {shown(t, at("you2", 200)) && <YouTurn initial={CONTRIBUTOR.initial} style={appear(t, at("you2", 200))}><Spoken tl={tl} t={t} id="you2" /></YouTurn>}
        </AgentColumn>
        <WorkPanel
          title="Evidence so far"
          right={<span className="ck-livetag" style={{ fontSize: 10, fontWeight: 400 }}><i />Tagged live</span>}
          style={{ background: "var(--ck-wash)" }}
        >
          <div className="f-assess-3-ev" data-cam="evidence">
            <div className="f-assess-3-key">
              <span>Each fact is tagged by its source</span>
              <Tag kind="seen" /><Tag kind="heard" /><Tag kind="opinion" />
            </div>
            <Fact label="Investment Judgment" tag="seen" style={appear(t, at("tag1", 600))}>Rebuilt the Harbor model overnight when the lender cut the debt.</Fact>
            <Fact label="Portfolio Value Creation" tag={retagged ? "heard" : "opinion"} style={{ ...appear(t, at("tag1", 1200)), ...glow(t, at("retag", 500)) }}>
              {retagged ? <>Cedar Q3 board pack went out the night before the meeting. <em>From Sam Patel.</em></> : <>&ldquo;Board updates are often late.&rdquo;</>}
            </Fact>
          </div>
        </WorkPanel>
      </FilmBody>
    </FilmFrame>
  );
}

/* ---------------- Morgan's contributor interview file ---------------- */
const ease = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
/** A document that scrolls itself by film time: from each stop's time it moves to the element marked
 *  data-stop="key" ("top" and "end" are the ends) over 900 ms. Offsets are measured once, when it first appears. */
function FilmDoc({ t, stops, width = 640, children }: { t: number; stops: [number, string][]; width?: number; children: ReactNode }) {
  const viewport = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [offsets, setOffsets] = useState<Record<string, number>>({ top: 0 });
  useLayoutEffect(() => {
    const vp = viewport.current, el = inner.current;
    if (!vp || !el) return;
    const max = Math.max(0, el.offsetHeight - vp.clientHeight + 24);
    const next: Record<string, number> = { top: 0, end: max };
    el.querySelectorAll<HTMLElement>("[data-stop]").forEach((m) => { next[m.dataset.stop!] = Math.min(max, Math.max(0, m.offsetTop - 6)); });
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
    <div className="ck-m-docview" ref={viewport} style={{ position: "relative", ...mask }}>
      <div ref={inner} style={{ position: "relative", maxWidth: width, margin: "0 auto", transform: `translateY(${-y}px)` }}>{children}</div>
    </div>
  );
}

/** A progress line with a check, as in the pilot. */
const Done = ({ style, children }: { style: CSSProperties; children: ReactNode }) => (
  <div className="ck-m-done" style={style}><Check className="ck-ico" aria-hidden="true" />{children}</div>
);

/** The contributor interview file the agent writes for the evaluator (from the step image, Assess step 3, scene 2). */
function InterviewFile() {
  const T = ({ kind }: { kind: Kind }) => <span className="ck-ev-sm"><EvidenceTag kind={kind} label /></span>;
  return (
    <>
      <div className="ck-m-dochead"><span>CraftArc</span><span>Contributor interview file</span><span>November 2026</span></div>
      <b className="ck-m-doctitle">Contributor Interview File</b>
      <span className="ck-m-docsub">{SUBJECT.name} · Principal · Annual review 2026</span>
      <dl className="ck-m-docmeta">
        <dt>Contributor</dt><dd>{CONTRIBUTOR.name}, Principal</dd>
        <dt>Relationship</dt><dd>Worked with {FIRST} most weeks on the Harbor and Cedar deals</dd>
        <dt>Standard</dt><dd>Your leadership model · Principal</dd>
      </dl>
      <span className="ck-m-dochd">Exposure summary</span>
      <ul className="ck-m-docul">
        <li><b>Harbor deal.</b> Alongside {FIRST} from diligence to signing, almost daily.</li>
        <li><b>Cedar deal.</b> Read the board packs after closing.</li>
        <li>Did not see origination or the banker meetings.</li>
      </ul>
      <div data-cam="evfile">
      <span className="ck-m-dochd" data-stop="evidence">Evidence by competency</span>
      <span className="ck-m-comph">Investment Judgment<span>Target Proficient · exposure deep</span></span>
      <div className="ck-m-evline"><T kind="seen" /><span><i>Harbor deal.</i> When the lender cut the debt a week before signing, {FIRST} rebuilt the model overnight and repriced the deal.</span></div>
      <div className="ck-m-evline"><T kind="seen" /><span><i>Harbor deal.</i> He tested the lender&rsquo;s terms against three downside cases before he pushed back.</span></div>
      <span className="ck-m-prov">{C_FIRST}&rsquo;s provisional view: <b>Proficient</b></span>
      <span className="ck-m-comph">Portfolio Value Creation<span>Target Proficient · exposure light</span></span>
      <div className="ck-m-evline"><T kind="heard" /><span><i>Cedar deal.</i> The Q3 board pack went out the night before the meeting, so the CFO had no time to review it. {C_FIRST} heard this from Sam Patel.</span></div>
      <span className="ck-m-prov">{C_FIRST}&rsquo;s provisional view: <b>Not enough evidence</b></span>
      </div>
      <span className="ck-m-comph" style={{ marginBottom: 8 }}>Origination &amp; Relationships<span>Not seen by {C_FIRST}</span></span>
      <span className="ck-m-dochd">Development areas noted</span>
      <ul className="ck-m-docul">
        <li><b>Send board updates earlier.</b> {C_FIRST} raised it unprompted and gave one example, heard from others.</li>
      </ul>
      <span className="ck-m-dochd">Suggested contributors</span>
      <ul className="ck-m-docul">
        <li><b>Ravi Menon</b>, who saw the banker meetings.</li>
        <li><b>Sam Patel</b>, to confirm the Cedar board pack first-hand.</li>
      </ul>
      <div className="ck-m-docfoot">Confidential · for the evaluator only. No final writeup names {C_FIRST}.</div>
    </>
  );
}

function FileScreen({ t }: { t: number }) {
  return (
    <FilmFrame
      t={t}
      crumbs={["My People", "Contributor interviews"]}
      user={{ name: EVALUATOR.name, role: EVALUATOR.role, initial: EVALUATOR.initial }}
      title={`Contributor interviews · ${SUBJECT.name}`}
      tabs={[{ label: CONTRIBUTOR.name, on: true }, { label: "Sam Patel" }, { label: "Mia Chen" }]}
      status={<StatusPill kind="progress">In progress</StatusPill>}
    >
      <FilmBody>
        <AgentColumn t={t} width={400} side placeholder="Ask anything…" live orb={orbAt(tl, t)}>
          <Done style={appear(t, at("file", 1800))}>Read the 14-minute interview</Done>
          <Done style={appear(t, at("file", 2150))}>Tagged each fact by source</Done>
          <Done style={appear(t, at("file", 2500))}>Mapped it to your leadership model</Done>
          {shown(t, at("summary")) && <AgentTurn style={appear(t, at("summary"))}>{line("summary")}</AgentTurn>}
        </AgentColumn>
        <div className="film-work">
          <div className="ck-m-panel" style={{ gridTemplateRows: "auto minmax(0,1fr)" }}>
            <div className="ck-m-dochd-bar">Contributor interview file · {CONTRIBUTOR.name}<span><FileText className="ck-ico" aria-hidden="true" /><Download className="ck-ico" aria-hidden="true" /><X className="ck-ico" aria-hidden="true" /></span></div>
            <FilmDoc t={t} stops={[[0, "top"], [at("doc", 300), "evidence"]]}>
              <div className="f-assess-3-file"><InterviewFile /></div>
            </FilmDoc>
          </div>
        </div>
      </FilmBody>
    </FilmFrame>
  );
}

export default function Scene({ t }: { t: number }) {
  const out = Math.min(1, Math.max(0, (t - CUT_FROM) / (CUT_MID - CUT_FROM)));
  const into = Math.min(1, Math.max(0, (t - CUT_MID) / (CUT_TO - CUT_MID)));
  const layer: CSSProperties = { position: "absolute", inset: 12 };
  return (
    <FilmStage tl={tl} t={t}>
      {t < CUT_MID && <div style={{ ...layer, opacity: 1 - out }}><Interview t={t} /></div>}
      {t >= CUT_MID && <div style={{ ...layer, opacity: into }}><FileScreen t={t} /></div>}
    </FilmStage>
  );
}
