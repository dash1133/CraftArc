"use client";
// How it works · Define step 6, animated (Dash, 30 Nov 2026). Scene 1 sets up the change: the standard evolving, with
// AI & Data Fluency as the example (the 2025 definition, the 2026 one, and why). Scene 2 closes it: the approved update
// to the competency framework, then the agent's prompts and instructions updated, then the change carried into every
// conversation with no guides rewritten. Sample wording, masked competencies.
import { Check, FileCheck2, Settings2, Users, ArrowDown } from "lucide-react";
import { EVALUATOR } from "@/content/sampleProduct";
import { StepFrame, stepHeading } from "../parts";
import { StatusPill } from "../primitives";
import { useLoopClock } from "../useLoopClock";
import { SceneDots } from "./anim";

const SCENE_MS = [6000, 7000];
const PERIOD = SCENE_MS[0] + SCENE_MS[1];

export function DefineStep6() {
  const { ref, t } = useLoopClock(PERIOD, SCENE_MS[0] + 6000);
  const scene = t < SCENE_MS[0] ? 0 : 1;
  const local = scene === 0 ? t : t - SCENE_MS[0];
  const at = (ms: number, on = true) => ({ opacity: on && local >= ms ? 1 : 0, transform: on && local >= ms ? "none" : "translateY(6px)", transition: "opacity .45s ease, transform .45s ease" });

  return (
    <div ref={ref} style={{ width: "100%", height: "100%" }}>
      <StepFrame heading={stepHeading("Define", 6)} dots={<SceneDots count={2} active={scene} />}>
        <div style={{ height: 302, position: "relative" }}>
          {/* Scene 1: the standard evolves */}
          <div className={`ck-scene ${scene === 0 ? "ck-scene-on" : ""}`} aria-hidden={scene !== 0}>
            <div className="ck-card" style={{ height: "100%", display: "grid", gridTemplateRows: "auto minmax(0,1fr) auto", overflow: "hidden" }}>
              <div className="ck-card-h" style={{ padding: "8px 12px" }}>
                <div className="ck-card-t"><b>The standard evolves · AI &amp; Data Fluency</b><span>Proficient, for Managing Directors</span></div>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 24px 1fr", alignItems: "center", gap: 6, padding: "12px 12px 8px" }}>
                <div className="ck-evo" style={at(200, scene === 0)}>
                  <span className="ck-evo-y">2025</span>
                  <p>Uses AI tools for research and first drafts, and checks what they produce.</p>
                </div>
                <span style={{ display: "grid", placeItems: "center", color: "var(--ck-faint)", ...at(1100, scene === 0) }}>
                  <svg width="20" height="14" viewBox="0 0 20 14" aria-hidden="true"><path d="M1 7h16M12 2l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </span>
                <div className="ck-evo ck-evo-new" style={at(1300, scene === 0)}>
                  <span className="ck-evo-y">2026</span>
                  <p>Uses AI in every deal workstream, and brings what it finds into the investment case.</p>
                </div>
              </div>
              <div style={{ margin: "0 12px 12px", padding: "9px 11px", borderRadius: 8, background: "var(--ck-wash)", border: "1px solid var(--ck-line)", fontSize: 12, color: "var(--ck-ink-2)", lineHeight: 1.45, ...at(2600, scene === 0) }}>
                <b style={{ color: "var(--ck-ink)" }}>Why it changed.</b> AI now shapes how deals are sourced and underwritten. At the March offsite, leadership agreed to raise the bar for every Managing Director.
              </div>
            </div>
          </div>
          {/* Scene 2: how the change spreads */}
          <div className={`ck-scene ${scene === 1 ? "ck-scene-on" : ""}`} aria-hidden={scene !== 1}>
            <div style={{ display: "grid", gridTemplateColumns: "150px 22px 150px 22px minmax(0,1fr)", alignItems: "center", height: "100%" }}>
              <div className="ck-card" style={{ padding: "11px 12px", display: "grid", gap: 6, ...at(200, scene === 1) }}>
                <span className="ck-theme-ic"><FileCheck2 className="ck-ico" aria-hidden="true" /></span>
                <b style={{ fontSize: 12.5, lineHeight: 1.3 }}>Approved update to the competency framework</b>
                <span className="ck-small" style={{ fontSize: 11 }}>AI &amp; Data Fluency · version 3</span>
                <span className="ck-row" style={{ gap: 6, flexWrap: "wrap" }}><StatusPill kind="done" icon>Approved</StatusPill><span className="ck-small" style={{ fontSize: 10.5 }}>by {EVALUATOR.name} · 2 Dec</span></span>
              </div>
              <Arrow style={at(900, scene === 1)} />
              <div className="ck-card" style={{ padding: "11px 12px", display: "grid", gap: 6, ...at(1200, scene === 1) }}>
                <span className="ck-theme-ic"><Settings2 className="ck-ico" aria-hidden="true" /></span>
                <b style={{ fontSize: 12.5, lineHeight: 1.3 }}>Agent prompts and instructions updated</b>
                {["Self-assessment", "Interview guide", "Coaching"].map((x, i) => (
                  <span key={x} className="ck-row" style={{ gap: 5, fontSize: 11, color: "var(--ck-ink-2)", ...at(1600 + i * 300, scene === 1) }}>
                    <Check className="ck-ico" style={{ width: 12, height: 12, color: "var(--ck-above)" }} aria-hidden="true" />{x}
                  </span>
                ))}
              </div>
              <Arrow style={at(2700, scene === 1)} />
              <div className="ck-card" style={{ overflow: "hidden", ...at(3000, scene === 1) }}>
                <div className="ck-card-h" style={{ padding: "8px 11px" }}><div className="ck-card-t"><b>Carried into every conversation</b><span>Applied the same way, from today</span></div></div>
                <div style={{ padding: "4px 11px 8px" }}>
                  {[["Self-assessments", "45"], ["Contributor interviews", "120"], ["Coaching conversations", "45"]].map(([k, v], i) => (
                    <div key={k} className="ck-okrow" style={{ padding: "6px 0", fontSize: 12, ...at(3500 + i * 400, scene === 1) }}><span className="ck-ok"><Check className="ck-ico" aria-hidden="true" /></span>{k}<b>{v}</b></div>
                  ))}
                  <div className="ck-okrow" style={{ background: "var(--ck-wash)", margin: "3px -11px -8px", padding: "8px 11px", fontSize: 12, ...at(4900, scene === 1) }}>
                    <span className="ck-ok" style={{ background: "#fff", color: "var(--ck-ink-2)", boxShadow: "inset 0 0 0 1px var(--ck-line-2)" }}><Users className="ck-ico" aria-hidden="true" /></span>
                    Guides rewritten, people retrained<b style={{ fontSize: 15 }}>0</b>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </StepFrame>
    </div>
  );
}

function Arrow({ style }: { style?: React.CSSProperties }) {
  return (
    <span style={{ display: "grid", placeItems: "center", color: "var(--ck-faint)", ...style }} aria-hidden="true">
      <ArrowDown className="ck-ico" style={{ transform: "rotate(-90deg)", width: 18, height: 18 }} />
    </span>
  );
}
