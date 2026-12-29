// All website copy, in one place. Source: "CraftArc Website Copy, Final" (Dash, 28 Nov 2026),
// docs/source/CraftArc_Website_Copy_Final.pdf. Dash, 29 Nov 2026: "final wording. do not change."
// Every line below is verbatim, character for character. Do not rewrite, shorten, merge or fix a line,
// even where it breaks the house writing rules: if a section is long, make the type smaller.
// tests/copy_lint.py checks the built page against tests/approved_copy.txt, the same copy as plain text.
// Text here that is not from the final copy:
//   - Dash's own wording of 29 Nov 2026, kept as he wrote it: the call to action ("Request Discovery Call") and the
//     discovery call form's questions and options (CTA.primary, MODAL.fields, MODAL.timelines, MODAL.roles).
//   - Text we wrote at Dash's request, which follows the writing rules: the Proof box headers (PROOF.experience.headers),
//     and the changes Dash approved from the reader review of 10 Dec 2026: the hero's security label (HERO.security),
//     the Proof figures (PROOF.metrics), three Trust questions (TRUST.qa) and the form's last question
//     (MODAL.fields.mustShow) and its Firm field.
//   - Text outside the page body: the rest of the discovery call form (MODAL), the page title and description
//     (META, built from the hero's own lines) and the review-mode badges.

/** The four parts, in hero order. They share one neutral chip style and are told apart by name and icon
 *  (PART_CHIP and PART_ICON in visuals/ui.tsx), never by hue. */
export type PartName = "Define" | "Assess" | "Plan" | "Grow";

/** Calls to action. Dash, 29 Nov 2026, settling the final copy's open item on button wording: "Request Discovery
 *  Call" replaces "Book a Briefing". It opens the discovery call form. Since issue 034 (Dash, 10 Dec 2026: "remove the
 *  book discovery and watch 60s button") it is in the navbar only, and "Watch the 90s Story" is only the label of the
 *  hero film's play button. Issue 039 (Dash, 29 Dec 2026: "lets change the website to show the 90 second video"): the
 *  final copy's "Watch the 60s Story" became "Watch the 90s Story", for the 90-second product film. */
export const CTA = {
  primary: "Request Discovery Call",
  watch: "Watch the 90s Story",
  submit: "Request discovery call",
} as const;

/** Navbar labels are the section names (Dash, 29 Nov 2026). */
export const NAV = [
  { href: "#why-now", label: "Why now" },
  { href: "#distinctive", label: "What makes us distinctive" },
  { href: "#proof", label: "Proof" },
  { href: "#how", label: "How it works" },
  { href: "#trust", label: "Trust" },
] as const;

/** 1. Hero. The security label sits above the headline. Dash, 10 Dec 2026 (reader review, point 1): "SOC 2 Type 2"
 *  replaces the final copy's "SOC 2 · ISO 27001", because only SOC 2 Type 2 is confirmed (Trust says the same).
 *  The headline and the line under it are an A/B test (Dash, 10 Dec 2026, see src/lib/heroTest.ts). "bridge" is
 *  Dash's own wording of 10 Dec 2026 ("Lets change it to - Bridge your leadership gap second line - Develop leaders
 *  you have into the leaders you want"), kept exactly as he wrote it. It is listed first, so it is the version shown
 *  without JavaScript, in search results and in link previews. "board" is the final copy's headline and bridge line.
 *  `highlight` is the phrase the page sets in the brand blue (the words are unchanged). `emphasis` are the phrases of
 *  the line under it that the page sets in bold. Dash, 10 Dec 2026: "Develop leaders you HAVE into the leaders you WANT
 *  - make it more prominent - still a subtitle" (issue 034), then "wanted emphasis and not capitals, switch to bold -
 *  leaders you have and leaders you want" (issue 035). The words are unchanged.
 *  "develop" is Dash's third version, added on 11 Dec 2026 (issue 036): "alternate title - Develop the leaders you have
 *  into the leaders you want tagline Bridge the leadership gap efficiently through AI". Both lines are kept exactly as
 *  he wrote them. The page sets "the leaders you want" in the brand blue, like the other versions' highlights. */
export const HERO = {
  security: "SOC 2 Type 2",
  variants: [
    {
      id: "bridge",
      headline: "Bridge your leadership gap",
      highlight: "leadership gap",
      bridge: "Develop leaders you have into the leaders you want",
      emphasis: ["leaders you have", "leaders you want"],
    },
    {
      id: "board",
      headline: "Can you show your board today how deep your bench really is?",
      highlight: "how deep your bench",
      bridge: "CraftArc can, without drowning your leaders in process. Built on the methods of leading management consulting firms, its AI agent holds the dialogues, applies your standard consistently, acts as a sounding board, and looks around the corners of your data, to help you:",
      emphasis: [],
    },
    {
      id: "develop",
      headline: "Develop the leaders you have into the leaders you want",
      highlight: "the leaders you want",
      bridge: "Bridge the leadership gap efficiently through AI",
      emphasis: [],
    },
  ],
} as const;

/** The four parts and their hero lines. How it works opens each part with the same line. */
export const PARTS: readonly { name: PartName; line: string }[] = [
  { name: "Define", line: "Set one clear standard for what great looks like at every level." },
  { name: "Assess", line: "Know each leader's strengths and gaps, based on evidence, not opinion." },
  { name: "Plan", line: "Close the gap between the bench you need and the bench you have." },
  { name: "Grow", line: "Prepare leaders for their next role, and spot who's off track." },
];

/** 2. Why now. Three paragraphs, each led by its bold opening sentence. */
export const WHY_NOW = {
  title: "Why now",
  items: [
    {
      lead: "Your own leaders are asking for it.",
      body: "Check your leaders' feedback from the last cycle. Year after year, they ask for the same things: more dialogue, more evidence behind the feedback, and more time on what helps them grow. Now you can give it to them.",
    },
    {
      lead: "Leadership in the AI era.",
      body: "AI is forcing every company to rethink its business model, and 94% of leaders say it's already changing the job (ON Partners, 2026 leadership report). Leading firms are upgrading their leadership models. Are you building the leaders this new world needs?",
      // Search results support this figure (ON Partners, "The Widening Gap", May 2026), but the report could
      // not be opened at source. It stays verbatim, marked for the launch check (docs/Claims_Ledger.md, F01).
      verify: { text: "94% of leaders say it's already changing the job (ON Partners, 2026 leadership report).", badge: "Verify the ON Partners figure at source" },
    },
    {
      lead: "The hidden cost of inaction.",
      body: "It's real money in your P&L, just not on a line of its own. It comes from delays in moving out off-track leaders, strong ones lost to blind spots, and your best people held back by thin feedback.",
    },
  ],
} as const;

/** 3. What makes us distinctive. Four use-case tabs. Each box pairs each pain with its own solution, under one
 *  outcome. The page shows one pain and its solution per slide, with the box's outcome fixed above the slides
 *  (Dash, 29 Nov 2026), and leaves off the outcome's final period. The tags are small corner labels on each solution.
 *  Professional Services is locked. The other three are drafts Dash chose not to review line by line, and
 *  Fast Growth may be dropped (open item). */
export type Pair = { pain: string; solution: string; tags: readonly PartName[] };
export type Box = { pairs: readonly Pair[]; outcome: string };
export type UseCaseTab = { id: string; name: string; status: "locked" | "draft"; reviewNote?: string; boxes: readonly Box[] };

export const DISTINCTIVE: { title: string; tabs: readonly UseCaseTab[] } = {
  title: "What makes us distinctive",
  tabs: [
    {
      id: "professional-services",
      name: "Professional Services",
      status: "locked",
      boxes: [
        {
          pairs: [
            {
              pain: "What's required of a partner keeps evolving. Yet every refinement to the competency model means rewriting guides and retraining every reviewer. So your model stays years behind the partners you need.",
              solution: "Refine your competency model whenever the business needs it. The agent becomes the steward of every change, carrying it into each conversation, so there's no retraining and no rewriting of guides.",
              tags: ["Define"],
            },
          ],
          outcome: "Partners built for the world your firm is heading into.",
        },
        {
          pairs: [
            {
              pain: "Partners are stretched thin, so feedback gets rushed. It's often incomplete, and susceptible to bias from whoever speaks loudest.",
              solution: "Gather complete, evidence-based feedback in a fraction of the time. The agent collects input from everyone who works with each associate, weighs it the same way for everyone, and applies guardrails against bias. Partners spend their time on judgment and engagement, not chasing information.",
              tags: ["Assess"],
            },
            {
              pain: "The path to partner is long, and associates often lose line of sight to it. They're never quite sure where they stand, or what it will really take to get there.",
              solution: "Give every associate their own path to partner. The agent shapes a route around each person's strengths, agreed with the firm. It shows them the training, mentors and opportunities that fit, and lets them ask for feedback at any time, so they always know if they're on track.",
              tags: ["Assess", "Grow"],
            },
            {
              pain: "Even when feedback is accurate, it often lands badly. Delivered bluntly or in the wrong tone, it feels harsh or demoralizing, and associates tune it out instead of acting on it.",
              solution: "Deliver feedback each associate can hear and act on. The agent learns each person's preferences, and personalizes the tone without softening the substance. Feedback stays honest, and lands as support, not judgment.",
              tags: ["Assess"],
            },
          ],
          outcome: "Your rising stars stay, instead of leaving in years three to five.",
        },
        {
          pairs: [
            {
              pain: "Every person is expected to own their development, yet they're juggling clients, managers and family. Development gets pushed to next week, every week.",
              solution: "Give every person an assistant trained in supporting development activities. It does the legwork: researching options, booking the time and following up. So development actually happens, even in the busiest weeks.",
              tags: ["Grow"],
            },
            {
              pain: "Your firm offers rich training, mentors and on-the-job experiences. But they're hard to discover, and busy people rarely find the right one at the right time. So much of what's offered goes underused.",
              solution: "Make every development resource easy to discover. An active assistant is always at work for each person, matching their goals and gaps to the right training, mentor or experience at the right moment. So more of what your firm offers actually gets used.",
              tags: ["Grow"],
            },
          ],
          outcome: "Your people feel they're learning and becoming better versions of themselves.",
        },
        {
          pairs: [
            {
              pain: "Performance issues are often detected late. And because correction cycles follow the performance review cycle, they take a long time to resolve, either way.",
              solution: "Resolve performance issues faster, and fairly. Anyone on performance watch can be assessed as often as needed, without the usual overhead. Each round gives them evidence-based feedback, so they either make the needed corrections or move on sooner.",
              tags: ["Assess"],
            },
          ],
          outcome: "Performance issues resolved sooner, and fairly, whether people correct course or move on.",
        },
      ],
    },
    {
      id: "global-teams",
      name: "Global Teams",
      status: "draft",
      boxes: [
        {
          pairs: [
            {
              pain: "Global firms want one leadership standard applied the same way everywhere. But head office defines it while regional evaluators do the scoring, each through their own culture, so ratings are harder to compare across offices.",
              solution: "Apply one standard the same way in every country. The agent explains the standard in each region's language and business context, and applies it consistently in every conversation.",
              tags: ["Define"],
            },
          ],
          outcome: "One standard for leadership, understood the same way everywhere.",
        },
        {
          pairs: [
            {
              pain: "Feedback that works well in one culture can land badly in another.",
              solution: "Deliver feedback each leader can hear and act on, in their own culture. The agent learns each person's preferences, and personalizes the tone without softening the substance.",
              tags: ["Assess"],
            },
            {
              pain: "Performance issues in distant offices can take longer to surface and to resolve.",
              solution: "Resolve performance issues faster, and fairly, in any office. Anyone on performance watch can be assessed as often as needed, without the usual overhead. Each round gives them evidence-based feedback, so they either make the needed corrections or move on sooner.",
              tags: ["Assess"],
            },
            {
              pain: "Trust and contact naturally fade with distance from head office. Firms want leaders in every office to be seen as clearly as those close to the centre.",
              solution: "See every leader on their merits, wherever they sit. The agent gathers first-hand evidence from colleagues across time zones, without adding meetings, and weighs it the same way for everyone.",
              tags: ["Assess"],
            },
            {
              pain: "Ratings can drift by region, and it's hard to tell a real performance gap from a cultural difference.",
              solution: "Read every rating in its cultural context. The agent knows that rating habits differ by country, with some evaluators rating generously and others rarely giving top marks, and it adjusts for this. So a strong rating means the same thing in every office.",
              tags: ["Assess"],
            },
          ],
          outcome: "Talent is seen on its merits, wherever it sits.",
        },
        {
          pairs: [
            {
              pain: "Leaders are expected to own their development while juggling clients, time zones and travel.",
              solution: "Give every leader an assistant trained in supporting development activities. It does the legwork: researching options, booking the time and following up, across time zones.",
              tags: ["Grow"],
            },
            {
              pain: "Leaders want to know where they stand and what comes next, wherever they work.",
              solution: "Give every leader their own path to their next role. The agent shapes a route around each person's strengths, agreed with the firm, and lets them ask for feedback at any time.",
              tags: ["Assess", "Grow"],
            },
            {
              pain: "Firms want development opportunities to reach every office. But mentors, cross-border assignments and training elsewhere in the firm are harder to discover from a regional office.",
              solution: "Make every development opportunity discoverable, in any country. An active assistant is always at work for each leader, matching their goals to the right mentor, assignment or training anywhere in the firm.",
              tags: ["Grow"],
            },
          ],
          outcome: "Your people feel they're growing, wherever they work.",
        },
        {
          pairs: [
            {
              pain: "Talent reviews often happen country by country. When a leadership role opens, it's hard to see strong candidates in other offices.",
              solution: "Find strong candidates anywhere in the firm. When a role opens, the agent searches the whole global bench against what the role requires, and surfaces people the hiring leader may never have met.",
              tags: ["Plan"],
            },
            {
              pain: "Firms want more local leaders stepping into global roles. But from a regional office, it's harder to see what those roles require, and harder to prepare for them.",
              solution: "Grow more local leaders into global roles. The agent shows each one what an international role requires, and an assistant trained in supporting development activities helps them build toward it.",
              tags: ["Grow"],
            },
          ],
          outcome: "A global bench you can deploy across borders.",
        },
      ],
    },
    {
      id: "mergers-acquisitions",
      name: "Mergers & Acquisitions",
      status: "draft",
      boxes: [
        {
          pairs: [
            {
              pain: "Where a leader's fit is uncertain after close, one assessment rarely settles it.",
              solution: "Assess as often as needed through the integration. Anyone on performance watch gets evidence-based feedback each round, so they either make the needed corrections or move on sooner.",
              tags: ["Assess"],
            },
            {
              pain: "After a deal, leadership decisions have to be made fast, often on limited information. Acquirers want to keep the strongest leaders from both sides, but a few interviews give them little to go on.",
              solution: "Know which leaders to keep within weeks of close. The agent assesses leaders from both firms against one standard, using first-hand evidence from the people who work with them.",
              tags: ["Assess"],
            },
          ],
          outcome: "You keep the right leaders, decided quickly and fairly.",
        },
        {
          pairs: [
            {
              pain: "Each firm arrives with its own competency model and its own unwritten rules. Bringing them into one way of judging leaders takes time, and until then two standards run side by side.",
              solution: "Bring both firms onto one leadership standard. The agent becomes the steward of that standard, carrying it into every conversation, so there's no retraining and no rewriting of guides.",
              tags: ["Define"],
            },
            {
              pain: "Cultural misalignment is the most commonly cited obstacle in integration, yet it's hard to see where the two firms' expectations of a leader actually differ.",
              solution: "Map where the two leadership cultures differ, before it causes friction. The agent asks leaders from both firms how real decisions get made, such as who approves an exception or how disagreements are resolved, and shows where the answers diverge.",
              tags: ["Assess"],
            },
          ],
          outcome: "One leadership culture, not two.",
        },
        {
          pairs: [
            {
              pain: "In a period of uncertainty, feedback can easily land as a threat.",
              solution: "Deliver feedback each leader can hear and act on. The agent learns each person's preferences, and personalizes the tone without softening the substance.",
              tags: ["Assess"],
            },
            {
              pain: "During integration, development tends to pause while everyone focuses on the deal. And the combined firm's mentors, training and roles are hard to discover across two organizations.",
              solution: "Keep development moving through the integration. An assistant trained in supporting development activities does the legwork for each leader, and matches their goals to the right mentor, training or role on either side.",
              tags: ["Grow"],
            },
            {
              pain: "Acquired employees leave at higher rates than comparable hires, and the strongest have the most options. With managers focused on integration, leaders can go a long time without a clear view of their future.",
              solution: "Give every leader a clear path in the combined firm. The agent shapes a route around each person's strengths, agreed with the firm, and lets them ask for feedback at any time.",
              tags: ["Grow"],
            },
          ],
          outcome: "Key talent stays through the integration.",
        },
        {
          pairs: [
            {
              pain: "Boards and employees want to understand why one leader stayed and another left. Firms want those decisions grounded in evidence that's easy to show.",
              solution: "Make every keep, move or exit decision one you can defend. The agent builds an evidence trail for each decision, and shows the combined bench: where it is deep, where it is thin, and where to act.",
              tags: ["Plan"],
            },
          ],
          outcome: "Leadership decisions you can defend to the board.",
        },
      ],
    },
    {
      id: "fast-growth",
      name: "Fast Growth",
      status: "draft",
      reviewNote: "Draft. Dash is still deciding whether the Fast Growth tab stays (open item)",
      boxes: [
        {
          pairs: [
            {
              pain: "Fast-growing companies often promote their best individual contributors into management out of necessity, not by design. They'd like to prepare them, but there's rarely time.",
              solution: "Turn first-time managers into leaders. An assistant trained in supporting development activities coaches each new manager between reviews, against a clear standard for their new level.",
              tags: ["Grow"],
            },
            {
              pain: "What's expected of a leader keeps evolving as the company grows. Yet every refinement means rewriting guides and retraining evaluators, so the standard can fall behind the company.",
              solution: "Refine your leadership standard whenever the company needs it. The agent becomes the steward of every change, carrying it into each conversation.",
              tags: ["Define"],
            },
          ],
          outcome: "First-time managers who can lead, not just do.",
        },
        {
          pairs: [
            {
              pain: "New managers often deliver feedback too bluntly or too softly.",
              solution: "Deliver feedback each person can hear and act on. The agent learns each person's preferences, and personalizes the tone without softening the substance.",
              tags: ["Assess"],
            },
            {
              pain: "When a leader struggles in a fast-growing team, waiting for the next review cycle costs momentum.",
              solution: "Resolve performance issues faster, and fairly. Anyone on performance watch can be assessed as often as needed, without the usual overhead. Each round gives them evidence-based feedback, so they either make the needed corrections or move on sooner.",
              tags: ["Assess"],
            },
            {
              pain: "As headcount grows, the review process often lags behind, or is built in a hurry. Since the manager shapes most of a team's engagement, companies want to spot a struggling leader early.",
              solution: "Assess leaders as often as needed, without building an HR team to run it. The agent gathers the evidence and writes it up, so issues surface while they can still be fixed.",
              tags: ["Assess"],
            },
          ],
          outcome: "Leadership quality keeps pace with headcount.",
        },
        {
          pairs: [
            {
              pain: "Early employees want to see where they can go as the company grows.",
              solution: "Give every person their own path to their next role. The agent shapes a route around each person's strengths, agreed with the company, and lets them ask for feedback at any time.",
              tags: ["Assess", "Grow"],
            },
            {
              pain: "Early employees joined for the growth. As the company scales, development often stays informal, and people want it to keep pace with the company.",
              solution: "Make every development opportunity discoverable as the company adds them. An active assistant is always at work for each person, matching their goals to the right mentor, stretch project or training.",
              tags: ["Grow"],
            },
          ],
          outcome: "Your people feel they're growing as fast as the company.",
        },
        {
          pairs: [
            {
              pain: "Every senior role raises the same question: promote someone who grew with the company, or hire experience from outside. Companies want to make that call on evidence.",
              solution: "Know when to grow a leader and when to hire one. The agent shows who is ready to step up, what each person still needs, and how long closing that gap would take, so you hire from outside only where you need to.",
              tags: ["Plan"],
            },
          ],
          outcome: "You know whether to grow leaders or hire them.",
        },
      ],
    },
  ],
};

/** 4. Proof. Sits right after What makes us distinctive, before How it works. The firm is never named. */
export const PROOF = {
  title: "Proof",
  // Dash, 1 Dec 2026: "i want the proof to fit in one screen. Reduce context and what they tried text. don't lose key
  // words and messages." The two bodies below are our shortening of his final copy, at his request, awaiting his
  // approval (tests/approved_copy.txt lists them as "added:" lines, so the writing rules apply in full).
  context: { lead: "Context.", body: "A fast-growing US private equity firm with more than $5 billion in assets under management, at an inflection point. Without a systematic way to grow its next set of leaders, its growth would stall. Partners were stretched thin, feedback was rushed, people lost sight of where they stood, and development got pushed to next week, every week." },
  tried: { lead: "What they tried.", body: "The firm tried to build its own AI assistant, then stopped, for two reasons. Safeguards around AI take years of experience to know and to execute. And agents need training: drafting objectively, understanding development paths, running learning loops and holding a dialogue with leadership each take years to do well." },
  experience: {
    lead: "The CraftArc experience.",
    /** One header per box, in the order of the points. Not from the final copy: we wrote them at Dash's request
     *  (29 Nov 2026, "a header for each box"), from each box's own content, so the writing rules apply to them in
     *  full. tests/approved_copy.txt lists them as "added:" lines. Awaiting Dash's approval. */
    headers: [
      "A stronger competency framework",
      "Less evaluator time",
      "Self-view against colleagues' view",
      "Consistent reviews for the committee",
      "Feedback that supports growth",
      "Evidence for hard calls",
      "First cycle under way",
    ],
    points: [
      "The firm's competency framework evolved through the agent, which deepened its definitions, and identified and fixed gaps.",
      "Launching the agent in assessment dramatically cut the evaluators' time.",
      "A new self-review step was added. Its main purpose is to surface the gap between how each person sees themselves and how colleagues see them, a leading indicator of weak performance.",
      "What reaches the executive committee now comes in a consistent tone, from a consistent set of perspectives. Reviews used to be written ad hoc; a drafting agent now brings consistency.",
      "Giving feedback that is supportive, not discouraging, used to be almost an art. Evaluators now get coaching from the agent and its understanding of each person, so they can personalize feedback, aimed at better development outcomes.",
      "The firm now has a distinct way to manage out poor performers. Previously this relied on the routine review cycle and was weak on evidence.",
      "The firm is in its first cycle of reviews, with development plans in progress.",
    ],
  },
  /** The three figures under the heading, each restating the Proof text: the firm's size, the commitment, and the
   *  senior leaders testing it on themselves first. Dash, 10 Dec 2026 (reader review, point 3), replaced "2027 other
   *  groups planned" and "1st cycle of reviews under way", which read as a roadmap, with "Leaders first". Not from the
   *  final copy: tests/approved_copy.txt lists them as "added:" lines. Never add a figure the Proof text lacks. */
  metrics: [
    { value: "$5B+", label: "in assets under management" },
    { value: "4-year", label: "commitment" },
    { value: "Leaders first", label: "the senior leaders tested it on themselves" },
  ],
  commitment: { lead: "The commitment.", headline: "A four-year commitment.", body: "It starts with the partners, then extends to principals and managing directors, with other groups planned for 2027. The senior leaders chose to test it on themselves first, so they are bought in and can vouch for it, weighing what AI contributes against the risks any new technology carries, before it reaches the wider organization." },
} as const;

/** 5. How it works. Four parts in hero order, each opening with its hero line, then numbered steps.
 *  Every step has its own image slot (src/content/imageSlots.ts, ids how-define-1 to how-grow-4). */
export type Step = { title: string; body: string };
export type HowPart = { name: PartName; line: string; anchor: string; steps: readonly Step[] };

export const HOW: { title: string; parts: readonly HowPart[] } = {
  title: "How it works",
  parts: [
    {
      name: "Define",
      line: "Set one clear standard for what great looks like at every level.",
      anchor: "how-define",
      steps: [
        {
          title: "Start from a proven leadership framework.",
          body: "Its core attributes come from industry leaders and global institutions.",
        },
        {
          title: "Make the framework your own.",
          body: "Every leadership team already carries a picture of what great looks like in their company. If yours isn't written down, the agent turns the team's unstructured discussions on the topic into a coherent framework. If it is, the agent checks it for consistency, so it holds up in every review.",
        },
        {
          title: "Capture the thinking behind the standard, not just the words.",
          body: "The agent takes part in your leadership discussions, takes notes, and can engage the team in dialogue, offering an independent point of view. The leadership framework, the relevant policies, and the certified leadership discussions become a knowledge base, available as context in every self-assessment, every review, and every conversation the agent has across your organization.",
        },
        {
          title: "Give everyone the same message, in their own language.",
          body: "The agent carries the standard, the relevant policies, and the certified leadership discussions into every language, reliably.",
        },
        {
          title: "Close the learning loop.",
          body: "After each review cycle, the agent synthesizes every conversation by theme: points of confusion, suggested new competencies, and how people experienced the process. The leadership framework evolves with every cycle, based on real feedback.",
        },
        {
          title: "Roll out every change with far less effort.",
          body: "As the leadership framework evolves, the agent applies the new standard consistently in every conversation, so there's no retraining and no rewriting of guides.",
        },
      ],
    },
    {
      name: "Assess",
      line: "Know each leader's strengths and gaps, based on evidence, not opinion.",
      anchor: "how-assess",
      steps: [
        {
          title: "Self-assessment.",
          body: "Each person reflects on their year in a conversation with the agent. Drawing on their emails and conversations from across the year, the agent pulls together what they've actually done, so the self-assessment is complete, not limited to what they happen to remember.",
        },
        {
          title: "The evaluator designs the feedback, with the agent.",
          body: "The agent helps shape the questions, suggests who should take part, and checks that those people can give a complete picture.",
        },
        {
          title: "The agent gathers the evidence, on the evaluator's behalf.",
          body: "It holds a conversation with each colleague, weighs every input the same way, and guards against bias. Each fact is tagged as seen first-hand, heard from others, or opinion.",
        },
        {
          title: "The agent does the heavy lifting of synthesis.",
          body: "It reads every conversation, reconciles where colleagues agree and where they differ, and turns dozens of inputs into one coherent draft, in the evaluator's voice.",
        },
        {
          title: "Two versions of the same assessment.",
          body: "The evaluator sharpens the observations, using the agent as a sounding board and drawing on past feedback. The agent then drafts two versions, and the evaluator approves both: a full and frank one for the executive committee, and one for the person, written the way they prefer to receive feedback, without softening the substance.",
        },
        {
          title: "Request your own checkpoint.",
          body: "Anyone can request a checkpoint mid-cycle to gather their own interim feedback.",
        },
        {
          title: "Set checkpoints where performance is in doubt.",
          body: "Evaluators can set checkpoints between reviews, and repeat them until the question is resolved.",
        },
      ],
    },
    {
      name: "Plan",
      line: "Close the gap between the bench you need and the bench you have.",
      anchor: "how-plan",
      steps: [
        {
          title: "Know where your leadership bench stands.",
          body: "The agent reads every assessment and answers the questions your leadership team asks. How many leaders are below target, at each level? Which competencies fall short, and where? Is the gap closing? Each answer opens with the agent's read, shows the evidence, and takes your follow-up questions.",
        },
        {
          title: "Decide where to focus.",
          body: "Once you know your gap, decide what you want to be different, whether that's a competency, an emerging skill, or a group such as first-time managers or local leaders moving into global roles. For each shortfall, the agent sets out your options: accept it, accelerate development, widen the pool of candidates, or rethink the role. It joins the discussion with an independent point of view, so your priorities rest on evidence.",
        },
        {
          title: "See which levers are working.",
          body: "Firms close leadership gaps by developing, promoting, retaining, hiring, borrowing or exiting talent. Some of these levers run in this system, and others run elsewhere, such as hiring in your recruiting system. Whichever you choose, the agent tracks its effect on the gap, so you invest in what's yielding.",
        },
        {
          title: "Track whether the gap is closing.",
          body: "The agent continuously checks progress against the focus areas you agreed on, by level and by competency. It keeps your leadership team and your board updated on where you stand.",
        },
      ],
    },
    {
      name: "Grow",
      line: "Prepare leaders for their next role, and spot who's off track.",
      anchor: "how-grow",
      steps: [
        {
          title: "Give every person their own path to their next role.",
          body: "The agent spells out what the next role requires, in observable behaviors, not vague phrases like \"ready for the next step.\" It shapes a route around each person's strengths, agreed with the firm, including moves across the firm, not just up. It then helps them build a development plan with milestones along the way, and they can request a checkpoint anytime, so they always know if they're on track.",
        },
        {
          title: "Give every person a development assistant.",
          body: "It's trained in supporting development activities, and it does the legwork that time pressure usually crowds out: researching options, booking the time and following up. It matches each person's goals and gaps to the right mix of training, mentors and experiences at the right moment. So development actually happens, even in the busiest weeks, and more of what your firm offers gets used.",
        },
        {
          title: "Spot who's drifting off track, early.",
          body: "Warning signs often show up first in how colleagues experience a leader, before they show in results. In every cycle and every checkpoint, the agent compares each person's self-assessment with how their colleagues see them. Where the gap is widening, it escalates to the evaluator, so they can recognize it early and address it, setting checkpoints while course correction is still easy.",
        },
        {
          title: "Ground development paths in evidence.",
          body: "When your firm chooses to speed up a group, such as first-time managers or local leaders moving into global roles, the agent researches which development activities help that group grow. With every cycle, it sees which activities are working in your firm and weaves them into specialized paths. Each path is then personalized around where the person is and where they want to go.",
        },
      ],
    },
  ],
};

/** 6. Trust. The headline, then question-led answers. The first five are the final copy. Dash, 10 Dec 2026 (reader
 *  review, points 4 to 6), added three we wrote: email and calendar, the EU AI Act and HR systems
 *  (tests/approved_copy.txt lists them as "added:" lines). Each carries `confirm`, a review-mode badge on a
 *  data-placeholder, until its facts are confirmed: the launch check lists them. */
export type TrustQA = { q: string; a: string; confirm?: string };

export const TRUST: { title: string; headline: string; qa: readonly TrustQA[] } = {
  title: "Trust",
  headline: "Built for trust, not automation.",
  qa: [
    {
      q: "Who makes the call?",
      a: "People do, always. The agent drafts, gathers evidence and offers its point of view, but it has no ability to approve anything. Every assessment and decision becomes final only when a person approves it in the system. On top of that, the agent works within guardrails built into its core principles, and making a decision is one it cannot cross.",
    },
    {
      q: "Is it fair?",
      a: "Fairness is built into how the agent works and how it learns. It weighs every input the same way, and tags each fact as seen first-hand, heard from others, or opinion. In every learning cycle, it runs counterfactual tests, checking that its read doesn't change when only a name or a pronoun does. It also compares outcomes across groups, both in how people meet competencies and in the development opportunities they receive, and reports back on both. And because a person approves every assessment, anyone can ask for a human review.",
    },
    {
      q: "Where does our data go?",
      a: "Nowhere you don't control. Your data is never used to train AI models, and that's written into our contract. Each client's data is isolated, so no one else can ever query it. Everything is encrypted, and access is limited by role, with single sign-on and multi-factor login. You choose where it's hosted, in your region or in your own cloud. And our controls are independently audited to SOC 2 Type 2.",
    },
    {
      q: "What does the agent read in my email and calendar?",
      a: "Only what each person connects. Connecting Outlook or Teams is a choice, and anyone can disconnect at any time. The agent uses the review period only, shows the source of every fact it drafts, and lets you correct it.",
      confirm: "Confirm: disconnecting, the review period limit, what is stored and for how long, and how privileged threads stay out",
    },
    {
      q: "What happens to what I say?",
      a: "It stays where it belongs. Your conversations with the agent are private, whether you're an employee or an evaluator. Feedback you give about a colleague is seen only by their evaluator and HR. It's always masked for the person receiving it, and never attributed in reports to the executive committee. And wherever the agent shows what it recorded from your conversation, you can correct it.",
    },
    {
      q: "Will people know AI is involved?",
      a: "Always, and not just as a label. Every communication makes clear that an AI agent is part of the process, from the invitation to give feedback to the start of a self-assessment. It explains what the agent does, what information it draws on, and which decisions stay with people. So no one ever wonders whether they're talking to a person or an agent, or how their information is used.",
    },
    {
      q: "How does it handle the EU AI Act?",
      a: "The EU AI Act treats AI used in performance reviews, promotions and terminations as high-risk. CraftArc keeps people in charge and the record open. A person makes every call, every view traces back to its evidence, and every exchange is logged. The agent always says it is an agent.",
      confirm: "Confirm: a lawyer's read before launch",
    },
    {
      q: "Does it replace our HR system?",
      a: "No. CraftArc works beside the HR system you already run, such as Workday, and feeds it.",
      confirm: "Confirm: which HR systems connect today",
    },
  ],
};

/** The discovery call form (Dash, 29 Nov 2026). It opens from "Request Discovery Call" and from the footer's
 *  "Book a demo" link (book-a-demo.html sends visitors to /?briefing=open). The questions and their options are
 *  Dash's own words, kept as he wrote them (with the en dash in the ranges): tests/approved_copy.txt lists them as
 *  "dash:" lines. Dash, 10 Dec 2026 (reader review, point 8): "One thing this call must cover?" replaces "One thing
 *  this demo must show you?", to match the discovery call buttons, and an optional Firm field follows Email. Both
 *  are our wording, now "added:" lines. Everything else here is our text, outside the page body, so the copy lint
 *  applies the writing rules to it in full. It also reads the result screens from this file, because they are not in the built page.
 *  "{email}" is replaced with the lead email from public/config.js. */
export const MODAL = {
  title: "Glad you're here.",
  intro: "Tell us a little about what you need, and we'll set up the right next step.",
  fields: {
    name: "Name",
    email: "Email",
    timeline: "Need a solution by?",
    role: "Your role:",
    mustShow: "One thing this call must cover?",
    firm: "Firm",
    optional: "(optional)",
  },
  timelines: ["1–3 months", "3–6 months", "6 months +", "No date"],
  roles: ["Research", "Recommend", "Decide"],
  errors: {
    name: "Please enter your name.",
    email: "Please enter a valid email address.",
    timeline: "Please choose when you need a solution.",
    role: "Please choose your role.",
    summary: "Please check the highlighted fields.",
  },
  sending: "Sending...",
  privacy: "We use these details only to reply and to arrange your call.",
  /** After a sent request on the follow-up route, and on the calendar route while no calendar link is set. */
  followUp: { title: "Thank you.", body: "Our team will get back to you within 24 hours." },
  /** After a sent request on the calendar route (a timeline of 1–3 months, or the role Decide). */
  calendar: {
    title: "Thank you. Let's find a time.",
    body: "Choose a time for your discovery call in our calendar. It opens in a new tab.",
    button: "Choose a time",
  },
  /** When there is no lead endpoint, the visitor's email app sends the request to the lead email. */
  email: {
    title: "One more step: press send in your email app.",
    followUp: "Your email app should open with your request filled in. Once you send it, our team will get back to you within 24 hours.",
    calendar: "Your email app should open with your request filled in. Send it, then choose a time for your discovery call.",
    missing: "If it did not open, email {email}.",
  },
  notConnected: "Sorry, the form is not connected yet. Please email us instead.",
  failed: "Sorry, something went wrong and your request was not sent. Please try again.",
  failedEmail: "You can also email us at {email}.",
} as const;

export type Timeline = (typeof MODAL.timelines)[number];
export type DecisionRole = (typeof MODAL.roles)[number];

/** The browser tab title and search description, built only from the hero's own lines: the version shown first. */
const [FIRST_HERO] = HERO.variants;
export const META = {
  title: `CraftArc | ${FIRST_HERO.headline}`,
  description: `${FIRST_HERO.headline}. ${FIRST_HERO.bridge}.`,
} as const;
