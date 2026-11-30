"use client";
// How it works · Assess steps 4 and 5, animated (Dash, 30 Nov 2026), on the tool's "Evaluation coordinator feedback"
// screen. Step 4: the CraftArc Agent reads everything first (the self-review, last year's feedback, every contributor
// interview, the leadership model and the knowledge base), drafts, and the full Executive Committee writeup appears.
// Step 5: the two versions side by side, with the same points highlighted, so the change of tone shows: frank for the
// committee, written for the person, with the substance kept. Sample people and wording, modeled on Dash's sample.
import { FileText, Download, X, Check } from "lucide-react";
import { SUBJECT, EVALUATOR } from "@/content/sampleProduct";
import { StepFrame, stepHeading } from "../parts";
import { useLoopClock } from "../useLoopClock";
import { AppShell, AgentPane, Bubble } from "./AppShell";
import { ScrollDoc } from "./ScrollDoc";
import { EcWriteup, NoteToSubject } from "./ReviewDocs";

const FIRST = SUBJECT.name.split(" ")[0];
const TABS = (on: string[]) => [
  { label: "Executive Committee writeup", on: on.includes("ec") },
  { label: `Note to ${FIRST}`, on: on.includes("note") },
  { label: "Scorecard", on: false },
];
const SHELL = {
  crumbs: ["My People", "Eval.coordinator feedback"],
  user: { name: EVALUATOR.name, role: EVALUATOR.role, initial: EVALUATOR.initial },
  title: "Eval.coordinator feedback",
  tight: true,
};

/* ---------------- Step 4: read everything, then draft ---------------- */
const S4_PERIOD = 18000;
const READS: [string, string?][] = [
  [`${FIRST}’s self-review`],
  ["Last year’s feedback"],
  ["5 contributor interviews", "15 facts"],
  ["Leadership model", "Principal"],
  ["Knowledge base", "4 documents"],
  ["Where colleagues agree and differ"],
  ["Every input weighed the same way"],
];
const READ_AT = (i: number) => 500 + i * 640;
const READ_MS = 460;
const DOC_AT = 5900;

export function AssessStep4() {
  const { ref, t } = useLoopClock(S4_PERIOD, 10600);
  const reading = READS.findIndex((_, i) => t < READ_AT(i) + READ_MS);
  return (
    <div ref={ref} style={{ width: "100%", height: "100%" }}>
      <StepFrame heading={stepHeading("Assess", 4)}>
        <div style={{ height: 302 }}>
          <AppShell {...SHELL} tabs={TABS(["ec"])}>
            <div style={{ display: "grid", gridTemplateColumns: "206px minmax(0,1fr)", gridTemplateRows: "minmax(0,1fr)", height: "100%" }}>
              <AgentPane placeholder="Ask anything…" top>
                <div className="ck-m-check">
                  <span className="ck-m-check-h">Reading everything first</span>
                  {READS.map(([label, note], i) => {
                    const shown = t >= READ_AT(i);
                    const done = t >= READ_AT(i) + READ_MS;
                    return (
                      <span key={label} className="ck-m-check-row" style={{ opacity: shown ? 1 : 0.25 }}>
                        {done ? <Check className="ck-ico" aria-hidden="true" /> : <span className="ck-spin ck-spin-sm" style={shown ? undefined : { animation: "none" }} />}
                        <span>{label}{note && <em> · {note}</em>}</span>
                      </span>
                    );
                  })}
                </div>
                {t >= DOC_AT - 300 && <Bubble style={{ fontSize: 9.5 }}>Based on all of this, I&rsquo;ve drafted the writeup in your voice.</Bubble>}
              </AgentPane>
              <div className="ck-m-panel" style={{ gridTemplateRows: "auto minmax(0,1fr)" }}>
                <div className="ck-m-dochd-bar">Executive Committee writeup<span><FileText className="ck-ico" aria-hidden="true" /><Download className="ck-ico" aria-hidden="true" /><X className="ck-ico" aria-hidden="true" /></span></div>
                {t < DOC_AT ? (
                  <div className="ck-m-loader">
                    <span className="ck-spin" />
                    <b>Drafting the Executive Committee writeup</b>
                    <span className="sub">{reading >= 0 ? `Reading ${READS[reading][0]}…` : "Writing in your voice…"}</span>
                    <span className="ck-skels" aria-hidden="true">{[92, 100, 78, 96, 64, 88].map((w, i) => <i key={i} className="ck-skel" style={{ width: `${w}%` }} />)}</span>
                  </div>
                ) : (
                  <div className="ck-fade-in" style={{ minHeight: 0, display: "grid" }}>
                    <ScrollDoc t={t - DOC_AT} stops={[[0, "top"], [3700, "ij"], [7000, "dev"]]}>
                      <EcWriteup />
                    </ScrollDoc>
                  </div>
                )}
              </div>
            </div>
          </AppShell>
        </div>
      </StepFrame>
    </div>
  );
}

/* ---------------- Step 5: two versions of the same assessment ---------------- */
const S5_PERIOD = 14500;

export function AssessStep5() {
  const { ref, t } = useLoopClock(S5_PERIOD, 7200);
  const on = t >= 5400 ? [1, 2] : t >= 1700 ? [1] : [];
  const approved = t >= 8600;
  const stamp = (released?: boolean) => (
    <span className="ck-m-approved" style={{ fontSize: 8.5, opacity: approved ? 1 : 0, transition: "opacity .4s", whiteSpace: "nowrap" }}>
      <Check className="ck-ico" style={{ width: 9, height: 9 }} aria-hidden="true" />Approved{released && t >= 9600 ? " · released" : ""}
    </span>
  );
  return (
    <div ref={ref} style={{ width: "100%", height: "100%" }}>
      <StepFrame heading={stepHeading("Assess", 5)}>
        <div style={{ height: 302 }}>
          <AppShell {...SHELL} tabs={TABS(["ec", "note"])}>
            <div style={{ display: "grid", gridTemplateRows: "auto minmax(0,1fr)", height: "100%" }}>
              <div className="ck-m-tonebar"><i aria-hidden="true" />The same points, two tones: frank for the Executive Committee, written for {FIRST}, with the substance kept.</div>
              <div className="ck-m-docsm" style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr) minmax(0,1fr)", gridTemplateRows: "minmax(0,1fr)", minHeight: 0 }}>
                <div style={{ display: "grid", gridTemplateRows: "auto minmax(0,1fr)", minHeight: 0, borderRight: "1px solid var(--ck-line)" }}>
                  <div className="ck-m-twohead"><span><b>Executive Committee writeup</b></span>{stamp()}</div>
                  <ScrollDoc t={t} stops={[[0, "top"], [900, "ij"], [4300, "dev"]]}><EcWriteup on={on} /></ScrollDoc>
                </div>
                <div style={{ display: "grid", gridTemplateRows: "auto minmax(0,1fr)", minHeight: 0 }}>
                  <div className="ck-m-twohead"><span><b>Note to {FIRST}</b></span>{stamp(true)}</div>
                  <ScrollDoc t={t} stops={[[0, "top"], [4300, "dev"]]}><NoteToSubject on={on} /></ScrollDoc>
                </div>
              </div>
            </div>
          </AppShell>
        </div>
      </StepFrame>
    </div>
  );
}
