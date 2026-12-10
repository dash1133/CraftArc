"use client";
// How it works · Define step 1 as a film: start from a proven leadership framework. Where the framework comes from is
// an idea, not a screen anyone uses, so the film opens on the concept frame (ARC Visual System, section 10; Dash,
// 7 Dec 2026). The CraftArc Agent says, aloud, that the firm starts from a proven framework built by CraftArc's
// leadership development experts: the framework (seven competencies at three levels) and the experts appear, joined.
// It says the core attributes come from industry leaders and global institutions, and both sources appear and flow into
// the experts. Then the film moves into the app, where Morgan Hale, a Partner, sets the firm's standard: Morgan asks for
// the framework, the seven competencies fill in, traditional and emerging, each at the three levels, and Investment
// Judgment opens into its three skills. As in the step image (DefineStep1Anim.tsx), the cells are a schematic, blurred
// on purpose. In the app the camera moves in on the framework (section 10). Sample people and wording, masked
// competencies. The words on screen are the words spoken.
import type { ReactNode } from "react";
import { Building2, Landmark, Users, LayoutGrid, ChevronRight } from "lucide-react";
import { EVALUATOR, FRAMEWORK } from "@/content/sampleProduct";
import { StatusPill } from "../../primitives";
import { LEVELS, filler } from "../../steps/anim";
import { FilmStage, FilmFrame, FilmBody, AgentColumn, WorkPanel, AgentTurn, YouTurn, Spoken, ConceptFrame, ConceptThenApp, Flowing, curvePath, appear, shown, cues, orbAt } from "../FilmApp";
import { buildTimeline, type FilmScript } from "../film";
import script from "../scripts/define-1.json";
import voice from "../scripts/define-1.voice.json";

export const tl = buildTimeline(script as unknown as FilmScript, voice);
const { at, line, vStart, vEnd, beat } = cues(tl);
/** The poster: the finished diagram on the concept frame. */
export const poster = at("concept", 900);

const SOURCES = [
  { icon: Building2, label: "Industry leaders", sub: "What great looks like in leading firms" },
  { icon: Landmark, label: "Global institutions", sub: "Published leadership frameworks and research" },
];
const GROUPS = (["Traditional", "Emerging"] as const).map((g) => ({ name: g, rows: FRAMEWORK.domains.filter((d) => d.group === g).map((d) => d.name) }));
const IJ = FRAMEWORK.domains.find((d) => d.name === "Investment Judgment")!;

/** A panel header line: the title, and a muted line after it. */
function Head({ title, sub }: { title: string; sub?: string }) {
  return <span className="f-define-1-head"><b>{title}</b>{sub}</span>;
}
function GridTitle({ title, sub }: { title: string; sub: string }) {
  return <div className="f-define-1-gt"><b>{title}</b><span>{sub}</span></div>;
}

/* ---------------- the concept: where the framework comes from ---------------- */

/** The diagram, in the concept frame's pixels: two sources on the left, the experts in the middle, the framework on the
 *  right, joined left to right. */
const ST = { w: 1440, h: 600 };
const SRC_BOX = [{ x: 0, y: 92, w: 330, h: 166 }, { x: 0, y: 342, w: 330, h: 166 }];
const EXP_BOX = { x: 420, y: 196, w: 390, h: 208 };
const FW_BOX = { x: 900, y: 50, w: 540, h: 500 };
const MIDY = 300;
const SRC_OUT: [number, number][] = SRC_BOX.map((b) => [b.x + b.w, b.y + b.h / 2]);
const EXP_IN: [number, number] = [EXP_BOX.x, MIDY];
const EXP_OUT: [number, number] = [EXP_BOX.x + EXP_BOX.w, MIDY];
const FW_IN: [number, number] = [FW_BOX.x - 8, MIDY];
const box = (b: { x: number; y: number; w: number; h: number }) => ({ left: b.x, top: b.y, width: b.w, minHeight: b.h });

/** Mini framework: competencies by the three levels, the cells drawn as bars (a schematic). */
function MiniFramework({ t, from }: { t: number; from: number }) {
  let k = 0;
  const next = () => appear(t, from + 300 + k++ * 120);
  return (
    <div className="f-define-1-mini">
      <span />{LEVELS.map((l) => <span key={l} className="f-define-1-mh">{l}</span>)}
      {GROUPS.map((g) => (
        <div key={g.name} style={{ display: "contents" }}>
          <span className="f-define-1-mg" style={next()}>{g.name}</span>
          {g.rows.map((r, i) => {
            const st = next();
            return (
              <div key={r} style={{ display: "contents" }}>
                <span className="f-define-1-mn" style={st}>{r}</span>
                {LEVELS.map((l, j) => <span key={l} className="f-define-1-mc" style={st}><i style={{ width: `${62 + ((i * 3 + j * 5) % 7) * 5}%` }} /></span>)}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}

function Concept({ t }: { t: number }) {
  const p = beat("proven");
  const s = beat("sources");
  // in step with the words: the framework as it is named, the experts as they are named, then each source
  const fwAt = vStart("proven") + 200;
  const expAt = vStart("proven") + (p.voiceMs ?? 0) * 0.5;
  const srcAt = [0.42, 0.7].map((f) => vStart("sources") + (s.voiceMs ?? 0) * f);
  const flowEnd = at("toapp");
  return (
    <div className="cf-stage" style={{ width: ST.w, height: ST.h }}>
      <svg width={ST.w} height={ST.h} aria-hidden="true">
        {SRC_OUT.map((a, i) => (
          <g key={i}>
            <path className={`cf-line ${t >= vEnd("sources") ? "cf-lit" : ""}`} d={curvePath(a, EXP_IN)} style={appear(t, srcAt[i] + 250)} />
            <Flowing t={t} a={a} b={EXP_IN} from={vEnd("sources")} until={flowEnd} />
          </g>
        ))}
        <path className={`cf-line ${t >= vEnd("proven") ? "cf-lit" : ""}`} d={curvePath(EXP_OUT, FW_IN)} style={appear(t, expAt + 350)} />
        <polygon className={`cf-arrow ${t >= vEnd("proven") ? "cf-lit" : ""}`} points={`${FW_IN[0]},${MIDY - 7} ${FW_IN[0] + 9},${MIDY} ${FW_IN[0]},${MIDY + 7}`} style={appear(t, expAt + 350)} />
        <Flowing t={t} a={EXP_OUT} b={FW_IN} from={vEnd("proven")} until={flowEnd} />
      </svg>
      {SOURCES.map(({ icon: Icon, label, sub }, i) => (
        <div key={label} className="cf-node" style={{ ...box(SRC_BOX[i]), ...appear(t, srcAt[i]) }}>
          <div className="cf-head cf-stack"><span className="cf-ic"><Icon className="ck-ico" aria-hidden="true" /></span><span className="cf-t"><b>{label}</b><span>{sub}</span></span></div>
        </div>
      ))}
      <div className="cf-node cf-agent" style={{ ...box(EXP_BOX), ...appear(t, expAt) }}>
        <div className="cf-head cf-stack"><span className="cf-ic"><Users className="ck-ico" aria-hidden="true" /></span><span className="cf-t"><b>CraftArc leadership development experts</b><span>Collective knowledge in leadership development</span></span></div>
      </div>
      <div className="cf-node" style={{ ...box(FW_BOX), ...appear(t, fwAt) }}>
        <div className="cf-head"><span className="cf-ic"><LayoutGrid className="ck-ico" aria-hidden="true" /></span><span className="cf-t"><b>Proven leadership framework</b><span>Seven competencies, each at three levels</span></span></div>
        <MiniFramework t={t} from={fwAt} />
      </div>
    </div>
  );
}

/* ---------------- the app: Morgan opens the framework ---------------- */

/** The framework as a schematic grid, competencies by the three levels. Rows fill in one by one, and the one Morgan
 *  asks for lights up as they ask, then opens once the camera is on the grid. */
function Framework({ t }: { t: number }) {
  const lit = t >= vEnd("you2") - 300;
  const pressed = t >= at("skills", 1000);
  let k = 0;
  const next = () => at("grid", 650 + k++ * 170);
  return (
    <>
      <GridTitle title="What great looks like" sub="One clear standard for every competency, at every level" />
      <div className="ck-fgrid f-define-1-grid" style={appear(t, at("grid", 350))}>
        <div className="ck-fgrid-h">Competency</div>{LEVELS.map((l) => <div key={l} className="ck-fgrid-h">{l}</div>)}
        {GROUPS.map((g) => {
          const gs = appear(t, next());
          return (
            <div key={g.name} style={{ display: "contents" }}>
              <div className="ck-fgrid-g" style={gs}>{g.name}</div>
              {g.rows.map((r) => {
                const st = appear(t, next());
                const on = lit && r === IJ.name;
                const idx = FRAMEWORK.domains.findIndex((d) => d.name === r);
                return (
                  <div key={r} style={{ display: "contents" }}>
                    <div className={`ck-fgrid-n ${on ? "ck-on" : ""} ${on && pressed ? "ck-press" : ""}`} style={st}>{r}</div>
                    {LEVELS.map((l, j) => <div key={l} className={`ck-fgrid-c ${on ? "ck-on" : ""}`} style={st}><span className="ck-blur">{filler(idx + j)}</span></div>)}
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
    </>
  );
}

/** Investment Judgment opened: its three skills, each described at every level (blurred, a schematic). */
function Skills({ t }: { t: number }) {
  return (
    <>
      <span className="f-define-1-crumb">Leadership framework<ChevronRight className="ck-ico" aria-hidden="true" />{IJ.name}</span>
      <GridTitle title="What great looks like" sub="Behavior colleagues can see, from Developing to Distinctive" />
      <div className="ck-fgrid ck-fgrid-tall f-define-1-grid">
        <div className="ck-fgrid-h">Skill</div>{LEVELS.map((l) => <div key={l} className="ck-fgrid-h">{l}</div>)}
        {IJ.skills.map((s, i) => {
          const st = appear(t, at("skills", 1600 + i * 280));
          return (
            <div key={s} style={{ display: "contents" }}>
              <div className="ck-fgrid-n" style={st}>{s}</div>
              {LEVELS.map((l, j) => <div key={l} className="ck-fgrid-c" style={st}><span className="ck-blur">{filler(i * 2 + j)}. {filler(i + j + 3)}. {filler(i + j * 2 + 5)}.</span></div>)}
            </div>
          );
        })}
      </div>
    </>
  );
}

export default function Scene({ t }: { t: number }) {
  const split = t >= at("grid");
  const view = !split ? null : t < at("skills", 1400) ? "grid" : "skills";
  const viewFrom = view === "grid" ? at("grid") : at("skills", 1400);
  const panel: Record<string, { title: ReactNode; right?: ReactNode; body: ReactNode }> = {
    grid: {
      title: <Head title="Leadership framework" sub="Starting point · ready to make your own" />,
      right: <StatusPill kind="done">Proven base</StatusPill>,
      body: <div className="f-define-1-box" data-cam="grid"><Framework t={t} /></div>,
    },
    skills: {
      title: <Head title={IJ.name} sub={`${IJ.skills.length} skills · each described at every level`} />,
      right: <StatusPill kind="done">Proven base</StatusPill>,
      body: <div className="f-define-1-box" data-cam="grid"><Skills t={t} /></div>,
    },
  };
  const p = view ? panel[view] : null;
  const app = (
    <FilmFrame
      t={t}
      crumbs={["Leadership framework", "Starting point"]}
      user={{ name: EVALUATOR.name, role: EVALUATOR.role, initial: EVALUATOR.initial }}
      title="Leadership framework"
      tabs={[
        { label: "Knowledge base", cam: "tabs" },
        { label: "Framework", on: !!view, cam: "tabs" },
      ]}
    >
      <FilmBody>
        <AgentColumn t={t} width={split ? 400 : 600} side={split} placeholder="Ask about the framework…" live orb={orbAt(tl, t)}>
          {shown(t, at("welcome")) && <AgentTurn style={appear(t, at("welcome"))}>{line("welcome")}</AgentTurn>}
          {shown(t, at("you1", 200)) && <YouTurn initial={EVALUATOR.initial} style={appear(t, at("you1", 200))}><Spoken tl={tl} t={t} id="you1" /></YouTurn>}
          {shown(t, at("levels")) && <AgentTurn style={appear(t, at("levels"))}>{line("levels")}</AgentTurn>}
          {shown(t, at("you2", 200)) && <YouTurn initial={EVALUATOR.initial} style={appear(t, at("you2", 200))}><Spoken tl={tl} t={t} id="you2" /></YouTurn>}
          {shown(t, at("ready")) && <AgentTurn style={appear(t, at("ready"))}>{line("ready")}</AgentTurn>}
        </AgentColumn>
        {p && (
          <WorkPanel t={t} style={appear(t, at("grid"))} title={p.title} right={p.right}>
            <div key={view} className="f-define-1-view" style={appear(t, viewFrom)}>{p.body}</div>
          </WorkPanel>
        )}
      </FilmBody>
    </FilmFrame>
  );
  return (
    <FilmStage tl={tl} t={t}>
      <ConceptThenApp t={t} from={at("toapp")} concept={<ConceptFrame tl={tl} t={t}><Concept t={t} /></ConceptFrame>} app={app} />
    </FilmStage>
  );
}
