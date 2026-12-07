"use client";
// How it works · Define step 2 as a film: make the framework your own. How a team's own picture of what great looks like
// becomes one framework is an idea, not a screen anyone uses, so the film opens on the concept frame (ARC Visual
// System, section 10; Dash, 7 Dec 2026). The CraftArc Agent says, aloud, that every leadership team already has that
// picture, written down or not, and four inputs appear: a structured leadership model, unstructured leadership
// discussions, employee feedback and past employee surveys. It says it turns them into one framework and checks it,
// and the inputs flow into the agent, which ticks off its three checks as it names them: alignment to best practices,
// internal consistency and situational coverage. Out comes the firm's leadership model: the ratings, the competencies
// and skills, and a knowledge base. Then the film moves into the app, where the model waits for Morgan Hale's review,
// and Morgan answers. As in the step image (DefineStep2Anim.tsx), the cells are a schematic, blurred on purpose. Sample
// people and wording, masked competencies. The words on screen are the words spoken.
import type { CSSProperties, ReactNode } from "react";
import { LayoutGrid, MessagesSquare, MessageCircle, ClipboardList, Check, Gauge, BookOpen } from "lucide-react";
import { EVALUATOR, LEVELS } from "@/content/sampleProduct";
import { StatusPill } from "../../primitives";
import { VoiceOrb } from "../../parts";
import { SchematicGrid } from "../../steps/anim";
import { FilmStage, FilmFrame, FilmBody, AgentColumn, WorkPanel, AgentTurn, YouTurn, Spoken, ConceptFrame, ConceptThenApp, Flowing, curvePath, appear, shown, cues, orbAt } from "../FilmApp";
import { buildTimeline, type FilmScript } from "../film";
import script from "../scripts/define-2.json";
import voice from "../scripts/define-2.voice.json";

export const tl = buildTimeline(script as unknown as FilmScript, voice);
const { at, line, beat, vStart, vEnd } = cues(tl);
/** The poster: the finished diagram on the concept frame. */
export const poster = at("concept", 700);

const INPUTS = [
  { icon: LayoutGrid, label: "Structured leadership model" },
  { icon: MessagesSquare, label: "Unstructured leadership discussions" },
  { icon: MessageCircle, label: "Employee feedback" },
  { icon: ClipboardList, label: "Past employee surveys" },
];
const CHECKS = ["Alignment to best practices", "Internal consistency", "Situational coverage"];

/* ---------------- the concept: from the team's picture to one framework ---------------- */

/** The diagram, in the concept frame's pixels: the four inputs on the left, the agent in the middle, the model on the
 *  right, joined left to right. */
const ST = { w: 1440, h: 620 };
const MIDY = 310;
const IN_W = 410;
const IN_H = 92;
const IN_GAP = 148;
const IN_TOP = MIDY - (IN_H + IN_GAP * (INPUTS.length - 1)) / 2;
const AG_BOX = { x: 520, y: MIDY - 118, w: 400, h: 236 };
const MD_BOX = { x: 1010, y: MIDY - 172, w: 430, h: 344 };
const IN_OUT: [number, number][] = INPUTS.map((_, i) => [IN_W, IN_TOP + IN_H / 2 + i * IN_GAP]);
const AG_IN: [number, number] = [AG_BOX.x, MIDY];
const AG_OUT: [number, number] = [AG_BOX.x + AG_BOX.w, MIDY];
const MD_IN: [number, number] = [MD_BOX.x - 8, MIDY];
const place = (b: { x: number; y: number; w: number; h: number }): CSSProperties => ({ left: b.x, top: b.y, width: b.w, minHeight: b.h });

function ModelRow({ icon: Icon, name, sub, children, style }: { icon: typeof Gauge; name: string; sub: string; children?: ReactNode; style?: CSSProperties }) {
  return (
    <div className="f-define-2-crow" style={style}>
      <span className="cf-ic"><Icon className="ck-ico" aria-hidden="true" /></span>
      <span className="f-define-2-crt"><b>{name}</b><span>{sub}</span>{children}</span>
    </div>
  );
}

function Concept({ t }: { t: number }) {
  const pic = beat("picture");
  const turn = beat("turn");
  const inAt = INPUTS.map((_, i) => vStart("picture") + (pic.voiceMs ?? 0) * (0.15 + i * 0.2));
  const agAt = at("turn", 150);
  // each check starts as the agent names it, and is done a moment later
  const ckAt = [0.5, 0.72, 0.9].map((f) => vStart("turn") + (turn.voiceMs ?? 0) * f);
  const checking = t >= ckAt[0];
  const mdAt = at("model", 500);
  const flowEnd = at("toapp");
  return (
    <div className="cf-stage" style={{ width: ST.w, height: ST.h }}>
      <svg width={ST.w} height={ST.h} aria-hidden="true">
        {IN_OUT.map((a, i) => (
          <g key={i}>
            <path className={`cf-line ${t >= agAt ? "cf-lit" : ""}`} d={curvePath(a, AG_IN)} style={appear(t, Math.max(inAt[i] + 200, agAt))} />
            <Flowing t={t} a={a} b={AG_IN} from={agAt + 300} until={ckAt[0]} every={1300} n={2} />
          </g>
        ))}
        <path className={`cf-line ${t >= mdAt ? "cf-lit" : ""}`} d={curvePath(AG_OUT, MD_IN)} style={appear(t, at("model", 100))} />
        <polygon className={`cf-arrow ${t >= mdAt ? "cf-lit" : ""}`} points={`${MD_IN[0]},${MIDY - 7} ${MD_IN[0] + 9},${MIDY} ${MD_IN[0]},${MIDY + 7}`} style={appear(t, at("model", 100))} />
        <Flowing t={t} a={AG_OUT} b={MD_IN} from={at("model", 100)} until={flowEnd} />
      </svg>
      {INPUTS.map(({ icon: Icon, label }, i) => (
        <div key={label} className="cf-node f-define-2-in" style={{ ...place({ x: 0, y: IN_TOP + i * IN_GAP, w: IN_W, h: IN_H }), ...appear(t, inAt[i]) }}>
          <div className="cf-head"><span className="cf-ic"><Icon className="ck-ico" aria-hidden="true" /></span><span className="cf-t"><b>{label}</b></span></div>
        </div>
      ))}
      <div className="cf-node cf-agent" style={{ ...place(AG_BOX), ...appear(t, agAt) }}>
        <div className="cf-head">
          <VoiceOrb state={checking && t < vEnd("turn") + 600 ? "thinking" : "listening"} size={46} />
          <span className="cf-t"><b>CraftArc Agent</b><span>{checking ? "Checking the framework" : "Turns your inputs into one framework"}</span></span>
        </div>
        <div className="cf-checks">
          {CHECKS.map((c, i) => {
            const started = t >= ckAt[i];
            const done = t >= ckAt[i] + 700;
            return (
              <div key={c} className="cf-check" style={{ opacity: started ? 1 : 0.45 }}>
                <span className={`cf-check-ic ${done ? "cf-done" : started ? "cf-busy" : ""}`}>{done && <Check className="ck-ico" aria-hidden="true" />}</span>
                {c}
              </div>
            );
          })}
        </div>
      </div>
      <div className="cf-node" style={{ ...place(MD_BOX), ...appear(t, mdAt) }}>
        <div className="cf-head"><span className="cf-t"><b>Your firm’s leadership model</b><span>Built from your inputs</span></span></div>
        <ModelRow icon={Gauge} name="Ratings" sub="Three levels, the same for every skill" style={appear(t, mdAt + 400)} />
        <ModelRow icon={LayoutGrid} name="Competencies and skills" sub="What great looks like, at every level" style={appear(t, mdAt + 800)} />
        <ModelRow icon={BookOpen} name="Knowledge base" sub="Deeper guidance from your policies" style={appear(t, mdAt + 1200)} />
      </div>
    </div>
  );
}

/* ---------------- the app: the model, ready for Morgan's review ---------------- */

function Head({ title, sub }: { title: string; sub?: string }) {
  return <span className="f-define-2-head"><b>{title}</b>{sub}</span>;
}

function AppModelRow({ icon: Icon, name, line: text, children, block }: { icon: typeof Gauge; name: string; line: string; children?: ReactNode; block?: boolean }) {
  return (
    <div className="f-define-2-row">
      <div className="f-define-2-rowh">
        <span className="ck-theme-ic"><Icon className="ck-ico" aria-hidden="true" /></span>
        <span><b>{name}</b><span>{text}</span></span>
        {!block && children}
      </div>
      {block && children}
    </div>
  );
}

/** The firm's leadership model in the app, built by the agent from the inputs: ratings, competencies and skills,
 *  knowledge base. */
function Model() {
  return (
    <div className="f-define-2-model" data-cam="model">
      <AppModelRow icon={Gauge} name="Ratings" line="Three levels, the same for every skill">
        <span className="f-define-2-lvls">{LEVELS.map((l) => <span key={l} className="ck-lvl ck-lvl-none">{l}</span>)}</span>
      </AppModelRow>
      <AppModelRow icon={LayoutGrid} name="Competencies and skills" line="What great looks like, at every level" block>
        <SchematicGrid first="Competency" groups={[{ rows: ["Investment Judgment", "People Leadership", "AI & Data Fluency"] }]} />
      </AppModelRow>
      <AppModelRow icon={BookOpen} name="Knowledge base" line="Deeper guidance from your policies and approved leadership discussions" />
    </div>
  );
}

export default function Scene({ t }: { t: number }) {
  const app = (
    <FilmFrame
      t={t}
      crumbs={["Leadership framework", "Your firm’s model"]}
      user={{ name: EVALUATOR.name, role: EVALUATOR.role, initial: EVALUATOR.initial }}
      title="Your firm’s leadership model"
      tabs={[
        { label: "Inputs", cam: "tabs" },
        { label: "Leadership model", on: true, cam: "tabs" },
      ]}
      status={<StatusPill kind="progress">In progress</StatusPill>}
    >
      <FilmBody>
        <AgentColumn t={t} width={400} side placeholder="Ask about your model…" live orb={orbAt(tl, t)}>
          {shown(t, at("ready")) && <AgentTurn style={appear(t, at("ready"))}>{line("ready")}</AgentTurn>}
          {shown(t, at("you2", 200)) && <YouTurn initial={EVALUATOR.initial} style={appear(t, at("you2", 200))}><Spoken tl={tl} t={t} id="you2" /></YouTurn>}
        </AgentColumn>
        <WorkPanel
          t={t}
          title={<Head title="Your firm’s leadership model" sub="Built by the CraftArc Agent from your inputs" />}
          right={<StatusPill kind="progress">Ready for your review</StatusPill>}
        >
          <div className="f-define-2-view"><Model /></div>
        </WorkPanel>
      </FilmBody>
    </FilmFrame>
  );
  return (
    <FilmStage tl={tl} t={t}>
      <ConceptThenApp t={t} from={at("toapp")} concept={<ConceptFrame tl={tl} t={t}><Concept t={t} /></ConceptFrame>} app={app} />
    </FilmStage>
  );
}
