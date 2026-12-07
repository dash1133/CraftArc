"use client";
// How it works · Assess step 1 as a product film (Dash, 6 Dec 2026, the pilot for all 21 steps): the self-review in
// the app's standard frame. The film opens on the whole app, and the agent asks, aloud, for email and calendar (Dash,
// 7 Dec 2026: "the agent's first line should have voice"). The person opens the connectors menu from "+" and connects
// Outlook mail and calendar, a toast confirms it, then they turn on Voice mode. The CraftArc Agent speaks its own lines:
// the story of their year from email and calendar, with sources, and a question. The person adds something hard, the
// agent takes it on board and suggests who to ask for feedback, and the person answers with a quick reply.
// The person speaks too, in their own voice (Dash, 7 Dec 2026), and their words appear as they say them.
// Sample people, deals and wording. The words on screen are the words spoken.
import { Users } from "lucide-react";
import { SUBJECT } from "@/content/sampleProduct";
import { SourceChip, VoiceOrb, type OrbState } from "../parts";
import { ConnectorsMenu, Toast, QuickReplies } from "../steps/AppShell";
import { FilmStage, FilmFrame, FilmComposer, AgentTurn, YouTurn, appear } from "./FilmApp";
import { buildTimeline, voiceStart, type FilmScript, type TimedBeat } from "./film";
import script from "./scripts/assess-1.json";
import voice from "./scripts/assess-1.voice.json";

export const ASSESS_1 = buildTimeline(script as unknown as FilmScript, voice);
const tl = ASSESS_1;
const beat = (id: string) => tl.beats.find((b) => b.id === id) as TimedBeat;
const at = (id: string, ms = 0) => beat(id).start + ms;
const line = (id: string) => (beat(id) as { text: string }).text;
const COLLEAGUES = ["Lena Ortiz", "Sam Patel", "Ravi Menon"];
/** The height the quick replies take above the composer, in the kit's step-image pixels. */
const TRAY_H = 44;

/** The person's words appear as they say them, in step with their voice line (each word when the share of the line's
 *  letters before it has been spoken). Every word keeps its place, so the turn never changes size. */
function Spoken({ t, id }: { t: number; id: string }) {
  const b = beat(id);
  const words = line(id).split(" ");
  const total = words.join("").length;
  const p = (t - voiceStart(b)) / (b.voiceMs ?? 1);
  let before = 0;
  return (
    <>
      {words.map((w, i) => {
        const shown = p >= 0 && before / total <= p;
        before += w.length;
        return <span key={i} style={{ visibility: shown ? "visible" : "hidden" }}>{w}{i < words.length - 1 ? " " : ""}</span>;
      })}
    </>
  );
}
/** When the person's voice line ends. */
const voiceEnd = (id: string) => voiceStart(beat(id)) + (beat(id).voiceMs ?? 0);

/** The agent's text without the source chips, which sit where they fall in the sentence. */
function harbor() {
  const [a, b] = line("harbor").split(" On Harbor,");
  return <>{a} On <b>Harbor</b>,{b} <SourceChip>Lender thread · Mar</SourceChip></>;
}
function birch() {
  const s = line("birch");
  const i = s.indexOf(" You also");
  const j = s.indexOf(" Is that");
  return (
    <>On <b>Birch</b>{s.slice(8, i)} <SourceChip>IC notes · Jun</SourceChip>{s.slice(i, j)} <SourceChip>Weekly 1:1s</SourceChip>{s.slice(j)}</>
  );
}

export function AssessFilm1({ t }: { t: number }) {
  const live = t >= at("voice", 1100);
  const speaking = tl.beats.some((b) => b.kind === "agent" && t >= voiceStart(b) && t < voiceStart(b) + (b.voiceMs ?? 0));
  const thinking = t >= at("voice", 1300) && t < voiceStart(beat("harbor"));
  const orb: OrbState = speaking ? "speaking" : thinking ? "thinking" : "listening";
  const menuOpen = t >= at("connect", 1100) && t < at("connect", 3300);
  // The quick replies stay open while the person answers, and "Add all three" lights up as they say it. The orb rises
  // to make room while they are open, and settles again after.
  const trayUntil = voiceEnd("you2") + 250;
  const trayLift = Math.min(1, Math.max(0, (t - at("replies")) / 380), Math.max(0, (trayUntil + 260 - t) / 260));
  return (
    <FilmStage tl={tl} t={t}>
      <FilmFrame
        crumbs={["My Reviews", "Self-review"]}
        user={{ name: SUBJECT.name, role: SUBJECT.role, initial: SUBJECT.initial }}
        title="Self-review"
        overlay={
          <div className="film-toast" style={appear(t, at("connected"), at("connected", 2400))}>
            <div className="film-z" data-cam="toast"><Toast title="Outlook connected">CraftArc can now use your email and calendar.</Toast></div>
          </div>
        }
      >
        <div className="film-z" style={{ height: 716 / 1.2273, display: "flex" }}>
          <div className="film-col">
            <div className="film-feed">
              <AgentTurn cam="welcome">{line("welcome")}</AgentTurn>
              <div className="ck-m-done" data-cam="done" style={appear(t, at("connected", 250))}>
                <svg className="ck-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg>
                Outlook mail and calendar connected
              </div>
              <AgentTurn cam="harbor" style={appear(t, at("harbor"))}>{harbor()}</AgentTurn>
              <AgentTurn cam="birch" style={appear(t, at("birch"))}>{birch()}</AgentTurn>
              <YouTurn cam="you1" initial={SUBJECT.initial} style={appear(t, at("you1", 200))}><Spoken t={t} id="you1" /></YouTurn>
              <AgentTurn cam="thanks" style={appear(t, at("thanks"))}>
                {line("thanks").replace(/\.$/, ":")}
                <span style={{ display: "flex", alignItems: "center", gap: 4, flexWrap: "wrap", margin: "5px 0 1px" }}>
                  <Users className="ck-ico" style={{ width: 11, height: 11, color: "var(--ck-ink-2)" }} aria-hidden="true" />
                  {COLLEAGUES.map((n) => <span key={n} className="ck-m-chip">{n}</span>)}
                </span>
              </AgentTurn>
              <YouTurn cam="you2" initial={SUBJECT.initial} style={appear(t, at("you2", 200))}><Spoken t={t} id="you2" /></YouTurn>
            </div>
            <div className="film-dock">
              <div className="film-above">
                <div className="film-orb" data-cam="orb" style={{ ...appear(t, at("voice", 1100)), paddingBottom: 12 + TRAY_H * trayLift }}><VoiceOrb state={orb} size={52} label /></div>
                <div data-cam="tray" style={{ ...appear(t, at("replies"), trayUntil), position: "absolute", left: 0, right: 0, bottom: 0 }}>
                  <QuickReplies options={["Add all three", "Choose who to add"]} picked={t >= voiceStart(beat("you2")) + (beat("you2").voiceMs ?? 0) * 0.35 ? 0 : undefined} />
                </div>
              </div>
              <div className="film-menu" data-cam="menu" style={appear(t, at("connect", 1100), at("connect", 3300))} aria-hidden={!menuOpen}>
                <ConnectorsMenu mail={t >= at("connect", 1900)} calendar={t >= at("connect", 2500)} />
              </div>
              <div data-cam="tray">
                <FilmComposer t={t} placeholder="Tell me about your work this review period…" live={live} plusTap={at("connect", 800)} voiceTap={at("voice", 800)} />
              </div>
              <div className="ck-m-note">AI-generated · you own the final wording</div>
            </div>
          </div>
        </div>
      </FilmFrame>
    </FilmStage>
  );
}
