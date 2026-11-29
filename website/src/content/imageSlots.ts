// Image slots: every place on the page where an image goes (Dash, 29 Nov 2026: "Allow an image for every section
// except What makes us distinctive and Proof. There is an image section for each step in How it works.").
// Later the same day Dash made Why now three plain columns with no image ("Maybe we don't have an image"), so
// there are 23 slots: the hero video poster, Trust, and one for each of the 21 How it works steps.
//
// How to fill a slot:
//   1. Put the image in website/public/images/slots/, named after the slot, for example how-define-3.png.
//   2. Add `src: "/images/slots/how-define-3.png"` and a one-sentence `alt` to that slot's entry below.
//   3. Rebuild (npm run build in website/), run the checks, and commit website/out with the change.
// An empty slot shows a calm empty frame to visitors and is marked data-placeholder, so launch_check.py lists it.
// With ?review on the address, each empty frame shows its id and brief.
//
// The brief says what the image should show, from the copy next to the slot. Keep the aspect ratio when you
// design the image (the frame keeps it whether or not an image is there).
//
// Rules for every image (Dash, 29 Nov 2026):
//   - The AI agent is always called "CraftArc Agent" (never "AI coach", "Ask ARC" or any other name).
//   - Ratings have exactly three levels: Developing, Proficient, Distinctive (plus "Not enough evidence").
//     These names are masked: never use a client's own level names. Never a 1 to 4 or 1 to 5 scale.
//   - Competency names come only from the masked sample set: Origination & Relationships, Investment Judgment,
//     Deal Execution, Portfolio Value Creation, People Leadership (traditional), and AI & Data Fluency,
//     Transformation Leadership (emerging). Never copy names or wording from a client's competency framework.
//   - Never name or show the client. People and numbers in an image are sample data.

import type { PartName } from "./copy";

export type SlotSection = "Hero" | "How it works" | "Trust";
export type SlotAspect = "16/9" | "16/10" | "4/3";
export type ImageSlotEntry = {
  id: string;
  section: SlotSection;
  part?: PartName;
  step?: number;
  aspect: SlotAspect;
  brief: string;
  src?: string;
  alt?: string;
};

export const IMAGE_SLOTS = [
  // ---------------------------------------------------------------- one slot each: Hero, Trust
  { id: "hero-video", section: "Hero", aspect: "16/9", brief: "Poster frame for the 60-second explainer film, shown until the film is ready and before it plays" },
  { id: "trust", section: "Trust", aspect: "4/3", brief: "A person approving an assessment in the system, with each fact tagged by source and the CraftArc Agent clearly labeled as AI" },

  // ---------------------------------------------------------------- How it works: Define (6 steps)
  { id: "how-define-1", section: "How it works", part: "Define", step: 1, aspect: "16/10", brief: "Define step 1: a proven leadership framework, its core attributes drawn from industry leaders and global institutions" },
  { id: "how-define-2", section: "How it works", part: "Define", step: 2, aspect: "16/10", brief: "Define step 2: the CraftArc Agent turning a team's unstructured discussion into a coherent framework, checked for consistency" },
  { id: "how-define-3", section: "How it works", part: "Define", step: 3, aspect: "16/10", brief: "Define step 3: the CraftArc Agent taking notes in a leadership discussion and offering an independent point of view" },
  { id: "how-define-4", section: "How it works", part: "Define", step: 4, aspect: "16/10", brief: "Define step 4: the same standard and the same message shown in several languages" },
  { id: "how-define-5", section: "How it works", part: "Define", step: 5, aspect: "16/10", brief: "Define step 5: a cycle synthesized by theme, with points of confusion and suggested new competencies" },
  { id: "how-define-6", section: "How it works", part: "Define", step: 6, aspect: "16/10", brief: "Define step 6: a framework change carried into every conversation, with no guides rewritten" },

  // ---------------------------------------------------------------- How it works: Assess (7 steps)
  { id: "how-assess-1", section: "How it works", part: "Assess", step: 1, aspect: "16/10", brief: "Assess step 1: a self-assessment conversation with the CraftArc Agent, with the year's work pulled together from emails and conversations" },
  { id: "how-assess-2", section: "How it works", part: "Assess", step: 2, aspect: "16/10", brief: "Assess step 2: the evaluator and the CraftArc Agent shaping the questions and choosing who takes part" },
  { id: "how-assess-3", section: "How it works", part: "Assess", step: 3, aspect: "16/10", brief: "Assess step 3: evidence tagged first-hand, heard from others, or opinion" },
  { id: "how-assess-4", section: "How it works", part: "Assess", step: 4, aspect: "16/10", brief: "Assess step 4: dozens of inputs reconciled into one coherent draft in the evaluator's voice" },
  { id: "how-assess-5", section: "How it works", part: "Assess", step: 5, aspect: "16/10", brief: "Assess step 5: two versions of one assessment side by side, one for the executive committee and one for the person" },
  { id: "how-assess-6", section: "How it works", part: "Assess", step: 6, aspect: "16/10", brief: "Assess step 6: a person requesting their own checkpoint mid-cycle" },
  { id: "how-assess-7", section: "How it works", part: "Assess", step: 7, aspect: "16/10", brief: "Assess step 7: an evaluator setting repeat checkpoints where performance is in doubt" },

  // ---------------------------------------------------------------- How it works: Plan (4 steps)
  { id: "how-plan-1", section: "How it works", part: "Plan", step: 1, aspect: "16/10", brief: "Plan step 1: the CraftArc Agent answering a leadership team's question about the bench, with its read and the evidence" },
  { id: "how-plan-2", section: "How it works", part: "Plan", step: 2, aspect: "16/10", brief: "Plan step 2: the options for one shortfall, from accepting it to rethinking the role" },
  { id: "how-plan-3", section: "How it works", part: "Plan", step: 3, aspect: "16/10", brief: "Plan step 3: the levers for closing a gap and the effect each one has on it" },
  { id: "how-plan-4", section: "How it works", part: "Plan", step: 4, aspect: "16/10", brief: "Plan step 4: progress against the agreed focus areas, by level and by competency, as the board sees it" },

  // ---------------------------------------------------------------- How it works: Grow (4 steps)
  { id: "how-grow-1", section: "How it works", part: "Grow", step: 1, aspect: "16/10", brief: "Grow step 1: a personal path to the next role in observable behaviors, with milestones and checkpoints" },
  { id: "how-grow-2", section: "How it works", part: "Grow", step: 2, aspect: "16/10", brief: "Grow step 2: the CraftArc Agent researching development options for one person, booking the time and following up" },
  { id: "how-grow-3", section: "How it works", part: "Grow", step: 3, aspect: "16/10", brief: "Grow step 3: a self-assessment compared with how colleagues see a leader, with a widening gap flagged" },
  { id: "how-grow-4", section: "How it works", part: "Grow", step: 4, aspect: "16/10", brief: "Grow step 4: a specialized development path for one group, such as first-time managers, made personal for each person" },
] as const satisfies readonly ImageSlotEntry[];

export type SlotId = (typeof IMAGE_SLOTS)[number]["id"];

/** One slot's entry, by id. */
export function getSlot(id: SlotId): ImageSlotEntry {
  return (IMAGE_SLOTS as readonly ImageSlotEntry[]).find((s) => s.id === id) as ImageSlotEntry;
}

/** The slot id for a How it works step, for example stepSlotId("Define", 3) is "how-define-3". */
export function stepSlotId(part: PartName, step: number): SlotId {
  return `how-${part.toLowerCase()}-${step}` as SlotId;
}
