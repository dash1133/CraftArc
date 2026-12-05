"use client";
// The CraftArc app frame for the step images, drawn from the ARC Visual System, Draft 4 (4 Dec 2026, synced to Figma
// "Latest Update 2"). Draft 4, section 9: on the website the app's top bar is dropped and the task header shrinks to the
// title, the agent's name and the person ("compact"). The full app frame ("app": the ARC wordmark, home, breadcrumb,
// bell and person, then the back button, the title over "CraftArc Agent", the document tabs and a status tag) stays
// available, so one constant brings it back. Also the agent pane (bubbles, quick replies, composer), the connectors menu
// and toast, a table with the app's gray uppercase header, and the five-state journey.
import { createContext, useContext, type ReactNode, type CSSProperties } from "react";
import { Home, ChevronRight, Bell, ChevronDown, Undo2, FileText, Mic, Plus, Check, Eye, Pencil, Lock, X, Info, ArrowUpDown, Mail, CalendarDays, Video, Settings, CircleCheck } from "lucide-react";
import { VoiceOrb, type OrbState } from "../parts";

/** How the step images frame the app on the website (Draft 4, section 9). "app" restores the full app frame. */
export const SITE_FRAME: "compact" | "app" = "compact";

type User = { name: string; role: string; initial: string };
const UserContext = createContext<User | null>(null);

/** The ARC wordmark from Draft 4 (replaces the CRAFT ARC hex lockup). */
export function ArcLogo({ className = "ck-m-logo" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 116 34" role="img" aria-label="ARC">
      <g fill="none" stroke="#1a2238" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 30 15 4l12 26" /><path d="M36 30V6h11.5a6 6 0 0 1 0 12H39M46 18l9 12" /><path d="M90 8.5A12 12 0 1 0 90 25.5" />
      </g>
      <path d="M11.4 30 15 23.2l3.6 6.8z" fill="#245de5" />
      <path d="M78.5 17h18" stroke="#8eb2f5" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="78" cy="17" r="3" fill="#245de5" />
    </svg>
  );
}

/** The Voice mode icon from Draft 4: six bars of a sound wave. */
export function WaveIcon() {
  return (
    <svg className="ck-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <path d="M4 10v4M7.5 7v10M11 4v16M14.5 8v8M18 6v12M21 10v4" />
    </svg>
  );
}

export function AppShell({ crumbs, user, title, sub = "CraftArc Agent", tabs, status, tight, frame = SITE_FRAME, overlay, children }: {
  crumbs: string[]; user: User; title?: string; sub?: string;
  tabs?: { label: string; on?: boolean; plain?: boolean; readOnly?: boolean }[]; status?: ReactNode; tight?: boolean; frame?: "compact" | "app";
  /** Drawn over the whole frame, such as a toast top center over the header. */
  overlay?: ReactNode; children: ReactNode;
}) {
  const app = frame === "app";
  const rows = [app, Boolean(title)].filter(Boolean).length;
  return (
    <UserContext.Provider value={user}>
      <div className="ck-m" style={{ gridTemplateRows: `${"auto ".repeat(rows)}minmax(0, 1fr)` }}>
        {app && (
          <div className="ck-m-top">
            <ArcLogo />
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
        )}
        {title && app && (
          <div className={`ck-m-sub ${tight ? "ck-m-sub-tight" : ""}`}>
            <span className="ck-m-back"><Undo2 className="ck-ico" aria-hidden="true" /></span>
            <span className="ck-m-ttl"><b>{title}</b>{sub && <span>{sub}</span>}</span>
            {tabs?.map((tb) => (
              <span key={tb.label} className={`ck-m-tab ${tb.on ? "ck-on" : ""}`}>
                {!tb.plain && <FileText className="ck-ico" aria-hidden="true" />}{tb.label}
                {tb.readOnly && <span className="ck-pill ck-pill-progress ck-pill-caps">Read only</span>}
              </span>
            ))}
            {status && <span style={{ marginLeft: "auto" }}>{status}</span>}
          </div>
        )}
        {title && !app && (
          <div className="ck-m-mh">
            <b>{title}</b>{sub && <span>{sub}</span>}
            <em>{user.name} · {user.role}</em>
          </div>
        )}
        <div className="ck-m-body">{children}</div>
        {overlay}
      </div>
    </UserContext.Provider>
  );
}

/** The agent pane: the conversation, then the quick replies (if any), the composer and the AI-generated note.
 *  While a voice session is live, the orb and its mode sit above the composer (Draft 4, section 6). */
export function AgentPane({ children, placeholder, connectors, width, style, top, voice, replies, picked }: {
  children: ReactNode; placeholder: string; connectors?: boolean; width?: number; style?: CSSProperties; top?: boolean; voice?: OrbState;
  replies?: string[]; picked?: number;
}) {
  return (
    <div className="ck-m-agent" style={{ width, ...style }}>
      <div className="ck-m-feed" style={top ? { justifyContent: "flex-start", WebkitMaskImage: "none", maskImage: "none" } : undefined}>{children}</div>
      <div className="ck-m-dock">
        {voice && <div className="ck-m-orbrow"><VoiceOrb state={voice} size={15} label inline /></div>}
        {replies && <QuickReplies options={replies} picked={picked} />}
        <MiniComposer placeholder={placeholder} connectors={connectors} live={Boolean(voice)} />
      </div>
      <div className="ck-m-note">AI-generated · you own the final wording</div>
    </div>
  );
}

/** Quick replies docked on the composer (Draft 4, change 6). */
export function QuickReplies({ options, picked }: { options: string[]; picked?: number }) {
  return (
    <div className="ck-m-tray ck-fade-in">
      <b>Tap an option, or just say it.</b>
      <span>{options.map((o, i) => <span key={o} className={`ck-m-qr ${picked === i ? "ck-on" : ""}`}>{o}</span>)}</span>
    </div>
  );
}

/** The composer: "+" for connectors, then Dictate and Voice mode, or, while live, Mute and End voice (the website card,
 *  Draft 4, section 9; the app shows Dictate and End voice, an open point for Jason). */
export function MiniComposer({ placeholder, connectors, live }: { placeholder: string; connectors?: boolean; live?: boolean }) {
  return (
    <div className="ck-m-comp">
      {connectors && !live && <span className="ck-m-plus"><Plus className="ck-ico" aria-hidden="true" /></span>}
      <span className="ck-m-ph">{placeholder}</span>
      <span className="ck-m-ctl"><span className="ck-m-dic"><Mic className="ck-ico" aria-hidden="true" /></span>{live ? "Mute" : "Dictate"}</span>
      <span className="ck-m-div" />
      {live
        ? <span className="ck-m-ctl"><span className="ck-m-end"><X className="ck-ico" aria-hidden="true" /></span>End voice</span>
        : <span className="ck-m-ctl"><span className="ck-m-vm"><WaveIcon /></span>Voice mode</span>}
    </div>
  );
}

/** The connectors menu that opens from "+" (Draft 4, change 7). `on` turns each Outlook toggle on. */
export function ConnectorsMenu({ mail, calendar, style }: { mail: boolean; calendar: boolean; style?: CSSProperties }) {
  return (
    <div className="ck-m-cpop" style={style}>
      <div className="ck-m-cpop-h"><b>Connectors</b><span>Let CraftArc use your data to draft this review</span></div>
      <div className="ck-m-cn"><span className="ck-m-cn-ic"><Mail className="ck-ico" aria-hidden="true" /></span><span><b>Outlook mail</b><span>{mail ? "Connected" : "Not connected"}</span></span><span className={`ck-m-tg ${mail ? "ck-on" : ""}`} /></div>
      <div className="ck-m-cn"><span className="ck-m-cn-ic"><CalendarDays className="ck-ico" aria-hidden="true" /></span><span><b>Outlook calendar</b><span>{calendar ? "Connected" : "Not connected"}</span></span><span className={`ck-m-tg ${calendar ? "ck-on" : ""}`} /></div>
      <div className="ck-m-cn"><span className="ck-m-cn-ic"><Video className="ck-ico" aria-hidden="true" /></span><span><b>Microsoft Teams</b><span>Meeting notes and chats</span></span><span className="ck-m-ghost">Connect</span></div>
      <div className="ck-m-cpop-f"><Settings className="ck-ico" aria-hidden="true" />Manage connectors</div>
    </div>
  );
}

/** A toast with a green left border, top center over the header (Draft 4, change 7). */
export function Toast({ title, children, style }: { title: string; children: ReactNode; style?: CSSProperties }) {
  return (
    <div className="ck-m-toast" style={style}>
      <span className="ck-m-toast-ic"><CircleCheck className="ck-ico" aria-hidden="true" /></span>
      <span><b>{title}</b><span>{children}</span></span>
      <X className="ck-ico" style={{ width: 9, height: 9, color: "var(--ck-muted)", marginLeft: "auto" }} aria-hidden="true" />
    </div>
  );
}

/** An agent turn: slate 100, 6px corners. */
export function Bubble({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return <div className="ck-m-b ck-fade-in" style={style}>{children}</div>;
}
/** The person's turn: a light blue bubble with their avatar (Draft 4). `mode` is kept for the call sites; Draft 4 shows
 *  voice through the orb and the composer, not on the bubble. */
export function YouSay({ children }: { children: ReactNode; mode?: "Voice" | "Text" }) {
  const user = useContext(UserContext);
  return <div className="ck-m-you ck-fade-in"><span>{children}</span><i aria-hidden="true">{user?.initial ?? "Y"}</i></div>;
}
/** A progress line with a check. */
export function DoneNote({ children }: { children: ReactNode }) {
  return <div className="ck-m-done ck-fade-in"><Check className="ck-ico" aria-hidden="true" />{children}</div>;
}

/** A table with the app's slate 100 uppercase header. `cols` are [label, width, icon] (icon: "info" or "sort"). */
export function MiniTable({ cols, children, wrapHead, headAlign, className }: { cols: ([string, string] | [string, string, "info" | "sort"])[]; children: ReactNode; wrapHead?: boolean; headAlign?: ("center" | undefined)[]; className?: string }) {
  return (
    <div className={`ck-m-table ${className ?? ""}`} style={{ gridTemplateColumns: cols.map((c) => c[1]).join(" ") }}>
      {cols.map(([c, , icon], i) => (
        <div key={c} className="ck-m-th" style={{ whiteSpace: wrapHead ? "normal" : undefined, textAlign: headAlign?.[i] }}>
          {c}{icon === "info" ? <Info className="ck-ico" aria-hidden="true" /> : icon === "sort" ? <ArrowUpDown className="ck-ico" aria-hidden="true" /> : null}
        </div>
      ))}
      {children}
    </div>
  );
}

export type StepState = "done" | "read" | "turn" | "other" | "locked";
/** One step in the five-state journey (Draft 4, change 4): Done, Open to read, Your turn, Another role has it, Not started. */
export function JourneyDot({ state, initials }: { state: StepState; initials?: string }) {
  const icon = state === "done" ? <Check className="ck-ico" aria-hidden="true" /> : state === "read" ? <Eye className="ck-ico" aria-hidden="true" /> : state === "turn" ? <Pencil className="ck-ico" aria-hidden="true" /> : state === "locked" ? <Lock className="ck-ico" aria-hidden="true" /> : initials;
  return <span className={`ck-m-dot ck-m-dot-${state}`}>{icon}</span>;
}

/** Draft 4: the connector is solid up to the last started step and dashed into a step nobody has started, or one
 *  another role holds. */
const dashedInto = (b: StepState) => b === "locked" || b === "other";
/** The five-step journey in one row, as in My People and My Reviews. With `labels`, each step's name sits under its circle. */
export function Journey({ states, initials, labels, glow }: { states: StepState[]; initials?: string; labels?: readonly string[]; glow?: number }) {
  return (
    <div className="ck-m-jr" style={{ gridTemplateColumns: `repeat(${states.length}, minmax(0, 1fr))` }}>
      {states.map((s, i) => (
        <span key={i} className="ck-m-jr-step">
          {i < states.length - 1 && <i className={`ck-m-jr-line ${dashedInto(states[i + 1]) ? "ck-dash" : ""}`} aria-hidden="true" />}
          <span style={glow === i ? { borderRadius: "50%", boxShadow: "0 0 0 4px rgba(225,113,0,.18)", transition: "box-shadow .4s ease" } : { borderRadius: "50%", transition: "box-shadow .4s ease" }}><JourneyDot state={s} initials={initials} /></span>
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
      {labels.map((l, i) => <span key={l}><span>{l.replace("Eval.", "Eval.​")}</span><i>{i + 1}</i></span>)}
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
