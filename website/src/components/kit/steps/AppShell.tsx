// A compact Craft ARC app frame for the step images, mirroring the Assess screens: the lockup, home and breadcrumb, the
// person on the right, then the page title with "CraftArc Agent" under it, the document tabs and the status pill.
// Also the agent pane (chat and composer), a table with the app's gray uppercase header, and the five-step journey.
import type { ReactNode, CSSProperties } from "react";
import { Home, ChevronRight, Bell, ChevronDown, Undo2, FileText, Mic, Plus, Check, Eye, Pencil, Lock, X } from "lucide-react";
import { VoiceCircle, VoiceOrb, type OrbState } from "../parts";

export function AppShell({ crumbs, user, title, sub = "CraftArc Agent", tabs, status, tight, children }: {
  crumbs: string[]; user: { name: string; role: string; initial: string }; title?: string; sub?: string;
  tabs?: { label: string; on?: boolean; plain?: boolean }[]; status?: ReactNode; tight?: boolean; children: ReactNode;
}) {
  return (
    <div className="ck-m" style={title ? undefined : { gridTemplateRows: "auto minmax(0, 1fr)" }}>
      <div className="ck-m-top">
        <span className="ck-m-mk" aria-hidden="true">
          <svg viewBox="0 0 24 24"><path d="M12 2.5 20.2 7.2v9.6L12 21.5 3.8 16.8V7.2z" fill="none" stroke="#fff" strokeWidth="1.8" /><path d="M12 6.2 16.9 9v6L12 17.8 7.1 15V9z" fill="none" stroke="#f08a24" strokeWidth="1.9" /><circle cx="12" cy="12" r="2" fill="#fff" /></svg>
        </span>
        <span className="ck-m-wm">CRAFT <em>ARC</em></span>
        <span className="ck-m-sep" />
        <span className="ck-m-home"><Home className="ck-ico" aria-hidden="true" /></span>
        {crumbs.map((c) => <span key={c} className="ck-m-crumb"><ChevronRight className="ck-ico" aria-hidden="true" />{c}</span>)}
        <span className="ck-m-user">
          <span className="ck-m-bell"><Bell className="ck-ico" aria-hidden="true" /></span>
          <span className="ck-m-av">{user.initial}</span>
          <span className="ck-m-un"><b>{user.name}</b><span>{user.role}</span></span>
          <ChevronDown className="ck-ico" style={{ width: 10, height: 10, color: "var(--ck-muted)" }} aria-hidden="true" />
        </span>
      </div>
      {title && (
        <div className={`ck-m-sub ${tight ? "ck-m-sub-tight" : ""}`}>
          <span className="ck-m-back"><Undo2 className="ck-ico" aria-hidden="true" /></span>
          <span className="ck-m-ttl"><b>{title}</b>{sub && <span>{sub}</span>}</span>
          {tabs?.map((tb) => <span key={tb.label} className={`ck-m-tab ${tb.on ? "ck-on" : ""}`}>{!tb.plain && <FileText className="ck-ico" aria-hidden="true" />}{tb.label}</span>)}
          {status && <span style={{ marginLeft: "auto" }}>{status}</span>}
        </div>
      )}
      <div className="ck-m-body">{children}</div>
    </div>
  );
}

/** The agent pane: the conversation, then the composer and the AI-generated note. */
export function AgentPane({ children, placeholder, connectors, width, style, top, voice }: { children: ReactNode; placeholder: string; connectors?: boolean; width?: number; style?: CSSProperties; top?: boolean; voice?: OrbState }) {
  return (
    <div className="ck-m-agent" style={{ width, ...style }}>
      <div className="ck-m-feed" style={top ? { justifyContent: "flex-start", WebkitMaskImage: "none", maskImage: "none" } : undefined}>{children}</div>
      {voice ? <MiniVoiceBar state={voice} /> : <MiniComposer placeholder={placeholder} connectors={connectors} />}
      <div className="ck-m-note">AI-generated · you own the final wording</div>
    </div>
  );
}

export function MiniComposer({ placeholder, connectors }: { placeholder: string; connectors?: boolean }) {
  return (
    <div className="ck-m-comp">
      {connectors && <span className="ck-m-plus"><Plus className="ck-ico" aria-hidden="true" /></span>}
      <span className="ck-m-ph">{placeholder}</span>
      <span className="ck-m-ctl"><span className="ck-m-dic"><Mic className="ck-ico" aria-hidden="true" /></span>Dictate</span>
      <span className="ck-m-div" />
      <span className="ck-m-ctl"><VoiceCircle size={22} />Voice mode</span>
    </div>
  );
}

/** The composer while a voice session is live: the orb and its mode, then Mute and End voice. */
export function MiniVoiceBar({ state }: { state: OrbState }) {
  return (
    <div className="ck-m-comp ck-m-live">
      <VoiceOrb state={state} size={16} label inline />
      <span className="ck-m-ctl" style={{ marginLeft: "auto" }}><span className="ck-m-dic"><Mic className="ck-ico" aria-hidden="true" /></span>Mute</span>
      <span className="ck-m-div" />
      <span className="ck-m-ctl"><span className="ck-m-end"><X className="ck-ico" aria-hidden="true" /></span>End voice</span>
    </div>
  );
}

export function Bubble({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return <div className="ck-m-b ck-fade-in" style={style}>{children}</div>;
}
export function YouSay({ children, mode = "Voice" }: { children: ReactNode; mode?: "Voice" | "Text" }) {
  return <div className="ck-m-you ck-fade-in"><span className="ck-m-meta">{mode === "Voice" ? <Mic className="ck-ico" aria-hidden="true" /> : null}You · {mode}</span>{children}</div>;
}
export function DoneNote({ children }: { children: ReactNode }) {
  return <div className="ck-m-done ck-fade-in"><Check className="ck-ico" aria-hidden="true" />{children}</div>;
}

/** A table with the app's gray uppercase header. `cols` are [label, width] pairs. */
export function MiniTable({ cols, children, wrapHead, headAlign, className }: { cols: [string, string][]; children: ReactNode; wrapHead?: boolean; headAlign?: ("center" | undefined)[]; className?: string }) {
  return (
    <div className={`ck-m-table ${className ?? ""}`} style={{ gridTemplateColumns: cols.map((c) => c[1]).join(" ") }}>
      {cols.map(([c], i) => <div key={c} className="ck-m-th" style={{ whiteSpace: wrapHead ? "normal" : undefined, textAlign: headAlign?.[i] }}>{c}</div>)}
      {children}
    </div>
  );
}

export type StepState = "done" | "read" | "turn" | "other" | "locked";
/** One step in the five-step journey (or a checkpoint row), as in My People and My Reviews. */
export function JourneyDot({ state, initials }: { state: StepState; initials?: string }) {
  const icon = state === "done" ? <Check className="ck-ico" aria-hidden="true" /> : state === "read" ? <Eye className="ck-ico" aria-hidden="true" /> : state === "turn" ? <Pencil className="ck-ico" aria-hidden="true" /> : state === "locked" ? <Lock className="ck-ico" aria-hidden="true" /> : initials;
  return <span className={`ck-m-dot ck-m-dot-${state}`}>{icon}</span>;
}

const solid = (a: StepState, b: StepState) => (a === "done" || a === "read") && (b === "done" || b === "read");
/** The five-step journey in one row, as in My People and My Reviews. With `labels`, each step's name sits under its circle. */
export function Journey({ states, initials, labels, glow }: { states: StepState[]; initials?: string; labels?: readonly string[]; glow?: number }) {
  return (
    <div className="ck-m-jr" style={{ gridTemplateColumns: `repeat(${states.length}, minmax(0, 1fr))` }}>
      {states.map((s, i) => (
        <span key={i} className="ck-m-jr-step">
          {i < states.length - 1 && <i className={`ck-m-jr-line ${solid(s, states[i + 1]) ? "" : "ck-dash"}`} aria-hidden="true" />}
          <span style={glow === i ? { borderRadius: "50%", boxShadow: "0 0 0 4px rgba(242,162,79,.22)", transition: "box-shadow .4s ease" } : { borderRadius: "50%", transition: "box-shadow .4s ease" }}><JourneyDot state={s} initials={initials} /></span>
          {labels && <em className={s === "locked" ? "ck-off" : ""}>{labels[i]}</em>}
        </span>
      ))}
    </div>
  );
}
/** The step names with their numbers, for the table header in My People. */
export function JourneyHead({ labels }: { labels: readonly string[] }) {
  return (
    <div className="ck-m-jrhead" style={{ gridTemplateColumns: `repeat(${labels.length}, minmax(0, 1fr))` }}>
      {labels.map((l, i) => <span key={l}><span>{l.replace("Eval.", "Eval.\u200B")}</span><i>{i + 1}</i></span>)}
    </div>
  );
}
/** The key above the table. My Reviews says "Someone else's turn", My People says "Another role has it". */
export function JourneyKey({ other }: { other: string }) {
  return (
    <div className="ck-m-key" style={{ flexWrap: "wrap", justifyContent: "flex-end", rowGap: 3 }}>
      <span style={{ color: "var(--ck-muted)" }}>Key:</span>
      <span><JourneyDot state="done" />Done</span><span><JourneyDot state="read" />Open to read</span><span><JourneyDot state="turn" />Your turn</span>
      <span><JourneyDot state="other" initials="EN" />{other}</span><span><JourneyDot state="locked" />Not started</span>
    </div>
  );
}
