// Shared parts of the CraftArc visual kit: the voice orb (Draft 4), the live composer, cards and the step-image frame.
import { createContext, useContext, type ReactNode, type CSSProperties } from "react";
import { Mic, FileText, X } from "lucide-react";
import { HOW, type PartName } from "@/content/copy";

export type OrbState = "speaking" | "listening" | "thinking";
/** The live voice orb (ARC Visual System, Draft 4, change 5): a radial gradient orb, Speaking and Listening, plus a brief
 *  Thinking state while the agent checks its sources. The compact form has its mode beside it. It never carries text. */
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

export function SourceChip({ children }: { children: ReactNode }) {
  return <span className="ck-src"><FileText className="ck-ico" aria-hidden="true" />{children}</span>;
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
