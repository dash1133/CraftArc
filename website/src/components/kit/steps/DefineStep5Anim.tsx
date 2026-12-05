"use client";
// How it works · Define step 5, animated (Dash, 30 Nov 2026): the learning loop as the two-part Assess screen. Left, the
// CraftArc Agent sets the context (what it read, that every transcript is anonymized, the three categories). Right, the
// three categories as tabs, with Points of confusion open: process, then theme, then anonymized quotes at specific points.
// Sample numbers and quotes.
import { HelpCircle, Lightbulb, Frown, Lock, MessageSquareQuote, Mic } from "lucide-react";
import { StepFrame, stepHeading } from "../parts";
import { WaveIcon } from "./AppShell";
import { useLoopClock } from "../useLoopClock";

const PERIOD = 10500;
const TABS = [
  { icon: HelpCircle, label: "Points of confusion", n: 12, on: true },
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
  },
  {
    process: "Contributor interviews",
    theme: "Which level is the standard?",
    people: 4,
    quotes: [{ who: "User 3", where: "First question", text: "Am I comparing Jordan to other Principals, or to what an MD does?" }],
  },
];

export function DefineStep5() {
  const { ref, t } = useLoopClock(PERIOD, 4800);
  const at = (ms: number) => ({ opacity: t >= ms ? 1 : 0, transform: t >= ms ? "none" : "translateY(5px)", transition: "opacity .4s ease, transform .4s ease" });
  let q = 0;
  return (
    <div ref={ref} style={{ width: "100%", height: "100%" }}>
      <StepFrame heading={stepHeading("Define", 5)}>
        <div className="ck-card" style={{ height: 302, display: "grid", gridTemplateRows: "auto minmax(0,1fr)", overflow: "hidden" }}>
          <div className="ck-row" style={{ padding: "7px 12px", borderBottom: "1px solid var(--ck-line)", gap: 8 }}>
            <b style={{ fontSize: 12.5 }}>Learning loop · 2026 review cycle</b><span className="ck-small" style={{ fontSize: 11 }}>CraftArc Agent</span>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "190px minmax(0,1fr)", minHeight: 0 }}>
            {/* Left: the agent sets the context */}
            <div style={{ borderRight: "1px solid var(--ck-line)", padding: "9px 9px", display: "grid", gridTemplateRows: "minmax(0,1fr) auto", gap: 8, minHeight: 0, overflow: "hidden" }}>
              <div className="ck-stack-v" style={{ gap: 7, alignContent: "start" }}>
                <div className="ck-msg-a" style={{ margin: 0, fontSize: 11, padding: "7px 9px", lineHeight: 1.4, ...at(150) }}>
                  I read every conversation from the 2026 cycle:
                  <div style={{ display: "grid", gap: 1, margin: "4px 0", fontWeight: 600, color: "var(--ck-ink)" }}>
                    <span>46 contributor interviews</span><span>18 self-reviews</span><span>6 evaluators</span>
                  </div>
                  I grouped what people said into three categories.
                  <div className="ck-row" style={{ gap: 5, marginTop: 6, fontSize: 10, color: "var(--ck-above)", fontWeight: 600, ...at(700) }}>
                    <Lock className="ck-ico" style={{ width: 11, height: 11 }} aria-hidden="true" />Every transcript is anonymized
                  </div>
                </div>
              </div>
              <div className="ck-row" style={{ gap: 6, border: "1px solid var(--ck-blue-line)", borderRadius: 10, padding: "5px 6px 5px 9px" }}>
                <span style={{ flex: 1, fontSize: 11, color: "var(--ck-faint)" }}>Ask about the cycle…</span>
                <span className="ck-m-dic" style={{ width: 24, height: 24 }}><Mic className="ck-ico" style={{ width: 12, height: 12 }} aria-hidden="true" /></span>
                <span className="ck-m-vm" style={{ width: 24, height: 24 }}><WaveIcon /></span>
              </div>
            </div>
            {/* Right: the categories, Points of confusion open */}
            <div style={{ padding: "8px 10px", display: "grid", gridTemplateRows: "auto minmax(0,1fr)", gap: 8, minHeight: 0 }}>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0,1fr))", gap: 5, ...at(1100) }}>
                {TABS.map(({ icon: Icon, label, n, on }) => (
                  <div key={label} style={{ display: "grid", gap: 4, padding: "6px 8px", borderRadius: 8, border: `1px solid ${on ? "var(--ck-blue)" : "var(--ck-line)"}`, background: on ? "var(--ck-blue-50)" : "#fff" }}>
                    <div className="ck-row" style={{ justifyContent: "space-between" }}>
                      <span className="ck-theme-ic" style={{ width: 20, height: 20 }}><Icon className="ck-ico" style={{ width: 11, height: 11 }} aria-hidden="true" /></span>
                      <b className="ck-tnum" style={{ fontSize: 13, color: "var(--ck-ink)" }}>{n}</b>
                    </div>
                    <span style={{ fontSize: 10.5, fontWeight: 600, lineHeight: 1.2, color: on ? "var(--ck-brand)" : "var(--ck-ink-2)" }}>{label}</span>
                  </div>
                ))}
              </div>
              <div style={{ minHeight: 0, overflow: "hidden" }}>
              <div className="ck-stack-v" style={{ gap: 7, alignContent: "start", transform: t >= 5600 ? "translateY(-96px)" : "none", transition: "transform .9s ease" }}>
                {GROUPS.map((g, gi) => (
                  <div key={g.process} className="ck-stack-v" style={{ gap: 4, ...at(1700 + gi * 1900) }}>
                    <span className="ck-caps" style={{ fontSize: 9.5 }}>{g.process}</span>
                    <div style={{ border: "1px solid var(--ck-line)", borderRadius: 8, padding: "6px 8px", display: "grid", gap: 5, background: "#fff" }}>
                      <div className="ck-row" style={{ justifyContent: "space-between", gap: 6 }}>
                        <b style={{ fontSize: 12, color: "var(--ck-ink)" }}>{g.theme}</b>
                        <span className="ck-small" style={{ fontSize: 10.5, whiteSpace: "nowrap" }}>{g.people} people</span>
                      </div>
                      {g.quotes.map((x) => {
                        q += 1;
                        return (
                          <div key={x.who} style={{ display: "grid", gridTemplateColumns: "14px minmax(0,1fr)", gap: 6, ...at(2200 + gi * 1900 + (q - 1) * 450) }}>
                            <MessageSquareQuote className="ck-ico" style={{ width: 13, height: 13, color: "var(--ck-muted)", marginTop: 2 }} aria-hidden="true" />
                            <div style={{ display: "grid", gap: 1 }}>
                              <span style={{ fontSize: 11.5, color: "var(--ck-ink-2)", lineHeight: 1.35 }}>&ldquo;{x.text}&rdquo;</span>
                              <span style={{ fontSize: 10, color: "var(--ck-muted)" }}>{x.who} · {x.where}</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
              </div>
            </div>
          </div>
        </div>
      </StepFrame>
    </div>
  );
}
