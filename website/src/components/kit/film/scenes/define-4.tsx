"use client";
// How it works · Define step 4 as a product film: the same message, in every language. Three Managing Directors in
// three offices start their self-review by voice, each in their own language, and the CraftArc Agent asks each the
// same question about their role in underwriting a deal. Alex Kim answers in English, and the agent asks for the
// specifics. Then the screen passes to Julien Moreau in Paris, in French, and to Diego Navarro in Madrid, in Spanish:
// the same question, a different deal and answer. Beside the conversation, the knowledge base the agent carries into
// each one stays the same in every language: the leadership framework, HR policies and the approved leadership
// discussions (with the references from Define step 3), and its sources light up as the agent asks. The camera moves
// in on the person, the language and the knowledge base as the screen changes.
// The step image (DefineStep4Anim) shows English, Japanese and German. The offline voices here cannot speak Japanese or
// German, so the film uses French and Spanish (each line in that language's voice). Sample people, deals and wording.
// The words on screen are the words spoken.
import { Globe, BookOpen, FileText } from "lucide-react";
import { FilmStage, FilmFrame, FilmBody, AgentColumn, WorkPanel, AgentTurn, YouTurn, Spoken, appear, shown, cues, orbAt } from "../FilmApp";
import { buildTimeline, type FilmScript } from "../film";
import script from "../scripts/define-4.json";
import voice from "../scripts/define-4.voice.json";

export const tl = buildTimeline(script as unknown as FilmScript, voice);
const { at, end, line } = cues(tl);

type Session = {
  lang: string;
  user: { name: string; role: string; initial: string };
  placeholder: string;
  turns: { id: string; you?: boolean }[];
};
const SESSIONS: Session[] = [
  {
    lang: "English",
    user: { name: "Alex Kim", role: "Managing Director, New York", initial: "A" },
    placeholder: "Tell me about your work this review period…",
    turns: [{ id: "ask-en" }, { id: "you-en", you: true }, { id: "follow-en" }],
  },
  {
    lang: "Français",
    user: { name: "Julien Moreau", role: "Managing Director, Paris", initial: "J" },
    placeholder: "Parlez-moi de votre travail sur cette période d’évaluation…",
    turns: [{ id: "ask-fr" }, { id: "you-fr", you: true }],
  },
  {
    lang: "Español",
    user: { name: "Diego Navarro", role: "Managing Director, Madrid", initial: "D" },
    placeholder: "Hábleme de su trabajo en este periodo de evaluación…",
    turns: [{ id: "ask-es" }, { id: "you-es", you: true }],
  },
];
/** Each screen hands over to the next while the camera is on the person and the language: its turns fade out as the
 *  switch begins, and the next person, language and composer take over at SWAP. */
const SWITCHES = ["to-fr", "to-es"];
const SWAP = [0, ...SWITCHES.map((id) => at(id, 1300))];
const FADE_OUT = [...SWITCHES.map((id) => at(id)), Infinity];
/** The agent's questions: while it asks, the sources it draws on light up one by one. */
const ASKS = ["ask-en", "ask-fr", "ask-es"];

/** The knowledge base: the same three sources in every language (the references are Define step 3's). */
const SOURCES = [
  {
    icon: BookOpen, name: "Leadership framework", meta: "Version 2 · Investment Judgment · Underwriting Discipline",
    lead: "Distinctive, the target for Managing Directors.",
    text: "Holds every deal to its downside case. Colleagues bring their cases to test.",
  },
  {
    icon: FileText, name: "HR policies", meta: "Ratings handbook, section 2",
    quote: "Distinctive means colleagues have seen the person change a price, a structure or a decision because of their own downside analysis.",
  },
  {
    icon: BookOpen, name: "Approved leadership discussions", meta: "Leadership offsite · 12 Mar 2026",
    quote: "If the price only works on the base case, we have not underwritten it. The deal has to hold if the plan slips a year.",
  },
];

/** A quick dip to white over what changes at each swap (0 to 1), so the name and the language cross over gently. */
function dip(t: number) {
  return Math.max(0, ...SWAP.slice(1).map((s) => 1 - Math.abs(t - s) / 320));
}

export default function Scene({ t }: { t: number }) {
  const s = SWAP.reduce((n, from, i) => (t >= from ? i : n), 0);
  const ses = SESSIONS[s];
  const d = dip(t);
  return (
    <FilmStage tl={tl} t={t}>
      <FilmFrame
        t={t}
        crumbs={["My Reviews", "Self-review"]}
        user={ses.user}
        title="Self-review"
        status={
          <span className="ck-lang ck-lang-on f-define-4-lang" data-cam="lang" style={{ opacity: 1 - d }}>
            <Globe className="ck-ico" aria-hidden="true" />{ses.lang}
          </span>
        }
        overlay={<div className="f-define-4-who" data-cam="who" style={{ opacity: d }} aria-hidden="true" />}
      >
        <FilmBody>
          <AgentColumn t={t} width={560} side placeholder={ses.placeholder} live orb={orbAt(tl, t)}>
            {ses.turns.map(({ id, you }) => {
              const from = at(id, you ? 200 : 0);
              if (!shown(t, from)) return null;
              const st = appear(t, from, FADE_OUT[s]);
              return you
                ? <YouTurn key={id} initial={ses.user.initial} style={st}><Spoken tl={tl} t={t} id={id} /></YouTurn>
                : <AgentTurn key={id} style={st}>{line(id)}</AgentTurn>;
            })}
          </AgentColumn>
          <WorkPanel title="Knowledge base" right={<span className="f-define-4-same">Same sources in every language</span>}>
            <div className="f-define-4-kb" data-cam="kb">
              {SOURCES.map((x, i) => {
                const lit = ASKS.some((id) => t >= at(id, 500 + i * 450) && t < end(id));
                return (
                  <div key={x.name} className={`f-define-4-src ${lit ? "f-define-4-lit" : ""}`} data-cam={i === 0 ? "kb1" : undefined}>
                    <span className="ck-theme-ic"><x.icon className="ck-ico" aria-hidden="true" /></span>
                    <div className="f-define-4-srcb">
                      <b>{x.name}</b>
                      <span className="f-define-4-meta">{x.meta}</span>
                      {x.quote
                        ? <div className="ck-quote"><q>{x.quote}</q></div>
                        : <p><b>{x.lead}</b> {x.text}</p>}
                    </div>
                  </div>
                );
              })}
            </div>
          </WorkPanel>
        </FilmBody>
      </FilmFrame>
    </FilmStage>
  );
}
