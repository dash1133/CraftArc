"use client";
// How it works · Define step 1, animated (Dash, 29 Nov 2026): the CraftArc knowledge base, then the leadership
// framework as a schematic grid (competencies by the three levels), then a click into one competency's skills.
// Cell text is placeholder and blurred on purpose: it is a schematic. Loops while on screen; still frame with reduced motion.
import { BookOpen, Building2, Landmark, Users, ChevronRight } from "lucide-react";
import { FRAMEWORK } from "@/content/sampleProduct";
import { StepFrame, stepHeading } from "../parts";
import { StatusPill } from "../primitives";
import { useLoopClock } from "../useLoopClock";
import { SceneDots, Cursor, SchematicGrid, LEVELS, filler } from "./anim";

const SCENE_MS = [3400, 4600, 4400];
const PERIOD = SCENE_MS.reduce((a, b) => a + b, 0);

export function DefineStep1() {
  const { ref, t } = useLoopClock(PERIOD, SCENE_MS[0] + 3200);
  const scene = t < SCENE_MS[0] ? 0 : t < SCENE_MS[0] + SCENE_MS[1] ? 1 : 2;
  const inScene = scene === 0 ? t : scene === 1 ? t - SCENE_MS[0] : t - SCENE_MS[0] - SCENE_MS[1];
  const cursorMoving = scene === 1 && inScene > 1200;
  const cursorAtRow = scene === 1 && inScene > 2350;
  const clicked = scene === 1 && inScene > 2750;
  const traditional = FRAMEWORK.domains.filter((d) => d.group === "Traditional").map((d) => d.name);
  const emerging = FRAMEWORK.domains.filter((d) => d.group === "Emerging").map((d) => d.name);
  const ij = FRAMEWORK.domains.find((d) => d.name === "Investment Judgment")!;

  return (
    <div ref={ref} style={{ width: "100%", height: "100%" }}>
      <StepFrame heading={stepHeading("Define", 1)} dots={<SceneDots count={3} active={scene} />}>
        <div className={`ck-scene ${scene === 0 ? "ck-scene-on" : ""}`} aria-hidden={scene !== 0}>
          <KnowledgeBase t={scene === 0 ? inScene : 0} />
        </div>
        <div className={`ck-scene ${scene === 1 ? "ck-scene-on" : ""}`} aria-hidden={scene !== 1}>
          <div className="ck-card" style={{ overflow: "hidden" }}>
            <div className="ck-card-h" style={{ padding: "8px 12px" }}>
              <div className="ck-card-t"><b>Leadership framework</b><span>Starting point · ready to make your own</span></div>
              <div className="ck-card-r"><StatusPill kind="done">Proven base</StatusPill></div>
            </div>
            <div style={{ padding: "8px 12px 10px" }}>
              <GridTitle title="What great looks like" sub="One clear standard for every competency, at every level" />
              <SchematicGrid first="Competency" groups={[{ name: "Traditional", rows: traditional }, { name: "Emerging", rows: emerging }]} highlight={cursorAtRow ? "Investment Judgment" : undefined} pressed={clicked} />
            </div>
          </div>
          <Cursor x={cursorMoving ? 74 : 430} y={cursorMoving ? 161 : 250} visible={scene === 1} clicked={clicked} />
        </div>
        <div className={`ck-scene ${scene === 2 ? "ck-scene-on" : ""}`} aria-hidden={scene !== 2}>
          <div className="ck-card" style={{ overflow: "hidden" }}>
            <div className="ck-card-h" style={{ padding: "8px 12px" }}>
              <div className="ck-card-t"><b>Investment Judgment</b><span>3 skills · each described at every level</span></div>
              <div className="ck-card-r"><StatusPill kind="done">Proven base</StatusPill></div>
            </div>
            <div style={{ padding: "8px 12px 10px" }}>
              <span className="ck-row" style={{ gap: 4, fontSize: 10.5, color: "var(--ck-muted)", marginBottom: 2 }}>Leadership framework<ChevronRight className="ck-ico" style={{ width: 11, height: 11 }} aria-hidden="true" />Investment Judgment</span>
              <GridTitle title="What great looks like" sub="Behavior colleagues can see, from Developing to Distinctive" />
              <div className="ck-fgrid ck-fgrid-tall">
                <div className="ck-fgrid-h">Skill</div>{LEVELS.map((l) => <div key={l} className="ck-fgrid-h">{l}</div>)}
                {ij.skills.map((s, i) => (
                  <div key={s} style={{ display: "contents" }}>
                    <div className="ck-fgrid-n">{s}</div>
                    {LEVELS.map((l, j) => <div key={l} className="ck-fgrid-c"><span className="ck-blur">{filler(i * 2 + j)}. {filler(i + j + 3)}.</span></div>)}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </StepFrame>
    </div>
  );
}

function GridTitle({ title, sub }: { title: string; sub: string }) {
  return (
    <div style={{ display: "grid", gap: 1, marginBottom: 4 }}>
      <b style={{ fontSize: 13.5, color: "var(--ck-ink)" }}>{title}</b>
      <span style={{ fontSize: 11, color: "var(--ck-ink-2)" }}>{sub}</span>
    </div>
  );
}

function KnowledgeBase({ t }: { t: number }) {
  const sources = [
    { icon: Building2, label: "Industry leaders", y: 12 },
    { icon: Landmark, label: "Global institutions", y: 116 },
    { icon: Users, label: "Leadership development experts", y: 220 },
  ];
  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      <svg width="556" height="306" viewBox="0 0 556 306" style={{ position: "absolute", inset: 0 }} aria-hidden="true">
        {sources.map((s, i) => (
          <path key={s.label} className="ck-flowline" d={`M198 ${s.y + 25} C 252 ${s.y + 25}, 262 152, 312 152`} fill="none" stroke="#90a1b9" strokeWidth="1.6" strokeDasharray="4 5" style={{ opacity: t > 350 + i * 300 ? 1 : 0, transition: "opacity .4s" }} />
        ))}
      </svg>
      {sources.map(({ icon: Icon, label, y }, i) => (
        <div key={label} className="ck-card" style={{ position: "absolute", left: 0, top: y, width: 198, padding: "10px 12px", display: "flex", gap: 10, alignItems: "center", opacity: t > 200 + i * 300 ? 1 : 0, transform: t > 200 + i * 300 ? "none" : "translateX(-8px)", transition: "opacity .45s, transform .45s" }}>
          <span className="ck-theme-ic"><Icon className="ck-ico" aria-hidden="true" /></span>
          <b style={{ fontSize: 12.5, lineHeight: 1.3 }}>{label}</b>
        </div>
      ))}
      <div className="ck-card" style={{ position: "absolute", left: 312, top: 70, width: 244, padding: "16px 16px 14px", display: "grid", gap: 6, borderColor: "var(--ck-blue-line)", boxShadow: "0 0 0 4px var(--ck-blue-50), 0 16px 34px -14px rgba(15,23,42,.28)" }}>
        <span className="ck-sc-ic"><BookOpen className="ck-ico" aria-hidden="true" /></span>
        <b style={{ fontSize: 15 }}>CraftArc knowledge base</b>
        <span style={{ fontSize: 12.5, color: "var(--ck-ink-2)", lineHeight: 1.4 }}>Collective knowledge from experts in leadership development</span>
        <span className="ck-small" style={{ fontSize: 11.5, marginTop: 2 }}>Frameworks inspired by industry leaders and global institutions</span>
      </div>
    </div>
  );
}
