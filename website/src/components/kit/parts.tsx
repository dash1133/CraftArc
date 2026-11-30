// Shared parts of the CraftArc visual kit: the voice circle, cards, chat bubbles and the step-image frame.
import { createContext, useContext, type ReactNode, type CSSProperties } from "react";
import { Mic, Keyboard, FileText, Check, X } from "lucide-react";
import { AGENT_NAME } from "@/content/sampleProduct";
import { HOW, type PartName } from "@/content/copy";

export type VoiceState = "ready" | "listening" | "thinking" | "speaking";
/** The Voice mode circle from the Assess app. It grows while the agent is live. */
export function VoiceCircle({ state = "ready", size = 40 }: { state?: VoiceState; size?: number }) {
  return (
    <span className={`ck-vc ck-vc-${state}`} style={{ "--d": `${size}px` } as CSSProperties} aria-hidden="true">
      <span className="ck-vc-bars"><i /><i /><i /><i /><i /></span>
    </span>
  );
}

export type OrbState = "speaking" | "listening" | "thinking";
/** The live voice orb from the CraftArc app (Dash's self-review screen, 30 Nov 2026): Speaking and Listening are the two
 *  modes, plus a brief Thinking state while the agent checks its sources. The standard for the live agent everywhere. */
export function VoiceOrb({ state = "speaking", size = 44, label, inline }: { state?: OrbState; size?: number; label?: boolean; inline?: boolean }) {
  const text = state === "speaking" ? "Speaking" : state === "listening" ? "Listening" : "Checking sources";
  return (
    <span className={`ck-orbwrap ${inline ? "ck-orbwrap-inline" : ""}`} aria-label={label ? text : undefined}>
      <span className={`ck-orb ck-orb-${state}`} style={{ "--d": `${size}px` } as CSSProperties} aria-hidden="true" />
      {label && <span className="ck-orb-label">{text}</span>}
    </span>
  );
}

/** The composer while a voice session is live: what to talk about, then Mute and End voice. */
export function VoiceComposer({ placeholder, compact }: { placeholder: string; compact?: boolean }) {
  return (
    <div className={`ck-composer ck-composer-live ${compact ? "ck-composer-compact" : ""}`}>
      <span className="ck-composer-ph">{placeholder}</span>
      <span className="ck-ctl"><span className="ck-dictate"><Mic className="ck-ico" aria-hidden="true" /></span>Mute</span>
      <span className="ck-cdiv" />
      <span className="ck-ctl"><span className="ck-endvoice"><X className="ck-ico" aria-hidden="true" /></span>End voice</span>
    </div>
  );
}

/** The Craft ARC lockup used inside product views. */
export function Lockup() {
  return (
    <span className="ck-lockup" aria-label="Craft ARC">
      <span className="ck-lockup-mk">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 2.5 20.2 7.2v9.6L12 21.5 3.8 16.8V7.2z" fill="none" stroke="#fff" strokeWidth="1.6" />
          <path d="M12 6.2 16.9 9v6L12 17.8 7.1 15V9z" fill="none" stroke="#f08a24" strokeWidth="1.7" />
          <circle cx="12" cy="12" r="1.9" fill="#fff" />
        </svg>
      </span>
      <span className="ck-lockup-wm"><b>CRAFT <em>ARC</em></b><span>Agentic leadership development</span></span>
    </span>
  );
}

/** A white product card with an optional header (title, then "CraftArc Agent" or another line under it). */
export function Card({ title, sub, icon, right, children, style, className = "", pad = 14 }: { title?: ReactNode; sub?: ReactNode; icon?: ReactNode; right?: ReactNode; children?: ReactNode; style?: CSSProperties; className?: string; pad?: number }) {
  return (
    <div className={`ck-card ${className}`} style={style}>
      {(title || right) && (
        <div className="ck-card-h">
          {icon}
          <div className="ck-card-t">{title && <b>{title}</b>}{sub && <span>{sub}</span>}</div>
          {right && <div className="ck-card-r">{right}</div>}
        </div>
      )}
      <div style={{ padding: pad }}>{children}</div>
    </div>
  );
}

export function AgentHeader({ task, state }: { task: string; state?: VoiceState }) {
  return (
    <div className="ck-agenthead">
      <VoiceCircle state={state ?? "ready"} size={26} />
      <div><b>{task}</b><span>{AGENT_NAME}</span></div>
    </div>
  );
}

export function SourceChip({ children }: { children: ReactNode }) {
  return <span className="ck-src"><FileText className="ck-ico" aria-hidden="true" />{children}</span>;
}

export function AgentBubble({ children, lead, source, style }: { children: ReactNode; lead?: string; source?: string; style?: CSSProperties }) {
  return (
    <div className="ck-bubble" style={style}>
      {lead && <b>{lead} </b>}{children}{source && <> <SourceChip>{source}</SourceChip></>}
    </div>
  );
}

export function YouBubble({ children, mode = "Voice", style }: { children: ReactNode; mode?: "Voice" | "Text"; style?: CSSProperties }) {
  const Icon = mode === "Voice" ? Mic : Keyboard;
  return (
    <div className="ck-bubble ck-bubble-you" style={style}>
      <div className="ck-meta"><Icon className="ck-ico" aria-hidden="true" />You · {mode}</div>
      {children}
    </div>
  );
}

export function DoneLine({ children }: { children: ReactNode }) {
  return <div className="ck-doneline"><Check className="ck-ico" aria-hidden="true" />{children}</div>;
}

export function Composer({ placeholder, live }: { placeholder: string; live?: boolean }) {
  return (
    <div className="ck-composer">
      <span className="ck-composer-ph">{placeholder}</span>
      <span className="ck-ctl"><span className="ck-dictate"><Mic className="ck-ico" aria-hidden="true" /></span>Dictate</span>
      <span className="ck-cdiv" />
      <span className="ck-ctl"><VoiceCircle state={live ? "speaking" : "ready"} size={38} />Voice mode</span>
    </div>
  );
}

/** The frame every How it works step image uses: 600x375 (16:10), a soft wash with a faint dot field.
 *  Every image carries the same heading: the step's bold title from the copy, in a bar across the top like a frame,
 *  with no step number (Dash, 29 and 30 Nov 2026). */
export const STEP_W = 600;
export const STEP_H = 375;
export function stepHeading(part: PartName, n: number): { n: number; title: string } {
  const step = HOW.parts.find((p) => p.name === part)?.steps[n - 1];
  return { n, title: (step?.title ?? "").replace(/\.$/, "") };
}
/** True where a step image sits on the website: the frame then carries the "Illustrative Sample Data" badge. */
export const SampleBadgeContext = createContext(false);

export function StepFrame({ heading, children, dots }: { heading: { n: number; title: string }; children: ReactNode; dots?: ReactNode }) {
  const badge = useContext(SampleBadgeContext);
  return (
    <div className="ck-step">
      <div className="ck-step-head"><b>{heading.title}</b>{badge && <span className="ck-step-sample">Illustrative Sample Data</span>}</div>
      <div className="ck-step-body">{children}</div>
      {dots}
    </div>
  );
}

/** A thin connector arrow drawn between two areas of a step image. */
export function Flow({ dir = "right", length = 36, style }: { dir?: "right" | "down"; length?: number; style?: CSSProperties }) {
  const w = dir === "right" ? length : 14;
  const h = dir === "right" ? 14 : length;
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ display: "block", flex: "none", ...style }} aria-hidden="true">
      {dir === "right" ? (
        <><line x1="1" y1="7" x2={w - 6} y2="7" stroke="#90a1b9" strokeWidth="1.6" strokeDasharray="3 3" /><path d={`M${w - 7} 3 L${w - 1} 7 L${w - 7} 11`} fill="none" stroke="#90a1b9" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></>
      ) : (
        <><line x1="7" y1="1" x2="7" y2={h - 6} stroke="#90a1b9" strokeWidth="1.6" strokeDasharray="3 3" /><path d={`M3 ${h - 7} L7 ${h - 1} L11 ${h - 7}`} fill="none" stroke="#90a1b9" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></>
      )}
    </svg>
  );
}
