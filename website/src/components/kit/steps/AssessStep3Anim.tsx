"use client";
// How it works · Assess step 3, animated (Dash, 30 Nov 2026), on the tool's contributor interview, modeled on the sample
// interview Dash sent (25 Nov 2026). Scene 1: the CraftArc Agent interviews a colleague. It reflects each answer back,
// asks for a specific instance, checks whether the colleague saw it or heard it, and accepts "outside what I saw". Each
// fact is tagged as it is heard. Scene 2: the contributor interview file the agent writes for the evaluator: exposure,
// evidence by competency with every fact tagged, the contributor's provisional view, development areas, a quote,
// themes and who else to ask. Sample people, deals and wording. No client wording.
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { SUBJECT, EVALUATOR } from "@/content/sampleProduct";
import { StepFrame, stepHeading } from "../parts";
import { EvidenceTag, StatusPill } from "../primitives";
import { useLoopClock } from "../useLoopClock";
import { SceneDots } from "./anim";
import { AppShell, AgentPane, Bubble, YouSay, DoneNote } from "./AppShell";

const FIRST = SUBJECT.name.split(" ")[0];
const CONTRIBUTOR = { name: "Lena Ortiz", role: "Vice President, New York", initial: "L" };
const C_FIRST = CONTRIBUTOR.name.split(" ")[0];

const MS = [13600, 14400];
const PERIOD = MS[0] + MS[1];

type Kind = "seen" | "heard" | "opinion";
function Tag({ kind }: { kind: Kind }) {
  return <span className="ck-ev-sm"><EvidenceTag kind={kind} label /></span>;
}

/* ---------------- Scene 1: the interview, with each fact tagged as it is heard ---------------- */
function EvRow({ on, flash, label, tag, children }: { on: boolean; flash?: boolean; label: string; tag: ReactNode; children: ReactNode }) {
  return (
    <div className={`ck-m-evrow ${flash ? "ck-flash" : ""}`} style={{ opacity: on ? 1 : 0, transform: on ? "none" : "translateY(5px)" }}>
      <span className="ck-m-evrow-h">{label}</span>
      <p>{children}</p>
      {tag}
    </div>
  );
}

function Interview({ t }: { t: number }) {
  const probed = t >= 8300;
  return (
    <AppShell
      crumbs={["My Reviews", "Contributor interview"]}
      user={{ name: CONTRIBUTOR.name, role: CONTRIBUTOR.role, initial: CONTRIBUTOR.initial }}
      title={`About ${SUBJECT.name}`}
      status={<StatusPill kind="progress">Interview in progress</StatusPill>}
    >
      <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr) 216px", gridTemplateRows: "minmax(0,1fr)", height: "100%" }}>
        <AgentPane placeholder="Type or speak your answer…">
          <Bubble>Thanks for joining, {C_FIRST}. This is about {SUBJECT.name}, for the annual review. The final writeup won&rsquo;t name you, and if something is outside what you saw, just say so. What did you see {FIRST} do on the Harbor deal?</Bubble>
          {t >= 1700 && <YouSay mode="Text">{FIRST} ran the model and the lender process. When the lender cut the leverage a week before signing, he rebuilt the model overnight and repriced. His board updates are often late, though.</YouSay>}
          {t >= 3600 && <Bubble>He rebuilt the model overnight and repriced when the lender cut the leverage. Tell me about the last time a board update was late.</Bubble>}
          {t >= 5100 && <YouSay mode="Text">The Q3 pack for the Cedar deal. It went out the night before the board meeting, so the CFO had no time to review it.</YouSay>}
          {t >= 6500 && <Bubble>Were you there, or did you hear about it?</Bubble>}
          {t >= 7500 && <YouSay>I heard it from Sam Patel. I wasn&rsquo;t there.</YouSay>}
          {t >= 9000 && <Bubble>Thanks. What did you see of {FIRST}&rsquo;s origination work with bankers?</Bubble>}
          {t >= 10200 && <YouSay>That&rsquo;s outside what I saw.</YouSay>}
          {t >= 11100 && <Bubble>Understood. I&rsquo;ll suggest someone who saw it.</Bubble>}
        </AgentPane>
        <div className="ck-m-panel" style={{ gridTemplateRows: "auto minmax(0,1fr)", background: "var(--ck-wash)" }}>
          <div className="ck-m-panel-h" style={{ background: "#fff" }}><span>Evidence so far</span><span className="ck-livetag" style={{ fontSize: 9, fontWeight: 400 }}><i />Tagged live</span></div>
          <div className="ck-m-panel-b" style={{ display: "grid", gap: 5, alignContent: "start", padding: "7px 9px" }}>
            <EvRow on={t >= 2500} label="Investment Judgment" tag={<Tag kind="seen" />}>Rebuilt the Harbor model overnight.</EvRow>
            <EvRow on={t >= 2900} flash={probed && t < 10000} label="Portfolio Value Creation" tag={<Tag kind={probed ? "heard" : "opinion"} />}>
              {probed ? <>Cedar Q3 pack sent late. <em>From Sam.</em></> : <>&ldquo;Board updates are often late.&rdquo;</>}
            </EvRow>
            <EvRow on={t >= 10800} label="Origination & Relationships" tag={<span className="ck-m-notseen">Not seen</span>}>
              Outside what {C_FIRST} saw.
            </EvRow>
          </div>
        </div>
      </div>
    </AppShell>
  );
}

/* ---------------- Scene 2: the contributor interview file ---------------- */
// Where the document stops as it scrolls (the top, the evidence, the end), from this many ms into the scene.
const STOPS: [number, string][] = [[0, "top"], [3400, "evidence"], [8200, "end"]];

function InterviewFile({ local }: { local: number }) {
  const viewport = useRef<HTMLDivElement>(null);
  const marks = useRef<Record<string, HTMLElement | null>>({});
  const [offsets, setOffsets] = useState<Record<string, number>>({});
  useLayoutEffect(() => {
    const vp = viewport.current;
    if (!vp) return;
    const inner = vp.firstElementChild as HTMLElement | null;
    const max = Math.max(0, (inner?.offsetHeight ?? 0) - vp.clientHeight + 20);
    const next: Record<string, number> = { top: 0, end: max };
    for (const [key, el] of Object.entries(marks.current)) if (el) next[key] = Math.min(max, Math.max(0, el.offsetTop - 4));
    setOffsets(next);
  }, []);
  const stop = [...STOPS].reverse().find(([at]) => local >= at)?.[1] ?? "top";
  const y = offsets[stop] ?? 0;
  const mark = (key: string) => (el: HTMLElement | null) => { marks.current[key] = el; };
  return (
    <AppShell
      crumbs={["My People", "Contributor interviews"]}
      user={{ name: EVALUATOR.name, role: EVALUATOR.role, initial: EVALUATOR.initial }}
      title="Contributor interviews"
      tabs={[{ label: CONTRIBUTOR.name, on: true }, { label: "Sam Patel" }, { label: "Mia Chen" }]}
      tight
    >
      <div style={{ display: "grid", gridTemplateColumns: "186px minmax(0,1fr)", gridTemplateRows: "minmax(0,1fr)", height: "100%" }}>
        <AgentPane placeholder="Ask anything…" top>
          {local >= 200 && <DoneNote>Read the 14-minute interview</DoneNote>}
          {local >= 700 && <DoneNote>Tagged each fact by source</DoneNote>}
          {local >= 1200 && <DoneNote>Mapped it to your leadership model</DoneNote>}
          {local >= 1900 && <Bubble>{C_FIRST} saw the Harbor deal first-hand. Her point on board updates is heard from others, so I suggest you ask Sam directly.</Bubble>}
        </AgentPane>
        <div className="ck-m-docview" ref={viewport} style={y > 0 ? { WebkitMaskImage: "linear-gradient(to bottom, transparent 0, #000 12px)", maskImage: "linear-gradient(to bottom, transparent 0, #000 12px)" } : undefined}>
          <div style={{ position: "relative", transform: `translateY(${-y}px)`, transition: "transform .9s ease" }}>
            <div className="ck-m-dochead"><span>CraftArc</span><span>Contributor interview file</span><span>November 2026</span></div>
            <b className="ck-m-doctitle">Contributor Interview File</b>
            <span className="ck-m-docsub">{SUBJECT.name} · Principal · Annual review 2026</span>
            <dl className="ck-m-docmeta">
              <dt>Contributor</dt><dd>{CONTRIBUTOR.name}, Vice President</dd>
              <dt>Relationship</dt><dd>Worked with {FIRST} most weeks on the Harbor and Cedar deals</dd>
              <dt>Standard</dt><dd>Your leadership model · Principal</dd>
            </dl>
            <span className="ck-m-dochd">Exposure summary</span>
            <ul className="ck-m-docul">
              <li><b>Harbor deal.</b> Alongside {FIRST} from diligence to signing, almost daily.</li>
              <li><b>Cedar deal.</b> Read the board packs after closing.</li>
              <li>Did not see origination or the banker meetings.</li>
            </ul>
            <span className="ck-m-dochd" ref={mark("evidence")}>Evidence by competency</span>
            <span className="ck-m-comph">Investment Judgment<span>Target Proficient · exposure deep</span></span>
            <div className="ck-m-evline"><Tag kind="seen" /><span><i>Harbor deal.</i> When the lender cut the leverage a week before signing, {FIRST} rebuilt the model overnight and repriced the deal.</span></div>
            <div className="ck-m-evline"><Tag kind="seen" /><span><i>Harbor deal.</i> He tested the lender&rsquo;s terms against three downside cases before he pushed back.</span></div>
            <span className="ck-m-prov">{C_FIRST}&rsquo;s provisional view: <b>Proficient</b></span>
            <span className="ck-m-comph">Portfolio Value Creation<span>Target Proficient · exposure light</span></span>
            <div className="ck-m-evline"><Tag kind="heard" /><span><i>Cedar deal.</i> The Q3 board pack went out the night before the meeting, so the CFO had no time to review it. {C_FIRST} heard this from Sam Patel.</span></div>
            <span className="ck-m-prov">{C_FIRST}&rsquo;s provisional view: <b>Not enough evidence</b></span>
            <span className="ck-m-comph" style={{ marginBottom: 8 }}>Origination &amp; Relationships<span>Not seen by {C_FIRST}</span></span>
            <span className="ck-m-dochd" ref={mark("development")}>Development areas noted</span>
            <ul className="ck-m-docul">
              <li><b>Send board updates earlier.</b> {C_FIRST} raised it unprompted and gave one example, heard from others.</li>
            </ul>
            <span className="ck-m-dochd">Notable quote</span>
            <div className="ck-m-docq">&ldquo;He rebuilt the model overnight, and the price held.&rdquo;<span>{C_FIRST} on the Harbor deal, seen first-hand</span></div>
            <span className="ck-m-dochd">Themes for the evaluator</span>
            <ul className="ck-m-docul">
              <li>Clear calls under pressure on live deals. Slower on routine reporting.</li>
            </ul>
            <span className="ck-m-dochd">Suggested contributors</span>
            <ul className="ck-m-docul">
              <li><b>Ravi Menon</b>, who saw the banker meetings.</li>
              <li><b>Sam Patel</b>, to confirm the Cedar board pack first-hand.</li>
            </ul>
            <div className="ck-m-docfoot">Confidential · for the evaluator only. No final writeup names {C_FIRST}.</div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}

export function AssessStep3() {
  const { ref, t } = useLoopClock(PERIOD, MS[0] + 4600);
  const scene = t < MS[0] ? 0 : 1;
  const local = scene === 0 ? t : t - MS[0];
  return (
    <div ref={ref} style={{ width: "100%", height: "100%" }}>
      <StepFrame heading={stepHeading("Assess", 3)} dots={<SceneDots count={2} active={scene} />}>
        <div style={{ height: 302 }}>
          {scene === 0 ? <Interview t={local} /> : <InterviewFile key="file" local={local} />}
        </div>
      </StepFrame>
    </div>
  );
}
