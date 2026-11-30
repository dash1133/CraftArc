# CraftArc hero film: 90-second voiceover and storyboard

Draft 1, 30 Nov 2026, for Dash's review. The film plays in the hero's 16:9 video slot (`hero-video`).

**Story.** The website's own arc, in the website's order: the hero's question, the cost behind it, CraftArc's answer, How it works (most of the film), Proof, Trust and the call to action. The last line closes the loop on the first.

**Pictures.** Each How it works beat plays over that step's animation from the site, the way the step images tell their story: the tool on screen, the CraftArc Agent doing the work, a person making the call. The screens show sample data. The text on screen (supers) is Dash's final copy, word for word.

**Runtime.** 261 spoken words: about 92 seconds at 170 words a minute (the pace of the earlier film), about 101 seconds at 155. To land under 90 seconds, cut the stakes' second sentence ("It hides in ...", 15 words): about 87 seconds.

| Time | Beat | Voiceover | On screen | Super (final copy, verbatim) |
|---|---|---|---|---|
| 0:00 | Hook | Can you show your board today how deep your bench really is? | White title card in the site's serif. | Can you show your board today how deep your bench really is? |
| 0:04 | Stakes | A thin bench costs real money in your P&L, just not on a line of its own. It hides in off-track leaders moved too late, and strong ones lost to blind spots. | The three Why now columns, the third one lit. | It's real money in your P&L, just not on a line of its own. |
| 0:16 | Turn | CraftArc gives you that answer, without drowning your leaders in process. Here is how it works. | The Craft ARC lockup, then the four part chips. | Define · Assess · Plan · Grow |
| 0:21 | Define | Define. Start from a proven leadership framework and make it your own. The CraftArc Agent then carries that one standard into every conversation, in every language. | `how-define-1`: the framework grid opens into its skills. Then `how-define-4`: the same question in English, Japanese and German. | Set one clear standard for what great looks like at every level. |
| 0:31 | Assess | Assess. Each leader reflects on the year with the agent, which pulls their work together from email. Then it interviews the colleagues who saw that work, and tags each fact as seen first-hand, heard from others, or opinion. It drafts two versions: a frank one for your executive committee, and one for the leader. The evaluator approves both. | `how-assess-1`: the year told from email, with sources. `how-assess-3`, scene 1: "Board updates are often late" moves from Opinion to Heard from others. `how-assess-5`: the two versions side by side, the same points lit in yellow, then both approved. | Know each leader's strengths and gaps, based on evidence, not opinion. |
| 0:51 | Plan | Plan. Ask where your bench stands, and every answer opens with the agent's read and the evidence. Your leadership team picks the focus, and the agent tracks whether the gap is closing. | `how-plan-1`, scene 1: the question, then the card with the read and the bars by level. `how-plan-4`, scene 1: the agreed focus areas, two Closing and one Flat. | Close the gap between the bench you need and the bench you have. |
| 1:03 | Grow | Grow. Each leader gets a path to the next role, and an assistant that books the time and follows up. When someone starts to drift, the agent tells their evaluator early, while it's easy to correct. | `how-grow-1`, scene 3: the plan with milestones. `how-grow-2`, scene 2: the voice orb, "Book it", the calendar card. `how-grow-3`: the widening gap, then the evaluator sets a checkpoint. | Prepare leaders for their next role, and spot who's off track. |
| 1:15 | Proof | A private equity firm with more than $5 billion under management tried to build this itself, and stopped. Then it committed to CraftArc for four years. | The dark Proof band. | A fast-growing US private equity firm with more than $5 billion in assets under management. Then: A four-year commitment. |
| 1:25 | Close | People make every call. Request a discovery call, and get ready to show your board how deep your bench really is. | The Trust answer, then the end card: the headline and the Request Discovery Call button. | People do, always. Then: Request Discovery Call |

End card fine print: "Product screens show sample data." If the voice is AI generated, add "Voiceover generated with AI." (Trust: "Will people know AI is involved? Always.")

## Sources for every claim

| Line | Source |
|---|---|
| The board question | Hero headline (final copy). |
| Real money in your P&L, off-track leaders moved too late, strong ones lost to blind spots | Why now, "The hidden cost of inaction" (final copy). |
| Without drowning your leaders in process | Hero bridge line (final copy). |
| A proven framework, made your own, carried into every conversation and every language | How it works, Define steps 1, 2 and 4 (final copy and Dash's wording of 30 Nov). |
| Reflects on the year, work pulled together from email | Assess step 1. |
| Interviews colleagues, tags each fact three ways | Assess step 3. |
| Two versions, frank for the executive committee, one for the leader, evaluator approves both | Assess step 5. |
| Every answer opens with the agent's read and the evidence, the team picks the focus, the agent tracks the gap | Plan steps 1, 2 and 4. |
| A path to the next role, an assistant that books the time and follows up, drift flagged to the evaluator early | Grow steps 1, 2 and 3. |
| A firm with more than $5 billion under management tried to build it, stopped, four-year commitment | Proof: Context, What they tried, and "A four-year commitment." |
| People make every call | Trust, "Who makes the call? People do, always." |
| Request a discovery call | Dash's call to action (29 Nov 2026). |

## Making the film

The step animations are live components (`website/src/components/kit/steps`). Each can be recorded straight from the gallery page at 1920 x 1200 with the pre-installed Playwright, cut to the scene windows above, and set in the 16:9 frame. The voice can be recorded by Dash or generated, then captions (`.vtt`) go with the film for `HeroDemoVideo`.
