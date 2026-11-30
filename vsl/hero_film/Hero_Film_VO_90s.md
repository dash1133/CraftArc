# CraftArc hero film: 90-second voiceover and storyboard

Draft 4, 30 Nov 2026, for Dash's review. Three rounds of a fresh-eyes persona test (Dash's review lens and the CraftArc buyer persona) took it from 7 and 6 out of 10 to 9 and 9, with all seven Leader test checks passing. The film plays in the hero's 16:9 video slot (`hero-video`).

**Story.** The website's own arc, in the website's order: the hero's question, the cost behind it, CraftArc's answer, How it works (most of the film), Proof, Trust and the call to action. The last line closes the loop on the first.

**Pictures.** Each How it works beat plays over that step's animation from the site, the way the step images tell their story: the tool on screen, the CraftArc Agent doing the work, a person making the call. The screens show sample data. The text on screen (supers) is Dash's final copy, word for word.

**Runtime.** 277 spoken words: about 98 seconds at 170 words a minute (the pace of the earlier film). How it works is 58% of the film. **The 90-second cut** drops three lines (22 words) and lands at 255 words, about 90 seconds: Proof's "It stopped, because the safeguards and the agent's training take years.", the close's "Your data never trains AI models.", and Assess's ", because people make every call". The cut loses the answer to the buyer's main objection (why not build it ourselves) and the data promise, so the full version is recommended if the button can say more than 60s.

| Time | Beat | Voiceover | On screen | Super (final copy, verbatim) |
|---|---|---|---|---|
| 0:00 | Hook | Can you show your board today how deep your bench really is? | White title card in the site's serif. | Can you show your board today how deep your bench really is? |
| 0:04 | Stakes | If you can't, it's costing you real money in your P&L, just not on a line of its own. | The three Why now columns, the third one lit. | It's real money in your P&L, just not on a line of its own. |
| 0:09 | Turn | CraftArc shows you how deep your bench is, without drowning your leaders in process. | The Craft ARC lockup, then the four part chips. | CraftArc can, without drowning your leaders in process. |
| 0:14 | Define | Define. Bring your own leadership framework, or start from a proven one. The CraftArc Agent applies it in every conversation, in every language. | `how-define-1`: the framework grid opens into its skills. Then `how-define-4`: the same question in English, Japanese and German. | Set one clear standard for what great looks like at every level. |
| 0:22 | Assess | Assess. Each leader reflects on the year with the agent, which pulls their work from email. Then it interviews their colleagues, and tags each fact as seen first-hand, heard from others, or opinion. It drafts a frank version for your executive committee, and one for the leader in the tone they prefer, with the same substance. The evaluator approves both, because people make every call. | `how-assess-1`: the year told from email, with sources. `how-assess-3`, scene 1: "Board updates are often late" moves from Opinion to Heard from others. `how-assess-5`: the two versions side by side, the same points lit in yellow, then both approved. | Know each leader's strengths and gaps, based on evidence, not opinion. |
| 0:44 | Plan | Plan. Ask how many leaders are below target at each level, and the agent answers with the evidence. Your leadership team chooses the focus, and the agent keeps your board updated. | `how-plan-1`, scene 1: the question, then the card with the agent's view and the bars by level. `how-plan-4`: the agreed focus areas, then the board update approved. | Close the gap between the bench you need and the bench you have. |
| 0:55 | Grow | Grow. Each leader gets a path to the next role, and an assistant that finds the right mentor, books the time and follows up. If someone starts to drift, the agent alerts their evaluator early, while it's easy to correct. | `how-grow-1`, scene 3: the plan with milestones. `how-grow-2`, scene 2: the voice orb, "Book it", the calendar card. `how-grow-3`: the widening gap, then the evaluator sets a checkpoint. | Prepare leaders for their next role, and spot who's off track. |
| 1:09 | Proof | A private equity firm with more than $5 billion in assets under management tried to build its own AI assistant. It stopped, because the safeguards and the agent's training take years. Now it has a four-year commitment to CraftArc, and its evaluators spend dramatically less time on assessment. | The dark Proof band. | A fast-growing US private equity firm with more than $5 billion in assets under management. Then: A four-year commitment. |
| 1:26 | Close | Your data never trains AI models. Request a discovery call, and get ready to show your board how deep your bench really is. | The Trust answer on data, then the end card: the headline and the Request Discovery Call button. | Your data is never used to train AI models, and that's written into our contract. Then: Request Discovery Call |

End card fine print: "Product screens show sample data." If the voice is AI generated, add "Voiceover generated with AI." (Trust: "Will people know AI is involved? Always.")

## Sources for every claim

| Line | Source |
|---|---|
| The board question | Hero headline (final copy). |
| Real money, just not on a line of its own | Why now, "The hidden cost of inaction" (final copy). |
| Without drowning your leaders in process | Hero bridge line (final copy). |
| Bring your own framework or start from a proven one, applied in every conversation and every language | How it works, Define steps 1, 2 and 4 (final copy and Dash's wording of 30 Nov). |
| Reflects on the year, work pulled together from email | Assess step 1. |
| Interviews colleagues, tags each fact three ways | Assess step 3. |
| A frank version for the executive committee, one for the leader in the tone they prefer, the evaluator approves both, people make every call | Assess step 5; Trust, "Who makes the call?" |
| How many leaders are below target at each level, answered with the evidence, the team chooses the focus, the board kept updated | Plan steps 1, 2 and 4. |
| A path to the next role, an assistant that finds the right mentor, books the time and follows up, drift flagged to the evaluator early | Grow steps 1, 2 and 3. |
| A firm with more than $5 billion in assets under management tried to build its own AI assistant and stopped (safeguards and training take years), a four-year commitment, dramatically less evaluator time on assessment | Proof: Context, What they tried, The CraftArc experience, and "A four-year commitment." |
| Your data never trains AI models | Trust, "Where does our data go?" |
| Request a discovery call | Dash's call to action (29 Nov 2026). |

## Making the film

The step animations are live components (`website/src/components/kit/steps`). Each can be recorded straight from the gallery page at 1920 x 1200 with the pre-installed Playwright, cut to the scene windows above, and set in the 16:9 frame. The voice can be recorded by Dash or generated, then captions (`.vtt`) go with the film for `HeroDemoVideo`.
