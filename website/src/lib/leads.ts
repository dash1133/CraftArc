// Lead handling for the discovery call form: first-touch attribution, routing, fit scoring and delivery.
// Delivery: JSON POST to leadEndpoint when it is set in public/config.js, otherwise a filled-in email to leadEmail
// (dash@craftarc.ai). With neither, the form says it is not connected (it never drops a lead silently).
// Routing (Dash, 29 Nov 2026): a timeline of 1–3 months, or the role Decide, goes to the calendar (calendarUrl in
// public/config.js). Every other lead, and the calendar route while no calendar link is set, gets the 24-hour reply.
// Every lead also carries the dynamic hero (heroTest.ts): the headline on screen at the click (hero_variant and its
// words), the visit number, and the headlines of the visitor's earlier visits.
import { MODAL, type DecisionRole, type Timeline } from "@/content/copy";
import { heroEarlier, heroHeadline, heroVariant, heroVisit } from "./heroTest";

// The answers, as the form shows them (Dash's wording, in copy.ts).
const [SOON, MID, LATER, NO_DATE] = MODAL.timelines;
const [RESEARCH, RECOMMEND, DECIDE] = MODAL.roles;

export type LeadInput = { name: string; email: string; firm: string; timeline: Timeline | ""; decision_role: DecisionRole | ""; must_show: string };
export type Route = "calendar" | "follow_up";

type Config = { leadEndpoint?: string; leadEmail?: string; calendarUrl?: string; personalEmailDomains?: string[] };

declare global {
  interface Window {
    CRAFTARC_CONFIG?: Config;
    dataLayer?: Record<string, unknown>[];
    __craftarcNavigate?: (href: string) => void;
    __craftarc?: { scoreLead: typeof scoreLead; routeFor: typeof routeFor };
  }
}

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const ATTR_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "gclid", "li_fat_id"];

export function config(): Config {
  return (typeof window !== "undefined" && window.CRAFTARC_CONFIG) || {};
}

/** The calendar link, if one is set and is a web address. */
export function calendarUrl(): string {
  const url = (config().calendarUrl || "").trim();
  return /^https:\/\/\S+$/i.test(url) ? url : "";
}

/** First touch is kept for the session, so a visitor keeps their campaign tags after moving around. */
export function readAttribution(): Record<string, string> {
  if (typeof window === "undefined") return {};
  try {
    const stored = window.sessionStorage.getItem("craftarc_attr");
    if (stored) return JSON.parse(stored);
  } catch {
    /* storage blocked: attribution still works for this page view */
  }
  const params = new URLSearchParams(window.location.search);
  const out: Record<string, string> = {};
  for (const k of ATTR_KEYS) {
    const v = params.get(k);
    if (v) out[k] = v.slice(0, 200);
  }
  out.referrer = document.referrer || "";
  out.landing_page = window.location.pathname + window.location.search;
  try {
    window.sessionStorage.setItem("craftarc_attr", JSON.stringify(out));
  } catch {
    /* ignore */
  }
  return out;
}

export function emailType(email: string): "work" | "personal" {
  const domain = (email.split("@")[1] || "").toLowerCase();
  return (config().personalEmailDomains || []).includes(domain) ? "personal" : "work";
}

/** Dash's routing rule: 1–3 months or Decide goes to the calendar, everything else to a reply within 24 hours. */
export function routeFor(d: { timeline: string; decision_role: string }): Route {
  return d.timeline === SOON || d.decision_role === DECIDE ? "calendar" : "follow_up";
}

const TIMELINE_POINTS: Record<string, number> = { [SOON]: 50, [MID]: 30, [LATER]: 10, [NO_DATE]: 0 };
const ROLE_POINTS: Record<string, number> = { [DECIDE]: 40, [RECOMMEND]: 25, [RESEARCH]: 10 };

/** Fit with the CraftArc buyer, from the form's answers. priority: hot for a timeline of 1–3 months or the role
 *  Decide, warm for 3–6 months or Recommend, otherwise nurture. fit_score (0 to 100) orders leads within a priority:
 *  timeline (1–3 months 50, 3–6 months 30, 6 months + 10, No date 0) plus role (Decide 40, Recommend 25,
 *  Research 10), plus 10 for a work email. */
export function scoreLead(d: { timeline: string; decision_role: string; email_type: string }) {
  const score = Math.min(100, (TIMELINE_POINTS[d.timeline] ?? 0) + (ROLE_POINTS[d.decision_role] ?? 0) + (d.email_type === "work" ? 10 : 0));
  const priority =
    d.timeline === SOON || d.decision_role === DECIDE ? "hot"
      : d.timeline === MID || d.decision_role === RECOMMEND ? "warm"
        : "nurture";
  return { fit_score: score, priority };
}

export function buildLead(input: LeadInput) {
  const email_type = emailType(input.email);
  return {
    ...input,
    email_type,
    ...scoreLead({ ...input, email_type }),
    route: routeFor(input),
    source: "craftarc-website",
    // The dynamic hero (issue 038): the version on screen at the click, its words, the visit number, and the versions
    // of the visitor's earlier visits, oldest first.
    hero_variant: heroVariant(),
    hero_headline: heroHeadline(heroVariant()),
    hero_visit: heroVisit(),
    hero_earlier: heroEarlier(),
    page: window.location.href.split("#")[0],
    submitted_at: new Date().toISOString(),
    ...readAttribution(),
  };
}

export type Lead = ReturnType<typeof buildLead>;

export function mailtoHref(lead: Lead, to: string) {
  const lines = [
    `Name: ${lead.name}`,
    `Email: ${lead.email}`,
    `Firm: ${lead.firm || "(none)"}`,
    `Need a solution by: ${lead.timeline}`,
    `Role: ${lead.decision_role}`,
    `One thing this call must cover: ${lead.must_show || "(none)"}`,
    "",
    `Route: ${lead.route === "calendar" ? "calendar" : "reply within 24 hours"}, priority: ${lead.priority}`,
    `Headline at click (visit ${lead.hero_visit}): "${lead.hero_headline}"`,
    `Headlines on earlier visits: ${lead.hero_earlier.length ? lead.hero_earlier.map((id) => `"${heroHeadline(id)}"`).join(", ") : "(none)"}`,
  ];
  return `mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent(`CraftArc discovery call request: ${lead.name}`)}&body=${encodeURIComponent(lines.join("\n"))}`;
}

export function track(event: string, data: Record<string, unknown> = {}) {
  if (typeof window === "undefined") return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event, ...data });
}
