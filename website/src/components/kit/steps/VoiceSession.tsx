// A live voice session in the CraftArc app's style (Dash's self-review screen, 30 Nov 2026), as in the website card of the
// ARC Visual System, Draft 4, section 9: the header shrinks to the title, the agent's name and the person; the agent in
// slate 100, the person in light blue with their avatar and "✓ Listening" under each reply; the compact orb with its mode
// beside it, above the live composer (Mute, End voice). Used by the simulated step images.
import type { ReactNode } from "react";
import { VoiceOrb, VoiceComposer, type OrbState } from "../parts";

export function VoiceSession({ task = "Self-review", who, lang, orb, placeholder = "Tell me about your work this review period…", children }: {
  task?: string; who: string; lang?: string; orb: OrbState; placeholder?: string; children: ReactNode;
}) {
  return (
    <div className="ck-card" style={{ height: "100%", display: "grid", gridTemplateRows: "auto minmax(0,1fr) auto", overflow: "hidden" }}>
      <div className="ck-row" style={{ padding: "6px 12px", borderBottom: "1px solid var(--ck-line)", gap: 8 }}>
        <b style={{ fontSize: 12.5 }}>{task}</b><span className="ck-small" style={{ fontSize: 11 }}>CraftArc Agent</span>
        <span className="ck-small" style={{ marginLeft: "auto", fontSize: 11 }}>{who}</span>
        {lang && <span className="ck-lang ck-lang-on">{lang}</span>}
      </div>
      <div className="ck-convo" style={{ padding: "8px 12px 4px" }}>{children}</div>
      <div style={{ display: "grid", justifyItems: "center", gap: 5, padding: "3px 12px 8px" }}>
        <VoiceOrb state={orb} size={24} label inline />
        <div style={{ width: "100%" }}><VoiceComposer compact placeholder={placeholder} /></div>
      </div>
    </div>
  );
}

export function AgentSays({ children }: { children: ReactNode }) {
  return <div className="ck-msg-a ck-fade-in">{children}</div>;
}

export function PersonSays({ initial, children }: { initial: string; children: ReactNode }) {
  return (
    <>
      <div className="ck-msg-u ck-fade-in"><span>{children}</span><i>{initial}</i></div>
      <div className="ck-heard ck-fade-in">✓ Listening</div>
    </>
  );
}
