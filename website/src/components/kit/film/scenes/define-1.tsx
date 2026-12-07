"use client";
// How it works · Define step 1 as a product film: start from a proven leadership framework. Morgan Hale, a Partner, sets
// the firm's standard with the CraftArc Agent. The agent says, aloud, that the standard starts from a framework built
// by CraftArc's leadership development experts. Morgan opens the Knowledge base tab: the experts, then their two sources
// (industry leaders and global institutions), then the CraftArc knowledge base, and the agent says where the core
// attributes come from. Morgan asks for the framework: the seven competencies fill in, traditional and emerging, each
// at the three levels. Morgan asks for Investment Judgment, and it opens into its three skills. As in the step image
// (DefineStep1Anim.tsx), the cells are a schematic, blurred on purpose. The camera moves in on the tab, the knowledge
// base and the framework (ARC Visual System, section 10). Sample people and wording, masked competencies. The words on
// screen are the words spoken.
import type { ReactNode } from "react";
import { BookOpen, Building2, Landmark, Users, ChevronRight } from "lucide-react";
import { EVALUATOR, FRAMEWORK } from "@/content/sampleProduct";
import { StatusPill } from "../../primitives";
import { LEVELS, filler } from "../../steps/anim";
import { FilmStage, FilmFrame, FilmBody, AgentColumn, WorkPanel, AgentTurn, YouTurn, Spoken, appear, shown, cues, orbAt } from "../FilmApp";
import { buildTimeline, type FilmScript } from "../film";
import script from "../scripts/define-1.json";
import voice from "../scripts/define-1.voice.json";

export const tl = buildTimeline(script as unknown as FilmScript, voice);
const { at, line, vEnd } = cues(tl);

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

/** The knowledge base: CraftArc's leadership development experts frame their two sources (as in the step image). */
function KnowledgeBase({ t }: { t: number }) {
  return (
    <div className="f-define-1-kb" data-cam="kb">
      <div className="f-define-1-kbhead">
        <span className="ck-sc-ic" style={{ marginBottom: 0 }}><Users className="ck-ico" aria-hidden="true" /></span>
        <span><b>CraftArc leadership development experts</b><span>Collective knowledge in leadership development</span></span>
      </div>
      <div className="f-define-1-srcs">
        {SOURCES.map(({ icon: Icon, label, sub }, i) => (
          <div key={label} className="ck-card f-define-1-src" style={appear(t, at("kb", 250 + i * 550))}>
            <span className="ck-theme-ic"><Icon className="ck-ico" aria-hidden="true" /></span>
            <b>{label}</b>
            <span>{sub}</span>
          </div>
        ))}
      </div>
      <div className="f-define-1-kbbar" style={appear(t, at("kb", 1500))}>
        <BookOpen className="ck-ico" aria-hidden="true" />
        <span><b>CraftArc knowledge base</b> · frameworks inspired by industry leaders and global institutions</span>
      </div>
    </div>
  );
}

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
              {LEVELS.map((l, j) => <div key={l} className="ck-fgrid-c" style={st}><span className="ck-blur">{filler(i * 2 + j)}. {filler(i + j + 3)}.</span></div>)}
            </div>
          );
        })}
      </div>
    </>
  );
}

export default function Scene({ t }: { t: number }) {
  const split = t >= at("open", 900);
  const view = !split ? null : t < at("grid", 300) ? "kb" : t < at("skills", 1400) ? "grid" : "skills";
  const viewFrom = view === "kb" ? at("open", 900) : view === "grid" ? at("grid", 300) : at("skills", 1400);
  const panel: Record<string, { title: ReactNode; right?: ReactNode; body: ReactNode }> = {
    kb: { title: <Head title="CraftArc knowledge base" />, body: <KnowledgeBase t={t} /> },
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
  return (
    <FilmStage tl={tl} t={t}>
      <FilmFrame
        t={t}
        crumbs={["Leadership framework", "Starting point"]}
        user={{ name: EVALUATOR.name, role: EVALUATOR.role, initial: EVALUATOR.initial }}
        title="Leadership framework"
        tabs={[
          { label: "Knowledge base", on: view === "kb", cam: "tabs", tap: at("open", 450) },
          { label: "Framework", on: view === "grid" || view === "skills", cam: "tabs" },
        ]}
      >
        <FilmBody>
          <AgentColumn t={t} width={split ? 400 : 600} side={split} placeholder="Ask about the framework…" live orb={orbAt(tl, t)}>
            <AgentTurn style={appear(t, 0)}>{line("welcome")}</AgentTurn>
            {shown(t, at("sources")) && <AgentTurn style={appear(t, at("sources"))}>{line("sources")}</AgentTurn>}
            {shown(t, at("you1", 200)) && <YouTurn initial={EVALUATOR.initial} style={appear(t, at("you1", 200))}><Spoken tl={tl} t={t} id="you1" /></YouTurn>}
            {shown(t, at("levels")) && <AgentTurn style={appear(t, at("levels"))}>{line("levels")}</AgentTurn>}
            {shown(t, at("you2", 200)) && <YouTurn initial={EVALUATOR.initial} style={appear(t, at("you2", 200))}><Spoken tl={tl} t={t} id="you2" /></YouTurn>}
            {shown(t, at("ready")) && <AgentTurn style={appear(t, at("ready"))}>{line("ready")}</AgentTurn>}
          </AgentColumn>
          {p && (
            <WorkPanel t={t} style={appear(t, at("open", 900))} title={p.title} right={p.right}>
              <div key={view} className="f-define-1-view" style={appear(t, viewFrom)}>{p.body}</div>
            </WorkPanel>
          )}
        </FilmBody>
      </FilmFrame>
    </FilmStage>
  );
}
