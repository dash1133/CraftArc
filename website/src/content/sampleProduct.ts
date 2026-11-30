// Sample data for the product visuals in the kit (src/components/kit). Every name and number is invented.
// Competencies and rating levels are the masked set Dash approved on 29 Nov 2026: never copy names or wording
// from a client's competency framework. The agent is always "CraftArc Agent".

export const LEVELS = ["Developing", "Proficient", "Distinctive"] as const;
export type Level = 0 | 1 | 2;
export const NOT_ENOUGH_EVIDENCE = "Not enough evidence";
export const AGENT_NAME = "CraftArc Agent";

export const ROLES = ["Principal", "Managing Director", "Partner"] as const;
export const ROLE_SHORT = ["Principal", "MD", "Partner"] as const;

export type Domain = { name: string; group: "Traditional" | "Emerging"; skills: string[] };
export const FRAMEWORK: { name: string; version: string; domains: Domain[] } = {
  name: "Leadership standard",
  version: "Version 2 · in use",
  domains: [
    { name: "Origination & Relationships", group: "Traditional", skills: ["Sector Insight", "Relationship Network", "Pipeline Discipline"] },
    { name: "Investment Judgment", group: "Traditional", skills: ["Underwriting Discipline", "Thesis Building", "Diligence Rigor"] },
    { name: "Deal Execution", group: "Traditional", skills: ["Process Leadership", "Negotiation", "Advisor Management"] },
    { name: "Portfolio Value Creation", group: "Traditional", skills: ["Value Plan Delivery", "Board Leadership", "Management Alignment"] },
    { name: "People Leadership", group: "Traditional", skills: ["Coaching & Feedback", "Team Building", "Talent Calls"] },
    { name: "AI & Data Fluency", group: "Emerging", skills: ["AI in Daily Work", "Data-Driven Diligence", "AI in the Portfolio"] },
    { name: "Transformation Leadership", group: "Emerging", skills: ["Leading Change", "Operating Model Redesign", "Stakeholder Mobilization"] },
  ],
};
/** The standard (target level) for each role on the highlighted skill: Principal, MD, Partner. */
export const SKILL_STANDARD: { skill: string; domain: string; byRole: [Level, Level, Level] } = {
  skill: "Underwriting Discipline",
  domain: "Investment Judgment",
  byRole: [1, 2, 2],
};

/* ---------------- people ---------------- */
export const EVALUATOR = { name: "Morgan Hale", role: "Partner, New York", initial: "M" };
export const SUBJECT = { name: "Jordan Ellis", role: "Principal, New York", initial: "J", short: "JE", cycle: "Annual review 2026" };

/* ---------------- Assess: coverage and focus ---------------- */
export type Evidence = { seen: number; heard: number; opinion: number };
export type CoverageRow = {
  competency: string;
  contributors: string[];
  evidence: Evidence | null;
  rating: Level | null;
  target: Level;
  action: { kind: "required" | "covered" | "probe"; label: string; note?: string };
};
export const JOURNEY_STEPS = ["Launch annual review", "Self-review", "Contributor interviews", "Eval.coordinator feedback", "Development plan"];
export const COVERAGE_BEFORE: CoverageRow[] = [
  { competency: "Origination & Relationships", contributors: [], evidence: null, rating: null, target: 1, action: { kind: "required", label: "Action required", note: "Add an MD who saw the banker meetings." } },
  { competency: "Investment Judgment", contributors: ["Lena Ortiz", "Sam Patel"], evidence: { seen: 4, heard: 2, opinion: 1 }, rating: 1, target: 1, action: { kind: "covered", label: "Covered", note: "Ask Sam for one example either way." } },
  { competency: "Portfolio Value Creation", contributors: ["Sam Patel"], evidence: { seen: 3, heard: 0, opinion: 0 }, rating: 2, target: 1, action: { kind: "covered", label: "Covered" } },
  { competency: "People Leadership", contributors: ["Mia Chen", "Omar Haddad"], evidence: { seen: 1, heard: 1, opinion: 3 }, rating: 1, target: 2, action: { kind: "probe", label: "Probe", note: "Three of five accounts are opinion. Ask for an example." } },
];
/** After the evaluator adds a contributor by voice: the first row is assigned. */
export const COVERAGE_AFTER: CoverageRow[] = COVERAGE_BEFORE.map((r, i) =>
  i === 0 ? { ...r, contributors: ["Ravi Menon"], action: { kind: "covered", label: "Assigned", note: "Interview booked for Thursday." } } : r,
);
export const ASSESS_SCRIPT = {
  feed: [
    { kind: "agent" as const, text: "Three of five interviews are in. Lena saw the Harbor diligence first-hand, and Sam saw the first 100 days.", source: "2 interview files" },
    { kind: "you" as const, mode: "Voice" as const, text: "Where are we still thin?" },
  ],
  agentAsks: { said: "Origination. Nobody on the roster saw the banker meetings.", pending: "Add a Managing Director who did?" },
  youAnswer: "Add Ravi Menon. He ran those meetings with Jordan.",
  agentConfirms: "Added Ravi Menon to Origination & Relationships. I will book the interview and tell you when it is done.",
};

/* ---------------- Plan: the bench you have vs the bench you need (PDF sample, made-up 45-person firm) ---------------- */
export const BENCH_FIGURES = [
  { label: "At or above target", value: "80%", change: "16 pts on FY25", dir: "up" as const, good: true, spark: [20, 22, 12, 16, 8] },
  { label: "Ready for the next level", value: "11", change: "8 on FY25", dir: "up" as const, good: true, spark: [24, 23, 20, 15, 7] },
  { label: "Below target now", value: "9", change: "7 fewer than FY25", dir: "down" as const, good: true, spark: [8, 10, 6, 14, 20] },
  { label: "Below target 3+ years", value: "5", alert: "3 with no action", spark: [18, 16, 19, 13, 11] },
];
export const BENCH_BY_LEVEL = [
  { label: "Partner", sub: "9 people", below: 5, at: 4, above: 0 },
  { label: "Principal", sub: "22 people", below: 4, at: 10, above: 8 },
  { label: "Managing Director", sub: "14 people", below: 0, at: 11, above: 3 },
];
export const BENCH_TOTAL = { label: "All levels", sub: "45 people", below: 9, at: 25, above: 11 };
export const BELOW_BY_COMPETENCY = {
  cols: ["Principal", "MD", "Partner", "All"],
  rows: [
    { label: "Origination & Relationships", values: [9, 0, 0, 4] },
    { label: "Investment Judgment", values: [0, 0, 11, 2] },
    { label: "Deal Execution", values: [0, 0, 0, 0] },
    { label: "Portfolio Value Creation", values: [5, 0, 0, 2] },
    { label: "People Leadership", values: [0, 0, 0, 0] },
    { label: "AI & Data Fluency", values: [18, 7, 89, 29] },
    { label: "Transformation Leadership", values: [27, 29, 56, 33] },
  ],
};
export const PLAN_FEED = [
  { kind: "done" as const, text: "Read 45 reviews across five cycles" },
  { kind: "agent" as const, lead: "Agent brief.", text: "Partners carry the shortfall: 5 of 9 are below target (56%), against 18% of Principals and none of the MDs. The gap sits in the emerging competencies.", source: "45 reviews" },
  { kind: "you" as const, mode: "Text" as const, text: "Which Partners have no development plan?" },
  { kind: "agent" as const, text: "Three of the five. Two have been below target for three years with no action recorded. A decision date would help. People make that call, not me." },
  { kind: "chips" as const, items: ["What should leadership act on first?", "Is development spend going to the right levers?"] },
];

/* ---------------- Grow: the development plan ---------------- */
export const PLAN_ROWS = [
  { competency: "Origination & Relationships", rating: 0 as Level, target: 1 as Level, next: 2 as Level, goals: ["Own an origination channel", "A repeatable sourcing rhythm", "Two add-on leads a quarter"], done: 4, total: 8 },
  { competency: "Investment Judgment", rating: 1 as Level, target: 1 as Level, next: 2 as Level, goals: ["Write my own investment view on every deal I lead", "Run one diligence workstream end to end"], done: 3, total: 6 },
  { competency: "People Leadership", rating: 2 as Level, target: 2 as Level, next: 2 as Level, goals: ["Coach two associates to lead a workstream"], done: 1, total: 4 },
];
export const GOAL = {
  title: "Own an origination channel",
  status: "On track",
  target: "Target 26 Feb 2027",
  current: "I rely mostly on referrals and respond to opportunities as they arise.",
  targetBehavior: "A repeatable outbound channel with weekly targets and three qualified leads a month.",
  arena: "Founder outreach, industry events and the weekly pipeline meeting.",
};
/** Self-assessment vs colleague view on the 0 to 2 scale (colleagues are an average, so fractional). */
export const DRIFT = [
  { label: "Origination", self: 0.65, colleagues: 0.15, widening: false },
  { label: "Investment Judgment", self: 1.95, colleagues: 0.6, widening: true },
  { label: "People Leadership", self: 1.95, colleagues: 1.85, widening: false },
];
export const GROW_FEED = [
  { kind: "agent" as const, text: "For “Own an origination channel”, two people built one in the last three years: Priya Nair (MD) and Tom Weller (Partner). Priya has 30 minutes on Tuesday.", source: "Mentor list" },
  { kind: "you" as const, mode: "Voice" as const, text: "Book Priya. Remind me on Monday what to bring." },
  { kind: "agent" as const, text: "Booked for Tuesday 8 Dec at 9:00, and added to the goal as an activity. On Monday I will send you three questions from your last review." },
  { kind: "notice" as const, ok: true, text: "Activity added: Mentor session with Priya Nair · Tue 8 Dec" },
];
