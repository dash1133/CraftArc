"use client";
// How it works · Define step 4 as a film: the same message, in every language. That the agent carries one standard
// into every language is an idea, not a screen anyone uses, so the whole film plays on the concept frame (ARC Visual
// System, section 10; Dash, 7 Dec 2026). The knowledge base sits at the top: the leadership framework, the HR policies
// and the approved leadership discussions. The CraftArc Agent says, aloud, that it carries them into every language,
// and each source lights as it is named. Three Managing Directors in three offices appear below, each joined to the
// same knowledge base. The agent asks each the same question about their role in underwriting a deal, in their own
// language, and each answers in their own voice: Alex Kim in English, Julien Moreau in French and Diego Navarro in
// Spanish. While the agent asks, the sources light one by one and flow down to that person. The camera stays on the
// whole frame. The step image (DefineStep4Anim) shows English, Japanese and German. The offline voices here cannot
// speak Japanese or German, so the film uses French and Spanish (each line in that language's voice). Sample people,
// deals and wording. The words on screen are the words spoken.
import type { CSSProperties } from "react";
import { Globe, BookOpen, FileText, MessagesSquare } from "lucide-react";
import { ConceptFrame, FilmStage, Flowing, Spoken, appear, cues, curvePath, shown } from "../FilmApp";
import { buildTimeline, type FilmScript } from "../film";
import script from "../scripts/define-4.json";
import voice from "../scripts/define-4.voice.json";

export const tl = buildTimeline(script as unknown as FilmScript, voice);
const { at, end, line, beat, vStart } = cues(tl);
/** The poster: all three conversations, joined to the same knowledge base. */
export const poster = at("end", 1400);

const SOURCES = [
  { icon: BookOpen, name: "Leadership framework" },
  { icon: FileText, name: "HR policies" },
  { icon: MessagesSquare, name: "Approved leadership discussions" },
];
const PEOPLE = [
  { lang: "English", name: "Alex Kim", place: "New York", initial: "A", ask: "ask-en", you: "you-en" },
  { lang: "Français", name: "Julien Moreau", place: "Paris", initial: "J", ask: "ask-fr", you: "you-fr" },
  { lang: "Español", name: "Diego Navarro", place: "Madrid", initial: "D", ask: "ask-es", you: "you-es" },
];

/** The diagram, in the concept frame's pixels: the knowledge base on top, the three people below, each joined to it. */
const ST = { w: 1440, h: 604 };
const KB_BOX = { x: 160, y: 0, w: 1120, h: 168 };
const CARD = { y: 262, w: 450, h: 342, gap: 45 };
const cardX = (i: number) => i * (CARD.w + CARD.gap);
const KB_OUT: [number, number][] = [0, 1, 2].map((i) => [KB_BOX.x + KB_BOX.w * (0.3 + i * 0.2), KB_BOX.y + KB_BOX.h]);
const CARD_IN: [number, number][] = [0, 1, 2].map((i) => [cardX(i) + CARD.w / 2, CARD.y - 8]);
const place = (b: { x: number; y: number; w: number; h: number }): CSSProperties => ({ left: b.x, top: b.y, width: b.w, minHeight: b.h });

export default function Scene({ t }: { t: number }) {
  const intro = beat("intro");
  const iv = intro.voiceMs ?? 0;
  // the sources light as the agent names them, and the people appear at "into every language"
  const named = [0.2, 0.42, 0.68].map((f) => vStart("intro") + iv * f);
  const peopleAt = vStart("intro") + iv * 0.84;
  const active = PEOPLE.findIndex((p) => t >= at(p.ask) && t < end(p.you));
  const asking = PEOPLE.findIndex((p) => t >= at(p.ask) && t < end(p.ask));
  const lit = (i: number) =>
    (t >= named[i] && t < end("intro")) || (asking >= 0 && t >= at(PEOPLE[asking].ask, 500 + i * 450));
  return (
    <FilmStage tl={tl} t={t}>
      <ConceptFrame tl={tl} t={t}>
        <div className="cf-stage" style={{ width: ST.w, height: ST.h }}>
          <svg width={ST.w} height={ST.h} aria-hidden="true">
            {PEOPLE.map((p, i) => (
              <g key={p.lang}>
                <path className={`cf-line ${t >= at(p.ask) ? "cf-lit" : ""}`} d={curvePath(KB_OUT[i], CARD_IN[i], true)} style={appear(t, peopleAt + i * 250)} />
                <polygon className={`cf-arrow ${t >= at(p.ask) ? "cf-lit" : ""}`} points={`${CARD_IN[i][0] - 7},${CARD_IN[i][1]} ${CARD_IN[i][0]},${CARD_IN[i][1] + 9} ${CARD_IN[i][0] + 7},${CARD_IN[i][1]}`} style={appear(t, peopleAt + i * 250)} />
                <Flowing t={t} a={KB_OUT[i]} b={CARD_IN[i]} from={at(p.ask, 300)} until={end(p.ask)} down />
              </g>
            ))}
          </svg>
          <div className="cf-node f-define-4-kb" style={{ ...place(KB_BOX), ...appear(t, 200) }}>
            <div className="cf-head">
              <span className="cf-ic"><BookOpen className="ck-ico" aria-hidden="true" /></span>
              <span className="cf-t"><b>Knowledge base</b><span>The same sources in every language</span></span>
            </div>
            <div className="f-define-4-srcs">
              {SOURCES.map(({ icon: Icon, name }, i) => (
                <span key={name} className={`f-define-4-src ${lit(i) ? "f-define-4-lit" : ""}`}><Icon className="ck-ico" aria-hidden="true" />{name}</span>
              ))}
            </div>
          </div>
          {PEOPLE.map((p, i) => (
            <div key={p.lang} className={`cf-node f-define-4-card ${active === i ? "cf-on" : ""}`} style={{ ...place({ x: cardX(i), y: CARD.y, w: CARD.w, h: CARD.h }), ...appear(t, peopleAt + i * 250) }}>
              <div className="f-define-4-who">
                <span className="f-define-4-av">{p.initial}</span>
                <span className="f-define-4-nm"><b>{p.name}</b><span>Managing Director · {p.place}</span></span>
                <span className={`f-define-4-lang ${active === i ? "f-define-4-lang-on" : ""}`}><Globe className="ck-ico" aria-hidden="true" />{p.lang}</span>
              </div>
              {shown(t, at(p.ask)) && (
                <div className="f-define-4-ask" style={appear(t, at(p.ask))}><i className="ck-orb" aria-hidden="true" /><span>{line(p.ask)}</span></div>
              )}
              {shown(t, at(p.you, 200)) && (
                <div className="f-define-4-you" style={appear(t, at(p.you, 200))}><span><Spoken tl={tl} t={t} id={p.you} /></span><i aria-hidden="true">{p.initial}</i></div>
              )}
            </div>
          ))}
        </div>
      </ConceptFrame>
    </FilmStage>
  );
}
