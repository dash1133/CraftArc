"use client";
// How it works · Define step 1, animated (Dash, 29 Nov 2026): the CraftArc knowledge base, then the leadership
// framework as a schematic grid (competencies by the three levels), then a click into one competency's skills.
// Cell text is placeholder and blurred on purpose: it is a schematic. Loops while on screen; still frame with reduced motion.
import { BookOpen, Building2, Landmark, Users, ChevronRight } from "lucide-react";
import { FRAMEWORK } from "@/content/sampleProduct";
import { StepFrame } from "../parts";
import { StatusPill } from "../primitives";
import { useLoopClock } from "../useLoopClock";

const LEVELS = ["Developing", "Proficient", "Distinctive"] as const;
// Placeholder behavior text, blurred in the grid. Generic on purpose: never a client's wording.
const FILLER = [
  "Follows the plan others set and asks for help on new ground",
  "Makes sound calls on familiar ground and explains the reasoning",
  "Sets the bar others follow and brings new thinking to the team",
  "Spots issues when prompted and shares what they see",
  "Raises issues early and proposes a clear way forward",
  "Shapes the agenda and changes how the team decides",
];
const filler = (i: number) => FILLER[i % FILLER.length];

const SCENE_MS = [3400, 4600, 4400];
const PERIOD = SCENE_MS.reduce((a, b) => a + b, 0);

export function DefineStep1() {
  const { ref, t } = useLoopClock(PERIOD, SCENE_MS[0] + 3200);
  const scene = t < SCENE_MS[0] ? 0 : t < SCENE_MS[0] + SCENE_MS[1] ? 1 : 2;
  const inScene = scene === 0 ? t : scene === 1 ? t - SCENE_MS[0] : t - SCENE_MS[0] - SCENE_MS[1];
  const cursorMoving = scene === 1 && inScene > 1200;
  const cursorAtRow = scene === 1 && inScene > 2350;
  const clicked = scene === 1 && inScene > 2750;

  return (
    <div ref={ref} style={{ width: "100%", height: "100%" }}>
      <StepFrame style={{ padding: 0 }}>
        {/* Scene 1: the knowledge base */}
        <div className={`ck-scene ${scene === 0 ? "ck-scene-on" : ""}`} aria-hidden={scene !== 0}>
          <KnowledgeBase t={scene === 0 ? inScene : 0} />
        </div>
        {/* Scene 2: the framework grid */}
        <div className={`ck-scene ${scene === 1 ? "ck-scene-on" : ""}`} aria-hidden={scene !== 1}>
          <FrameworkGrid highlight={cursorAtRow ? 1 : -1} clicked={clicked} />
          <span className="ck-cursor" style={{ left: cursorMoving ? 108 : 470, top: cursorMoving ? 196 : 300, opacity: scene === 1 ? 1 : 0 }}>
            <svg width="18" height="20" viewBox="0 0 18 20" aria-hidden="true"><path d="M2 1.5v15.2l4.1-3.9 2.7 6.1 2.6-1.1-2.7-6h5.8z" fill="#1d293d" stroke="#fff" strokeWidth="1.3" strokeLinejoin="round" /></svg>
            {clicked && <i className="ck-ripple" />}
          </span>
        </div>
        {/* Scene 3: the competency's skills */}
        <div className={`ck-scene ${scene === 2 ? "ck-scene-on" : ""}`} aria-hidden={scene !== 2}>
          <SkillsGrid />
        </div>
        <div className="ck-scenedots" aria-hidden="true">{SCENE_MS.map((_, i) => <i key={i} className={i === scene ? "ck-on" : ""} />)}</div>
      </StepFrame>
    </div>
  );
}

function KnowledgeBase({ t }: { t: number }) {
  const sources = [
    { icon: Building2, t: "Industry leaders", y: 46 },
    { icon: Landmark, t: "Global institutions", y: 150 },
    { icon: Users, t: "Leadership development experts", y: 254 },
  ];
  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      <svg width="600" height="375" viewBox="0 0 600 375" style={{ position: "absolute", inset: 0 }} aria-hidden="true">
        {sources.map((s, i) => (
          <path key={s.t} className="ck-flowline" d={`M222 ${s.y + 30} C 280 ${s.y + 30}, 290 188, 338 188`} fill="none" stroke="#90a1b9" strokeWidth="1.6" strokeDasharray="4 5" style={{ opacity: t > 350 + i * 300 ? 1 : 0, transition: "opacity .4s" }} />
        ))}
      </svg>
      {sources.map(({ icon: Icon, t: label, y }, i) => (
        <div key={label} className="ck-card" style={{ position: "absolute", left: 26, top: y, width: 196, padding: "10px 12px", display: "flex", gap: 10, alignItems: "center", opacity: t > 200 + i * 300 ? 1 : 0, transform: t > 200 + i * 300 ? "none" : "translateX(-8px)", transition: "opacity .45s, transform .45s" }}>
          <span className="ck-theme-ic"><Icon className="ck-ico" aria-hidden="true" /></span>
          <b style={{ fontSize: 12.5, lineHeight: 1.3 }}>{label}</b>
        </div>
      ))}
      <div className="ck-card" style={{ position: "absolute", left: 338, top: 110, width: 236, padding: "16px 16px 14px", display: "grid", gap: 6, borderColor: "var(--ck-blue-line)", boxShadow: "0 0 0 4px var(--ck-blue-50), 0 16px 34px -14px rgba(15,23,42,.28)" }}>
        <span className="ck-sc-ic"><BookOpen className="ck-ico" aria-hidden="true" /></span>
        <b style={{ fontSize: 15 }}>CraftArc knowledge base</b>
        <span style={{ fontSize: 12.5, color: "var(--ck-ink-2)", lineHeight: 1.4 }}>Collective knowledge from experts in leadership development</span>
        <span className="ck-small" style={{ fontSize: 11.5, marginTop: 2 }}>Frameworks inspired by industry leaders and global institutions</span>
      </div>
    </div>
  );
}

function GridHead({ title, sub, crumbs }: { title: string; sub: string; crumbs?: string }) {
  return (
    <div style={{ display: "grid", gap: 1, marginBottom: 7 }}>
      {crumbs && <span className="ck-row" style={{ gap: 4, fontSize: 11, color: "var(--ck-muted)" }}>Leadership framework<ChevronRight className="ck-ico" style={{ width: 11, height: 11 }} aria-hidden="true" />{crumbs}</span>}
      <b style={{ fontSize: 14, color: "var(--ck-ink)" }}>{title}</b>
      <span style={{ fontSize: 11.5, color: "var(--ck-ink-2)" }}>{sub}</span>
    </div>
  );
}

function FrameworkGrid({ highlight, clicked }: { highlight: number; clicked: boolean }) {
  const groups = [
    { name: "Traditional", rows: FRAMEWORK.domains.filter((d) => d.group === "Traditional").map((d) => d.name) },
    { name: "Emerging", rows: FRAMEWORK.domains.filter((d) => d.group === "Emerging").map((d) => d.name) },
  ];
  let idx = -1;
  return (
    <div style={{ padding: "14px 22px 0" }}>
      <div className="ck-card" style={{ overflow: "hidden" }}>
        <div className="ck-card-h" style={{ padding: "8px 14px" }}>
          <div className="ck-card-t"><b>Leadership framework</b><span>Starting point · ready to make your own</span></div>
          <div className="ck-card-r"><StatusPill kind="done">Proven base</StatusPill></div>
        </div>
        <div style={{ padding: "9px 14px 11px" }}>
          <GridHead title="What great looks like" sub="One clear standard for every competency, at every level" />
          <div className="ck-fgrid">
            <div className="ck-fgrid-h">Competency</div>{LEVELS.map((l) => <div key={l} className="ck-fgrid-h">{l}</div>)}
            {groups.map((g) => (
              <div key={g.name} style={{ display: "contents" }}>
                <div className="ck-fgrid-g">{g.name}</div>
                {g.rows.map((r) => {
                  idx += 1;
                  const on = idx === highlight;
                  return (
                    <div key={r} style={{ display: "contents" }}>
                      <div className={`ck-fgrid-n ${on ? "ck-on" : ""} ${on && clicked ? "ck-press" : ""}`}>{r}</div>
                      {LEVELS.map((l, j) => <div key={l} className={`ck-fgrid-c ${on ? "ck-on" : ""}`}><span className="ck-blur">{filler(idx + j)}</span></div>)}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function SkillsGrid() {
  const domain = FRAMEWORK.domains.find((d) => d.name === "Investment Judgment")!;
  return (
    <div style={{ padding: "14px 22px 0" }}>
      <div className="ck-card" style={{ overflow: "hidden" }}>
        <div className="ck-card-h" style={{ padding: "8px 14px" }}>
          <div className="ck-card-t"><b>Investment Judgment</b><span>3 skills · each described at every level</span></div>
          <div className="ck-card-r"><StatusPill kind="done">Proven base</StatusPill></div>
        </div>
        <div style={{ padding: "9px 14px 11px" }}>
          <GridHead crumbs="Investment Judgment" title="What great looks like" sub="Behavior colleagues can see, from Developing to Distinctive" />
          <div className="ck-fgrid ck-fgrid-tall">
            <div className="ck-fgrid-h">Skill</div>{LEVELS.map((l) => <div key={l} className="ck-fgrid-h">{l}</div>)}
            {domain.skills.map((s, i) => (
              <div key={s} style={{ display: "contents" }}>
                <div className="ck-fgrid-n">{s}</div>
                {LEVELS.map((l, j) => (
                  <div key={l} className="ck-fgrid-c"><span className="ck-blur">{filler(i * 2 + j)}. {filler(i + j + 3)}.</span></div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
