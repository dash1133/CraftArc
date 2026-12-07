// Image slots: every place on the page where an image goes (Dash, 29 Nov 2026: "Allow an image for every section
// except What makes us distinctive and Proof. There is an image section for each step in How it works.").
// Later the same day Dash made Why now three plain columns with no image ("Maybe we don't have an image"), and then
// took the image out of Trust ("no image needed. The accordion alone is good enough"). So there are 22 slots: the
// hero video poster, and one for each of the 21 How it works steps (shown beside the step titles, with the step's
// text under the image as its caption).
//
// Since issue 021 (Dash, 30 Nov 2026), the 21 How it works slots show the step images from the visual kit
// (src/components/kit/steps), as live product views with sample data: `visual: "kit"` and a one-sentence `alt`.
// Since the redesign of 2 Dec 2026 the hero film's poster shows Assess step 1 as a still, so no slot is empty.
//
// How to fill a slot with an image file instead:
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

export type SlotSection = "Hero" | "How it works";
export type SlotAspect = "16/9" | "16/10";
export type ImageSlotEntry = {
  id: string;
  section: SlotSection;
  part?: PartName;
  step?: number;
  aspect: SlotAspect;
  brief: string;
  src?: string;
  alt?: string;
  /** "kit": the slot shows its live product view from the visual kit (src/components/visuals/StepVisual.tsx).
   *  "film": the slot plays its product film (src/components/visuals/StepFilm.tsx), the standard frame with camera
   *  and the CraftArc Agent's voice (ARC Visual System, Draft 5, section 10). */
  visual?: "kit" | "film";
  /** For "film": the video, its poster and its captions, rendered by scripts/film/render.mjs into public/films/. */
  film?: { src: string; poster: string; captions: string };
};

export const IMAGE_SLOTS = [
  // ---------------------------------------------------------------- Hero
  { id: "hero-video", section: "Hero", aspect: "16/9", brief: "Poster frame for the 60-second explainer film, shown until the film is ready and before it plays", visual: "kit", alt: "Sample screen: a self-assessment with the CraftArc Agent, the poster for the film." },

  // ---------------------------------------------------------------- How it works: Define (6 steps)
  { id: "how-define-1", section: "How it works", part: "Define", step: 1, aspect: "16/10", brief: "Define step 1: a proven leadership framework, its core attributes drawn from industry leaders and global institutions", visual: "kit", alt: "Sample screens: CraftArc's leadership experts and knowledge base frame a leadership framework, which opens into its competencies and skills." },
  { id: "how-define-2", section: "How it works", part: "Define", step: 2, aspect: "16/10", brief: "Define step 2: the CraftArc Agent turning a team's unstructured discussion into a coherent framework, checked for consistency", visual: "kit", alt: "Sample screens: the CraftArc Agent checks the firm's inputs and turns them into one leadership model with ratings and skills." },
  { id: "how-define-3", section: "How it works", part: "Define", step: 3, aspect: "16/10", brief: "Define step 3: the CraftArc Agent taking notes in a leadership discussion and offering an independent point of view", visual: "kit", alt: "Sample screens: in a self-assessment by voice, the CraftArc Agent quotes the firm's policies and approved leadership discussions." },
  { id: "how-define-4", section: "How it works", part: "Define", step: 4, aspect: "16/10", brief: "Define step 4: the same standard and the same message shown in several languages", visual: "kit", alt: "Sample screens: the same self-assessment question in English, Japanese and German, each with the same follow-up." },
  { id: "how-define-5", section: "How it works", part: "Define", step: 5, aspect: "16/10", brief: "Define step 5: a cycle synthesized by theme, with points of confusion and suggested new competencies", visual: "kit", alt: "Sample screens: the learning loop for a review cycle, with points of confusion, suggested competencies and quotes." },
  { id: "how-define-6", section: "How it works", part: "Define", step: 6, aspect: "16/10", brief: "Define step 6: a framework change carried into every conversation, with no guides rewritten", visual: "kit", alt: "Sample screens: an approved update to the framework flows into the agent's prompts and into every conversation." },

  // ---------------------------------------------------------------- How it works: Assess (7 steps)
  { id: "how-assess-1", section: "How it works", part: "Assess", step: 1, aspect: "16/9", brief: "Assess step 1: a self-assessment conversation with the CraftArc Agent, with the year's work pulled together from emails and conversations", visual: "film", film: { src: "/films/assess-1.mp4", poster: "/films/assess-1.jpg", captions: "/films/assess-1.vtt" }, alt: "Sample film: the person connects Outlook and turns on Voice mode, and the CraftArc Agent and the person talk through their year, with sources." },
  { id: "how-assess-2", section: "How it works", part: "Assess", step: 2, aspect: "16/10", brief: "Assess step 2: the evaluator and the CraftArc Agent shaping the questions and choosing who takes part", visual: "kit", alt: "Sample screens: the evaluator and the CraftArc Agent shape the questions, choose the contributors and check coverage." },
  { id: "how-assess-3", section: "How it works", part: "Assess", step: 3, aspect: "16/10", brief: "Assess step 3: evidence tagged first-hand, heard from others, or opinion", visual: "kit", alt: "Sample screens: a contributor interview with each fact tagged, then the interview file the agent writes for the evaluator." },
  { id: "how-assess-4", section: "How it works", part: "Assess", step: 4, aspect: "16/10", brief: "Assess step 4: dozens of inputs reconciled into one coherent draft in the evaluator's voice", visual: "kit", alt: "Sample screens: the CraftArc Agent reads every input, then drafts the full Executive Committee writeup." },
  { id: "how-assess-5", section: "How it works", part: "Assess", step: 5, aspect: "16/10", brief: "Assess step 5: two versions of one assessment side by side, one for the executive committee and one for the person", visual: "kit", alt: "Sample screens: the Executive Committee writeup and the note to the person side by side, with the same points highlighted." },
  { id: "how-assess-6", section: "How it works", part: "Assess", step: 6, aspect: "16/10", brief: "Assess step 6: a person requesting their own checkpoint mid-cycle", visual: "kit", alt: "Sample screens: in My Reviews, a person requests a quarterly checkpoint, and it appears as a new row." },
  { id: "how-assess-7", section: "How it works", part: "Assess", step: 7, aspect: "16/10", brief: "Assess step 7: an evaluator setting repeat checkpoints where performance is in doubt", visual: "kit", alt: "Sample screens: in My People, the evaluator sees each quarterly checkpoint, its five steps and its status." },

  // ---------------------------------------------------------------- How it works: Plan (4 steps)
  { id: "how-plan-1", section: "How it works", part: "Plan", step: 1, aspect: "16/10", brief: "Plan step 1: the CraftArc Agent answering a leadership team's question about the bench, with its read and the evidence", visual: "kit", alt: "Sample screens: the leadership team asks three questions, and each answer opens with the agent's read and its evidence." },
  { id: "how-plan-2", section: "How it works", part: "Plan", step: 2, aspect: "16/10", brief: "Plan step 2: the options for one shortfall, from accepting it to rethinking the role", visual: "kit", alt: "Sample screens: the shortfalls ranked, the four options with the agent's view, then the focus the leadership team agrees." },
  { id: "how-plan-3", section: "How it works", part: "Plan", step: 3, aspect: "16/10", brief: "Plan step 3: the levers for closing a gap and the effect each one has on it", visual: "kit", alt: "Sample screens: what each talent lever closed, wherever it runs, and which mix of development gains the most." },
  { id: "how-plan-4", section: "How it works", part: "Plan", step: 4, aspect: "16/10", brief: "Plan step 4: progress against the agreed focus areas, by level and by competency, as the board sees it", visual: "kit", alt: "Sample screens: the agreed focus areas tracked over time, then the board update that a person approves." },

  // ---------------------------------------------------------------- How it works: Grow (4 steps)
  { id: "how-grow-1", section: "How it works", part: "Grow", step: 1, aspect: "16/10", brief: "Grow step 1: a personal path to the next role in observable behaviors, with milestones and checkpoints", visual: "kit", alt: "Sample screens: what the next role asks in observable behaviors, two routes, then a development plan with milestones." },
  { id: "how-grow-2", section: "How it works", part: "Grow", step: 2, aspect: "16/10", brief: "Grow step 2: the CraftArc Agent researching development options for one person, booking the time and following up", visual: "kit", alt: "Sample screens: the development assistant finds options, books a mentor by voice and follows up a week later." },
  { id: "how-grow-3", section: "How it works", part: "Grow", step: 3, aspect: "16/10", brief: "Grow step 3: a self-assessment compared with how colleagues see a leader, with a widening gap flagged", visual: "kit", alt: "Sample screens: a widening gap between a self-assessment and the colleagues' view, the evidence, and a checkpoint the evaluator sets." },
  { id: "how-grow-4", section: "How it works", part: "Grow", step: 4, aspect: "16/10", brief: "Grow step 4: a specialized development path for one group, such as first-time managers, made personal for each person", visual: "kit", alt: "Sample screens: what worked for first-time managers, the path built from it, and its version for one person." },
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
