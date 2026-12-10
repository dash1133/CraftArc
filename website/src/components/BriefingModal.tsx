"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { CalendarDays, Check, X } from "lucide-react";
import { CTA, MODAL } from "@/content/copy";
import {
  EMAIL_RE, buildLead, calendarUrl, config, mailtoHref, readAttribution, routeFor, scoreLead, track,
  type LeadInput, type Route,
} from "@/lib/leads";

type Ctx = { open: (from: string) => void };
const BriefingContext = createContext<Ctx>({ open: () => {} });
export const useBriefing = () => useContext(BriefingContext);

/** Wraps the page so any primary call to action can open the discovery call form (Dash, 29 Nov 2026).
 *  ?briefing=open opens it on arrival: the footer's "Book a demo" link reaches it that way, through
 *  public/book-a-demo.html. */
export function BriefingProvider({ children }: { children: React.ReactNode }) {
  const dlg = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const [isOpen, setOpen] = useState(false);

  const open = useCallback((from: string) => {
    opener.current = document.activeElement as HTMLElement | null;
    track("cta_click", { cta: from });
    setOpen(true);
  }, []);

  useEffect(() => {
    readAttribution(); // keep the first touch for the session, whatever page section the visitor lands on
    window.__craftarc = { scoreLead, routeFor };
    if (new URLSearchParams(window.location.search).get("briefing") === "open") setOpen(true);
  }, []);

  useEffect(() => {
    const d = dlg.current;
    if (!d) return;
    if (isOpen && !d.open) {
      d.showModal();
      requestAnimationFrame(() => (d.querySelector<HTMLElement>("#bf-name") ?? d.querySelector<HTMLElement>("#bf-thanks"))?.focus());
    } else if (!isOpen && d.open) {
      d.close();
    }
  }, [isOpen]);

  const close = useCallback(() => {
    setOpen(false);
    opener.current?.focus?.();
  }, []);

  return (
    <BriefingContext.Provider value={{ open }}>
      {children}
      <dialog
        ref={dlg}
        id="briefing"
        aria-modal="true"
        aria-labelledby="bf-title"
        onCancel={(e) => { e.preventDefault(); close(); }}
        onClick={(e) => { if (e.target === dlg.current) close(); }}
        className="w-[min(580px,calc(100vw-24px))] rounded-xl border border-line bg-white p-0 text-ink shadow-2xl"
      >
        <BriefingForm onClose={close} />
      </dialog>
    </BriefingContext.Provider>
  );
}

type Key = "name" | "email" | "timeline" | "decision_role";
type Errors = Partial<Record<Key, string>>;
const ORDER: Key[] = ["name", "email", "timeline", "decision_role"];
/** The screen after a request: the calendar step, or the 24-hour reply. */
type Done = { screen: Route; route: Route; title: string; body: string; calendar?: string; note?: string };

function validate(v: LeadInput): Errors {
  const e: Errors = {};
  if (v.name.trim().length < 2) e.name = MODAL.errors.name;
  if (!EMAIL_RE.test(v.email.trim())) e.email = MODAL.errors.email;
  if (!v.timeline) e.timeline = MODAL.errors.timeline;
  if (!v.decision_role) e.decision_role = MODAL.errors.role;
  return e;
}

/** Routing (Dash, 29 Nov 2026): the calendar route shows the calendar link when one is set in public/config.js,
 *  and the 24-hour reply while it is empty. With the email fallback, the visitor still has to press send. */
function resultFor(route: Route, via: "endpoint" | "email", email = ""): Done {
  const cal = route === "calendar" ? calendarUrl() : "";
  const screen: Route = cal ? "calendar" : "follow_up";
  if (via === "email") {
    return {
      screen, route, title: MODAL.email.title, body: cal ? MODAL.email.calendar : MODAL.email.followUp,
      calendar: cal || undefined, note: MODAL.email.missing.replace("{email}", email),
    };
  }
  return cal
    ? { screen, route, title: MODAL.calendar.title, body: MODAL.calendar.body, calendar: cal }
    : { screen, route, title: MODAL.followUp.title, body: MODAL.followUp.body };
}

function BriefingForm({ onClose }: { onClose: () => void }) {
  const [values, setValues] = useState<LeadInput>({ name: "", email: "", firm: "", timeline: "", decision_role: "", must_show: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<{ msg: string; error: boolean }>({ msg: "", error: false });
  const [sending, setSending] = useState(false);
  const busy = useRef(false); // double-submit guard that does not wait for a render
  const [done, setDone] = useState<Done | null>(null);
  const honeypot = useRef<HTMLInputElement>(null);
  const thanksRef = useRef<HTMLDivElement>(null);

  useEffect(() => { if (done) thanksRef.current?.focus(); }, [done]);

  const update = (k: keyof LeadInput, value: string) => {
    const v = { ...values, [k]: value } as LeadInput;
    setValues(v);
    if (errors[k as Key]) setErrors((cur) => ({ ...cur, [k]: validate(v)[k as Key] }));
  };

  const focusField = (k: Key) => {
    if (k === "name" || k === "email") { document.getElementById(`bf-${k}`)?.focus(); return; }
    const group = k === "timeline" ? "timeline" : "role";
    (document.querySelector<HTMLInputElement>(`input[name="${k}"]:checked`) ?? document.getElementById(`bf-${group}-0`))?.focus();
  };

  async function submit(ev: React.FormEvent) {
    ev.preventDefault();
    if (busy.current) return;
    setStatus({ msg: "", error: false });
    if (honeypot.current?.value) { setDone(resultFor("follow_up", "endpoint")); return; }
    const e = validate(values);
    setErrors(e);
    const first = ORDER.find((k) => e[k]);
    if (first) {
      focusField(first);
      setStatus({ msg: MODAL.errors.summary, error: true });
      return;
    }
    const lead = buildLead({ ...values, name: values.name.trim(), email: values.email.trim(), firm: values.firm.trim(), must_show: values.must_show.trim() });
    const cfg = config();
    if (!cfg.leadEndpoint) {
      if (cfg.leadEmail) {
        (window.__craftarcNavigate || ((h: string) => { window.location.href = h; }))(mailtoHref(lead, cfg.leadEmail));
        track("lead_submitted", { lead_priority: lead.priority, route: lead.route, via: "email" });
        setDone(resultFor(lead.route, "email", cfg.leadEmail));
      } else {
        setStatus({ msg: MODAL.notConnected, error: true });
        console.error("CraftArc: set leadEndpoint or leadEmail in public/config.js");
      }
      return;
    }
    busy.current = true;
    setSending(true);
    try {
      const res = await fetch(cfg.leadEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(lead),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      track("lead_submitted", { lead_priority: lead.priority, route: lead.route });
      setDone(resultFor(lead.route, "endpoint"));
    } catch {
      const fallback = cfg.leadEmail ? ` ${MODAL.failedEmail.replace("{email}", cfg.leadEmail)}` : "";
      setStatus({ msg: `${MODAL.failed}${fallback}`, error: true });
    } finally {
      busy.current = false;
      setSending(false);
    }
  }

  const input = (k: "name" | "email", type: string, auto: string) => (
    <div className="mb-4">
      <label htmlFor={`bf-${k}`} className="mb-1.5 block text-sm font-semibold text-ink">
        {MODAL.fields[k]} <span aria-hidden="true" className="text-ink-2">*</span>
      </label>
      <input
        id={`bf-${k}`}
        name={k}
        type={type}
        autoComplete={auto}
        required
        maxLength={160}
        value={values[k]}
        onChange={(ev) => update(k, ev.target.value)}
        onBlur={() => errors[k] && setErrors({ ...errors, [k]: validate(values)[k] })}
        aria-invalid={errors[k] ? true : undefined}
        aria-describedby={errors[k] ? `bf-${k}-err` : undefined}
        className={`h-12 w-full rounded-lg border bg-white px-3.5 text-base text-ink outline-none transition focus:border-ink focus:ring-4 focus:ring-slate-200 ${errors[k] ? "border-risk" : "border-slate-300"}`}
      />
      {errors[k] && <p id={`bf-${k}-err`} className="mt-1.5 text-sm text-red-700">{errors[k]}</p>}
    </div>
  );

  /** A required single choice: native radios in a fieldset with a legend (arrow keys move between options),
   *  drawn as segmented buttons. A missing answer is described on the fieldset, which screen readers announce on
   *  entering the group (radios do not take aria-invalid). */
  const choice = (k: "timeline" | "decision_role", id: string, legend: string, options: readonly string[], cols: string) => (
    <fieldset className="mb-4 min-w-0" aria-describedby={errors[k] ? `bf-${id}-err` : undefined} data-group={k} data-invalid={errors[k] ? "true" : undefined}>
      <legend className="mb-1.5 text-sm font-semibold text-ink">
        {legend} <span aria-hidden="true" className="text-ink-2">*</span>
      </legend>
      <div className={`grid gap-2 ${cols}`}>
        {options.map((o, i) => (
          <label key={o} className="relative block cursor-pointer">
            <input
              type="radio"
              id={`bf-${id}-${i}`}
              name={k}
              value={o}
              checked={values[k] === o}
              onChange={() => update(k, o)}
              required
              className="peer sr-only"
            />
            <span
              className={`flex h-11 items-center justify-center whitespace-nowrap rounded-lg border bg-white px-1.5 text-[14px] font-semibold text-ink transition hover:border-ink peer-checked:border-ink peer-checked:bg-ink peer-checked:text-white peer-focus-visible:ring-4 peer-focus-visible:ring-slate-300 ${errors[k] ? "border-risk" : "border-slate-300"}`}
            >
              {o}
            </span>
          </label>
        ))}
      </div>
      {errors[k] && <p id={`bf-${id}-err`} className="mt-1.5 text-sm text-red-700">{errors[k]}</p>}
    </fieldset>
  );

  return (
    <div className="relative p-6 sm:p-8">
      <button type="button" onClick={onClose} aria-label="Close" className="absolute right-3 top-3 rounded-md p-2 text-ink-2 hover:bg-canvas hover:text-ink sm:right-4 sm:top-4">
        <X size={20} strokeWidth={1.5} />
      </button>
      {done ? (
        <div ref={thanksRef} tabIndex={-1} id="bf-thanks" data-screen={done.screen} data-route={done.route} className="outline-none">
          <span className="grid h-11 w-11 place-items-center rounded-full bg-canvas text-ink ring-1 ring-inset ring-slate-200" aria-hidden="true">
            {done.screen === "calendar" ? <CalendarDays size={20} strokeWidth={1.6} /> : <Check size={20} strokeWidth={1.8} />}
          </span>
          <h2 id="bf-title" className="mt-4 pr-10 font-display text-[2rem] leading-tight tracking-tight">{done.title}</h2>
          <p id="bf-thanks-msg" className="mt-2 text-[16px] leading-relaxed text-ink-2">{done.body}</p>
          {done.calendar && (
            <a
              id="bf-calendar"
              href={done.calendar}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => track("calendar_click", { route: done.route })}
              className="mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-ink px-5 font-semibold text-white transition hover:bg-slate-800 sm:w-auto"
            >
              <CalendarDays size={18} strokeWidth={1.6} aria-hidden="true" /> {MODAL.calendar.button}
            </a>
          )}
          {done.note && <p className="mt-4 text-sm text-ink-2">{done.note}</p>}
        </div>
      ) : (
        <form id="briefing-form" noValidate onSubmit={submit}>
          <h2 id="bf-title" className="pr-10 font-display text-[2.1rem] leading-[1.05] tracking-tight">{MODAL.title}</h2>
          <p className="mb-6 mt-2 text-[15.5px] leading-relaxed text-ink-2">{MODAL.intro}</p>
          {input("name", "text", "name")}
          {input("email", "email", "email")}
          <div className="mb-4">
            <label htmlFor="bf-firm" className="mb-1.5 block text-sm font-semibold text-ink">
              {MODAL.fields.firm} <span className="font-normal text-ink-2">{MODAL.fields.optional}</span>
            </label>
            <input id="bf-firm" name="firm" type="text" autoComplete="organization" maxLength={160} value={values.firm} onChange={(ev) => update("firm", ev.target.value)}
              className="h-12 w-full rounded-lg border border-slate-300 bg-white px-3.5 text-base text-ink outline-none transition focus:border-ink focus:ring-4 focus:ring-slate-200" />
          </div>
          {choice("timeline", "timeline", MODAL.fields.timeline, MODAL.timelines, "grid-cols-2 sm:grid-cols-4")}
          {choice("decision_role", "role", MODAL.fields.role, MODAL.roles, "grid-cols-3")}
          <div className="mb-4">
            <label htmlFor="bf-must-show" className="mb-1.5 block text-sm font-semibold text-ink">
              {MODAL.fields.mustShow} <span className="font-normal text-ink-2">{MODAL.fields.optional}</span>
            </label>
            <textarea id="bf-must-show" name="must_show" rows={2} maxLength={1000} value={values.must_show} onChange={(ev) => update("must_show", ev.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-base text-ink outline-none focus:border-ink focus:ring-4 focus:ring-slate-200" />
          </div>
          <div className="absolute -left-[10000px] h-px w-px overflow-hidden" aria-hidden="true">
            <label htmlFor="bf-website">Leave this field empty</label>
            <input ref={honeypot} id="bf-website" name="company_website" type="text" tabIndex={-1} autoComplete="off" />
          </div>
          <button type="submit" id="bf-submit" disabled={sending}
            className="mt-1 inline-flex h-12 w-full items-center justify-center rounded-lg bg-ink px-5 font-semibold text-white transition hover:bg-slate-800 disabled:cursor-progress disabled:bg-slate-400">
            {sending ? MODAL.sending : CTA.submit}
          </button>
          <p className="mt-3 text-xs text-ink-2">{MODAL.privacy} <a href="#privacy" onClick={onClose} className="underline">Privacy</a></p>
          <p id="bf-status" role="status" aria-live="polite" className={`mt-2 min-h-5 text-sm ${status.error ? "text-red-700" : "text-ink-2"}`}>{status.msg}</p>
        </form>
      )}
    </div>
  );
}

/** A button that opens the discovery call form. */
export function BriefingButton({ from, children, variant = "dark", className = "" }: { from: string; children: React.ReactNode; variant?: "dark" | "light" | "brand"; className?: string }) {
  const { open } = useBriefing();
  // Redesign of 2 Dec 2026: the app's blue as the primary action, 8px corners. Since issue 033 (Jason's review,
  // comment 4: "Button colors should be the same") the header's button is blue too.
  const styles = variant === "dark"
    ? "bg-ink text-white hover:bg-[#22396a]"
    : variant === "brand"
      ? "bg-brand text-white shadow-[0_8px_20px_-8px_rgba(36,93,229,0.6)] hover:bg-brand-dark"
      : "bg-white text-ink hover:bg-slate-100";
  return (
    <button type="button" data-cta={from} onClick={() => open(from)}
      className={`inline-flex h-11 items-center justify-center whitespace-nowrap rounded-lg px-5 text-[15px] font-semibold transition ${styles} ${className}`}>
      {children}
    </button>
  );
}
