"use client";
// How it works · Define step 3 as a product film: the thinking behind the standard, at work in a self-review. Alex Kim,
// a Managing Director, talks to the CraftArc Agent by voice. The agent asks about their underwriting on the Harbor deal,
// and they ask first what is expected of them, then what "holding a deal to its downside case" means. The agent checks
// its knowledge base (the leadership framework, HR policies and approved leadership discussions: the camera moves in on
// the sources and the orb while it checks) and quotes two references exactly, each with its source, so the answer is
// the firm's own thinking. As in the step image (DefineStep3Anim.tsx), voice is live from the start and the conversation
// sits on the orb, newest turn last. Sample people and wording, masked competencies. The words on screen are the words
// spoken.
import type { CSSProperties } from "react";
import { BookOpen, FileText, MessagesSquare, Check } from "lucide-react";
import { FilmStage, FilmFrame, FilmBody, AgentColumn, AgentTurn, YouTurn, Spoken, appear, shown, cues, orbAt } from "../FilmApp";
import { buildTimeline, type FilmScript } from "../film";
import script from "../scripts/define-3.json";
import voice from "../scripts/define-3.voice.json";

export const tl = buildTimeline(script as unknown as FilmScript, voice);
const { beat, at, line, vStart, vEnd } = cues(tl);

const PERSON = { name: "Alex Kim", role: "Managing Director", initial: "A" };
const SOURCES = [
  { icon: BookOpen, label: "Leadership framework" },
  { icon: FileText, label: "HR policies" },
  { icon: MessagesSquare, label: "Approved leadership discussions" },
];
/** The opening of the first quote line, then the quote itself, as the agent says them. */
const [LEAD, QUOTE1] = line("quote1").split(/(?<=and I quote\.) /);
const QUOTE2 = line("quote2");

/** When the agent reaches `phrase` in line `id`: the share of the line's letters before it, as Spoken counts them. */
function sayAt(id: string, phrase: string) {
  const text = line(id);
  const letters = (s: string) => s.split(" ").join("").length;
  return vStart(id) + (letters(text.slice(0, text.indexOf(phrase))) / letters(text)) * (beat(id).voiceMs ?? 0);
}

function Quote({ text, source, style }: { text: string; source: string; style?: CSSProperties }) {
  return (
    <div className="ck-quote f-define-3-quote" style={style}>
      <q>{text}</q>
      <span>{source}</span>
    </div>
  );
}

export default function Scene({ t }: { t: number }) {
  const q1 = sayAt("quote1", QUOTE1);
  return (
    <FilmStage tl={tl} t={t}>
      <FilmFrame
        t={t}
        crumbs={["My Reviews", "Self-review"]}
        user={PERSON}
        title="Self-review"
      >
        <FilmBody>
          <div className="f-define-3-wrap">
            <AgentColumn
              t={t}
              placeholder="Tell me about your work this review period…"
              live
              orb={orbAt(tl, t, [[vEnd("lookup"), vStart("quote1")]])}
            >
              <AgentTurn style={appear(t, 0)}>{line("ask")}</AgentTurn>
              {shown(t, at("you1", 200)) && <YouTurn initial={PERSON.initial} style={appear(t, at("you1", 200))}><Spoken tl={tl} t={t} id="you1" /></YouTurn>}
              {shown(t, at("bar")) && <AgentTurn style={appear(t, at("bar"))}>{line("bar")}</AgentTurn>}
              {shown(t, at("you2", 200)) && <YouTurn initial={PERSON.initial} style={appear(t, at("you2", 200))}><Spoken tl={tl} t={t} id="you2" /></YouTurn>}
              {shown(t, at("lookup")) && (
                <AgentTurn cam="lookup" style={appear(t, at("lookup"))}>
                  {line("lookup")}
                  <span className="f-define-3-srcs">
                    {SOURCES.map(({ icon: Icon, label }, i) => {
                      const done = t >= at("check", 500 + i * 550);
                      return (
                        <span key={label} className={`ck-src f-define-3-src ${done ? "f-define-3-on" : ""}`}>
                          {done ? <Check className="ck-ico" aria-hidden="true" /> : <Icon className="ck-ico" aria-hidden="true" />}{label}
                        </span>
                      );
                    })}
                  </span>
                </AgentTurn>
              )}
              {shown(t, at("quote1")) && (
                <AgentTurn style={appear(t, at("quote1"))}>
                  {LEAD.replace(/\.$/, ":")}
                  {shown(t, q1) && <Quote text={QUOTE1} source="Approved leadership discussion · 12 Mar 2026" style={appear(t, q1)} />}
                  {shown(t, vStart("quote2")) && <Quote text={QUOTE2} source="HR policy · Ratings handbook, section 2" style={appear(t, vStart("quote2"))} />}
                </AgentTurn>
              )}
              <div className="f-define-3-room" />
            </AgentColumn>
          </div>
        </FilmBody>
      </FilmFrame>
    </FilmStage>
  );
}
