"use client";
// How it works · Define step 2 as a product film: make the framework your own. The CraftArc Agent asks Morgan Hale, a
// Partner, aloud, for the picture of what great looks like that the team already carries, written down or not. Morgan
// names their inputs: a leadership model, the notes from their leadership discussions, and past employee feedback and
// surveys. The Inputs tab opens beside the conversation and the four inputs flow into the agent, which says what it will
// check, then checks the framework: alignment to best practices, internal consistency and situational coverage. Out
// comes the firm's leadership model, ready for Morgan's review: the ratings, the competencies and skills, and a
// knowledge base. As in the step image (DefineStep2Anim.tsx), the cells are a schematic, blurred on purpose. The camera
// moves in on the inputs, the checks and the model (ARC Visual System, section 10). Sample people and wording, masked
// competencies. The words on screen are the words spoken.
import type { CSSProperties, ReactNode } from "react";
import { LayoutGrid, MessagesSquare, MessageCircle, ClipboardList, Check, Gauge, BookOpen } from "lucide-react";
import { EVALUATOR, LEVELS } from "@/content/sampleProduct";
import { StatusPill } from "../../primitives";
import { SchematicGrid } from "../../steps/anim";
import { FilmStage, FilmFrame, FilmBody, AgentColumn, WorkPanel, AgentTurn, YouTurn, Spoken, appear, shown, cues, orbAt } from "../FilmApp";
import { buildTimeline, type FilmScript } from "../film";
import script from "../scripts/define-2.json";
import voice from "../scripts/define-2.voice.json";

export const tl = buildTimeline(script as unknown as FilmScript, voice);
const { at, line } = cues(tl);

const INPUTS = [
  { icon: LayoutGrid, label: "Structured leadership model" },
  { icon: MessagesSquare, label: "Unstructured leadership discussions" },
  { icon: MessageCircle, label: "Employee feedback" },
  { icon: ClipboardList, label: "Past employee surveys" },
];
const CHECKS = ["Alignment to best practices", "Internal consistency", "Situational coverage"];
/** The flow diagram, in the kit's pixels: four inputs on the left, the agent on the right. */
const IN_W = 280;
const IN_H = 54;
const IN_GAP = 100;
const IN_TOP = 18;
const BOX_X = 470;
const MID = IN_TOP + IN_H / 2 + (IN_GAP * (INPUTS.length - 1)) / 2;

function Head({ title, sub }: { title: string; sub?: string }) {
  return <span className="f-define-2-head"><b>{title}</b>{sub}</span>;
}

/** The inputs flow into the CraftArc Agent, which then checks the framework (as in the step image). */
function Flow({ t }: { t: number }) {
  const checking = t >= at("checks", 300);
  return (
    <div className="f-define-2-flow" data-cam="flow">
      <svg width="760" height="420" viewBox="0 0 760 420" aria-hidden="true">
        {INPUTS.map((_, i) => {
          const y = IN_TOP + IN_H / 2 + i * IN_GAP;
          return (
            <path key={i} className="ck-flowline" d={`M${IN_W} ${y} C ${IN_W + 90} ${y}, ${BOX_X - 90} ${MID}, ${BOX_X} ${MID}`} fill="none" stroke="#90a1b9" strokeWidth="1.6" strokeDasharray="4 5" style={appear(t, at("inputs", 900 + i * 380))} />
          );
        })}
      </svg>
      {INPUTS.map(({ icon: Icon, label }, i) => {
        const st = appear(t, at("inputs", 700 + i * 380));
        return (
          <div key={label} className="ck-input" style={{ ...st, top: IN_TOP + i * IN_GAP, opacity: Math.min(Number(st.opacity), checking ? 0.55 : 1) }}>
            <span className="ck-input-ic"><Icon className="ck-ico" aria-hidden="true" /></span>{label}
          </div>
        );
      })}
      <div className="ck-agentbox" data-cam="agentbox" style={{ top: MID }}>
        <b>CraftArc Agent</b>
        <span>{checking ? "Checking the framework" : "Turns your inputs into one framework"}</span>
        {shown(t, at("turn")) && <div className="ck-checks" style={appear(t, at("turn"))}>
          {CHECKS.map((c, i) => {
            const started = t >= at("checks", 300 + i * 1100);
            const done = t >= at("checks", 1000 + i * 1100);
            return (
              <div key={c} className="ck-check" style={{ opacity: started ? 1 : 0.4 }}>
                <span className={`ck-check-ic ${done ? "ck-done" : started ? "ck-busy" : ""}`}>{done && <Check className="ck-ico" aria-hidden="true" />}</span>
                {c}
              </div>
            );
          })}
        </div>}
      </div>
    </div>
  );
}

function ModelRow({ icon: Icon, name, line: text, children, block, style }: { icon: typeof Gauge; name: string; line: string; children?: ReactNode; block?: boolean; style?: CSSProperties }) {
  return (
    <div className="f-define-2-row" style={style}>
      <div className="f-define-2-rowh">
        <span className="ck-theme-ic"><Icon className="ck-ico" aria-hidden="true" /></span>
        <span><b>{name}</b><span>{text}</span></span>
        {!block && children}
      </div>
      {block && children}
    </div>
  );
}

/** The firm's leadership model, built by the agent from the inputs: ratings, competencies and skills, knowledge base. */
function Model({ t }: { t: number }) {
  return (
    <div className="f-define-2-model" data-cam="model">
      <ModelRow icon={Gauge} name="Ratings" line="Three levels, the same for every skill" style={appear(t, at("model", 500))}>
        <span className="f-define-2-lvls">{LEVELS.map((l) => <span key={l} className="ck-lvl ck-lvl-none">{l}</span>)}</span>
      </ModelRow>
      <ModelRow icon={LayoutGrid} name="Competencies and skills" line="What great looks like, at every level" block style={appear(t, at("model", 950))}>
        <SchematicGrid first="Competency" groups={[{ rows: ["Investment Judgment", "People Leadership", "AI & Data Fluency"] }]} />
      </ModelRow>
      <ModelRow icon={BookOpen} name="Knowledge base" line="Deeper guidance from your policies and approved leadership discussions" style={appear(t, at("model", 1400))} />
    </div>
  );
}

export default function Scene({ t }: { t: number }) {
  const split = t >= at("inputs", 300);
  const view = !split ? null : t < at("model", 300) ? "flow" : "model";
  return (
    <FilmStage tl={tl} t={t}>
      <FilmFrame
        t={t}
        crumbs={["Leadership framework", "Your firm’s model"]}
        user={{ name: EVALUATOR.name, role: EVALUATOR.role, initial: EVALUATOR.initial }}
        title="Your firm’s leadership model"
        tabs={[
          { label: "Inputs", on: view === "flow", cam: "tabs" },
          { label: "Leadership model", on: view === "model", cam: "tabs" },
        ]}
        status={<StatusPill kind="progress">In progress</StatusPill>}
      >
        <FilmBody>
          <AgentColumn t={t} width={split ? 400 : 600} side={split} placeholder="Share what your team already uses…" live orb={orbAt(tl, t)}>
            <AgentTurn style={appear(t, 0)}>{line("ask")}</AgentTurn>
            {shown(t, at("you1", 200)) && <YouTurn initial={EVALUATOR.initial} style={appear(t, at("you1", 200))}><Spoken tl={tl} t={t} id="you1" /></YouTurn>}
            {shown(t, at("turn")) && <AgentTurn style={appear(t, at("turn"))}>{line("turn")}</AgentTurn>}
            {shown(t, at("ready")) && <AgentTurn style={appear(t, at("ready"))}>{line("ready")}</AgentTurn>}
            {shown(t, at("you2", 200)) && <YouTurn initial={EVALUATOR.initial} style={appear(t, at("you2", 200))}><Spoken tl={tl} t={t} id="you2" /></YouTurn>}
          </AgentColumn>
          {view && (
            <WorkPanel
              t={t}
              style={appear(t, at("inputs", 300))}
              title={view === "flow" ? <Head title="Inputs" /> : <Head title="Your firm’s leadership model" sub="Built by the CraftArc Agent from your inputs" />}
              right={view === "model" ? <StatusPill kind="progress">Ready for your review</StatusPill> : undefined}
            >
              <div key={view} className="f-define-2-view" style={appear(t, view === "flow" ? at("inputs", 300) : at("model", 300))}>
                {view === "flow" ? <Flow t={t} /> : <Model t={t} />}
              </div>
            </WorkPanel>
          )}
        </FilmBody>
      </FilmFrame>
    </FilmStage>
  );
}
