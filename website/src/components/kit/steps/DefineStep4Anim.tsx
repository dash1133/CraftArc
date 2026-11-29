"use client";
// How it works · Define step 4, simulated (Dash, 30 Nov 2026): the same standard carried into every language. Three
// self-reviews by voice, in English, Japanese and German: the same underwriting question about a deal, a different deal
// and answer each time in the person's own language, and the same follow-up question. Sample people, deals and wording.
import { StepFrame, stepHeading, type OrbState } from "../parts";
import { useLoopClock } from "../useLoopClock";
import { VoiceSession, AgentSays, PersonSays } from "./VoiceSession";
import { SceneDots } from "./anim";

type Session = { lang: string; who: string; initial: string; placeholder: string; ask: string; answer: string; follow: string };
const SESSIONS: Session[] = [
  {
    lang: "EN", who: "Alex Kim · Managing Director · New York", initial: "A",
    placeholder: "Tell me about your work this review period…",
    ask: "In the Cedar deal, could you highlight your role in underwriting?",
    answer: "I stress-tested customer churn, and we walked away from the auction.",
    follow: "Which assumptions did you test, and what made you walk away?",
  },
  {
    lang: "日本語", who: "田中 由紀 · マネージング・ディレクター · 東京", initial: "田",
    placeholder: "今回の評価期間の仕事について教えてください…",
    ask: "Kite案件で、アンダーライティングにおけるあなたの役割を教えていただけますか？",
    answer: "はい。需要予測が楽観的すぎると判断し、売上計画を見直して入札価格を下げました。",
    follow: "具体的にどの前提を見直し、価格をどのように調整したのか説明していただけますか？",
  },
  {
    lang: "DE", who: "Lena Vogel · Managing Director · Frankfurt", initial: "L",
    placeholder: "Erzählen Sie mir von Ihrer Arbeit in diesem Zeitraum…",
    ask: "Könnten Sie beim Linden-Deal Ihre Rolle beim Underwriting beschreiben?",
    answer: "Ja. Ich habe die Synergien im Business Case halbiert, und wir haben unser Angebot gesenkt.",
    follow: "Welche Synergien haben Sie genau gekürzt, und wie hat sich das auf den Preis ausgewirkt?",
  },
];
const SEG = 8600; // ask at 0, answer at 2600, follow-up at 5600, then hold
const PERIOD = SEG * SESSIONS.length;

function orbAt(t: number): OrbState {
  return t >= 2600 && t < 5400 ? "listening" : "speaking";
}

export function DefineStep4() {
  const { ref, t } = useLoopClock(PERIOD, SEG + 7600);
  const seg = Math.min(SESSIONS.length - 1, Math.floor(t / SEG));
  const inSeg = t - seg * SEG;
  return (
    <div ref={ref} style={{ width: "100%", height: "100%" }}>
      <StepFrame heading={stepHeading("Define", 4)} dots={<SceneDots count={SESSIONS.length} active={seg} />}>
        <div style={{ height: 302, position: "relative" }}>
          {SESSIONS.map((s, i) => {
            const on = i === seg;
            const local = on ? inSeg : 0;
            return (
              <div key={s.lang} className={`ck-scene ${on ? "ck-scene-on" : ""}`} aria-hidden={!on}>
                <VoiceSession who={s.who} lang={s.lang} orb={on ? orbAt(local) : "speaking"} placeholder={s.placeholder}>
                  {on && <AgentSays>{s.ask}</AgentSays>}
                  {on && local >= 2600 && <PersonSays initial={s.initial}>{s.answer}</PersonSays>}
                  {on && local >= 5600 && <AgentSays>{s.follow}</AgentSays>}
                </VoiceSession>
              </div>
            );
          })}
        </div>
      </StepFrame>
    </div>
  );
}
