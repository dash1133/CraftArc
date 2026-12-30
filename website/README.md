# CraftArc website

A single-page executive site built with Next.js 15 (App Router, TypeScript strict), Tailwind CSS v4 and lucide-react. Every visible line in the page body is Dash's final website copy (`docs/source/CraftArc_Website_Copy_Final.pdf`, 28 Nov 2026), verbatim: "final wording. do not change." Where a section is long, the type is smaller. Three additions from Dash's instructions of 29 Nov 2026 sit beside it: the call to action "Request Discovery Call", the discovery call form's questions (Dash's words), and the seven Proof box headers (written by us at his request). The footer keeps the site's original markup, words, links and anchors. Since issue 025 it has a navy look, which Dash chose on 5 Dec 2026 (`CLAUDE.md`, item 7).

```
website/
├── src/
│   ├── app/                 layout (fonts, metadata, review mode), page, globals.css
│   ├── content/
│   │   ├── copy.ts          the final copy, verbatim, by section, plus the call to action, the form and the Proof headers
│   │   ├── imageSlots.ts    the image-slot registry: id, section, aspect ratio, brief, src and alt
│   │   └── footer.ts        the footer markup
│   ├── components/          Navbar, BriefingModal (the discovery call form), HomeMain (the six sections), Footer, sections/ (six), visuals/
│   └── lib/leads.ts         attribution, routing, lead scoring, delivery
├── public/
│   ├── config.js            where leads go and the calendar link (edit before launch, then rebuild and commit out/)
│   ├── assets/img/          logo and favicon
│   ├── images/slots/        images for the slots (add them here)
│   └── about.html, book-a-demo.html, private-equity.html   redirects for the footer's links
├── tests/                   browser tests, copy lint and the approved copy, launch check, footer snapshot
└── out/                     the built site: committed, and exactly what Vercel serves
```

## The page

**Look (issue 023, from Jason's redesign of 2 Dec 2026).** A light theme: navy `#182A4F` (`--color-ink`), brand blue `#245DE5` (`--color-brand`, for the primary button, highlights and active states) and orange `#F58220` (`--color-accent`, for numbers and the Pain label) on a faint dot grid. Headings in Space Grotesk, text in Inter (`next/font`, `app/layout.tsx`). Corners are 8px, with no pill shapes; circles stay for numbers. Status colors stay reserved for leadership data, and the four parts stay neutral (name and icon, never hue). Declined from the redesign, because they conflict with Dash's earlier decisions: the new footer, the inline contact section, the two-column hero and blue part tags.

**Light agentic theme (issue 025, 5 Dec 2026).** The same colors and fonts, with section headings in bold (700), 104px section spacing on desktop, softer borders (`#E4E9F2`), 14 to 24px corners on cards and panels, and cards that lift a little on hover (`.lift`). The footer takes the design's navy look (Dash's choice), with its markup unchanged. Declined from this design: blue pill part chips, the inline contact form, the two-line headline and 3-second slides.

**Jason's review (issue 033, 10 Dec 2026).** Jason left 27 comments on screenshots of the live site of 8 Dec 2026. We applied the design fixes that fit Dash's decisions. The header and the footer show the CraftArc logo Dash sent, the one on every app screen (`public/brand/craftarc-logo.webp`, and in the footer a light version for the navy, `craftarc-logo-light.webp`, with CRAFT in white and the line under it in light slate). On a phone the header shows only the logo's blue square, so the button keeps its room. Both Request Discovery Call buttons are blue. The footer has the AgenticPM mark beside the family line and plain one-color social icons. Still open for Dash: the blue pill part tags Jason asked for again (Dash declined them on 5 Dec 2026), and the five film comments Jason marked for Dash.

Six sections, in the final copy's order. The navbar links to each by its section name, and its "Request Discovery Call" button opens the discovery call form (Dash, 29 Nov 2026, replacing "Book a Briefing").

| Section | id | What it shows | Image |
|---|---|---|---|
| 1. Hero | `top` | Top to bottom: the security label (SOC 2 Type 2, since issue 032), the headline, the bridge line (since issue 031 an A/B test, of three versions since issue 036, see "Hero headline test" below), the video, then the four parts (Define, Assess, Plan, Grow with their lines). Since issue 034 (Dash, 10 Dec 2026) the hero has no buttons: Request Discovery Call is in the header, and the film's own "Play with sound" opens the story with sound. The short version's line is larger and in the ink color, with "leaders you have" and "leaders you want" in bold (Dash: "Develop leaders you HAVE into the leaders you WANT - make it more prominent - still a subtitle", then in issue 035 "wanted emphasis and not capitals, switch to bold"), and the four parts are white cards with a 36px number, the name, its icon and its line (Dash: "Increase the size of the boxes and its prominence - feel lost near the video"). Since issue 033 the security label is a blue chip, the film plays by itself in the video slot (muted, on a loop, with captions and the sample badge, and "Play with sound" opens the lightbox with sound, while reduced motion keeps the still poster), and the four parts' names have no background box, with the line drawn between the parts. Phones keep the same order. On desktop the whole hero fits the first screen (Dash, 1 Dec 2026): the headline on one line ("how deep your bench" in blue), and the video sized to the height left over (`.hero-video` in `globals.css`), so the four parts show at 1440 x 900 and at 1512 x 845. The four parts are a numbered cycle (1 to 4): one card at a time takes a brand-blue edge, in turn (step 1 stays lit with reduced motion). | The 16:9 video slot (`#video`), the centerpiece. Since issue 023 its poster is the Self-assessment screen (Assess step 1, held still, "Illustrative Sample Data") under a navy gradient with a square play button. The film and its play button open a lightbox, which since issue 031 plays the Assess step 1 film (60 seconds, with captions) until the 60-second film is ready. |
| 2. Why now | `why-now` | Three equal cards on desktop, stacked on phones: a number (01 to 03, from CSS), the lead-in, a small picture, then the paragraph. Each picture uses only words from its own paragraph (`data-picture`, which the copy lint holds to the approved copy) and is hidden from screen readers. The 94% picture is marked like the figure it restates. Since issue 025 the cards are taller, with a larger picture panel on a light dot grid (Dash, 5 Dec 2026, let Why now grow). Since issue 033 the lead-ins are larger, and on desktop the three cards share one row grid (CSS subgrid), so the pictures have one height and the paragraphs line up | No image slot (Dash, 29 Nov 2026) |
| 3. What makes us distinctive | `distinctive` | The heading sits above the tabs (issue 025, Dash, 5 Dec 2026), and the tabs sit in one bar. Four use-case tabs (Professional Services, Global Teams, Mergers & Acquisitions, Fast Growth). In each tab every slide is one pain and its one solution (Dash: "always one pain, one solution and one outcome"), so a box with three pairs is three slides in a row (33 slides in all). The box's outcome sits fixed above the slides, with its number (1 to 4 in the tab) and a pair count (1/3, 2/3, 3/3) when the box has more than one pair, and it changes when the reader reaches the next box. The outcome shows without its final period (Dash). Every card has one constant size in every tab at a given screen width (`--pair-h` in `globals.css`, chosen so the longest pair fits, and nothing scrolls inside a card), while the pain and the solution inside it take only the height of their text. The solution's bold first sentence sits on its own line, with a little space under it. The slider scrolls natively with snap points (touch swipe works), has Previous and Next buttons, a position count with dots grouped by outcome, and answers Left, Right, Home and End while the track has focus. One card is in view at every width (Dash, 1 Dec 2026), with "Outcome" above, the outcome's number beside its title, and Previous, the dots, the count and Next under the card. Opening a tab starts it at slide 1. Since issue 023 it is one card (outcome on top, the pain and the solution side by side from 768px), and the slides play themselves every 6 seconds (`AUTOPLAY_MS`) while the card is at least 60% in view, moving to the next tab after the last slide. An orange line along the top of the card fills over the 6 seconds. The pain sits on the left and the solution on a lighter column on the right, painted on the card so both keep the height of their text. On phones the dots sit on their own row above the count and the buttons. Pause stops it, and hovering or focusing the card holds it. With reduced motion it does not play. | None, by design |
| 4. Proof | `proof` (and `#setup`) | On a navy band: the heading, then three figures in a row ($5B+ in assets under management, 4-year commitment, and Leaders first: the senior leaders tested it on themselves, each restating the Proof text. Dash approved them on 10 Dec 2026, issue 032, in place of "2027" and "1st"), then context, what they tried (shortened at Dash's request, 1 Dec 2026) and the commitment as a numbered 1-2-3 story (white squares joined by lines, the commitment's in orange). Then the CraftArc experience (`ExperienceCycle.tsx`, issue 025, Dash: "Use the circle"): on desktop the first six results sit on a ring, numbered 01 to 06, and the one in focus shows in a white center with "Step 2 of 6" (from CSS), its header and its text, while an orange arc grows each step. It moves on every 5 seconds while in view. A click or the arrow keys pick a result, hover and focus hold it, Pause stops it, and reduced motion turns it off. Below 1024px the results are a list beside a detail card. The seventh, "First cycle under way", is a status note with a live dot beside the title. Proof no longer fits one screen (Dash, 5 Dec 2026). The firm is never named. The headers are ours, written from each box's content, and await Dash's approval (`PROOF.experience.headers` in `copy.ts`). | None, by design |
| 5. How it works | `how` | Define, Assess, Plan and Grow as four part cards under the heading (issue 025): each card is a tab with its number (01 to 04, from CSS), name, icon and hero line, and the selected one is navy with an orange edge. Left, Right, Home and End move between them. One part shows at a time, and the others stay in the HTML. A link to a part (`#how-define` and so on) or to the footer's `#review-cycle`, `#cockpit` and `#development-arc` opens that part's tab. Each part's hero line sits under its name on its card, in a smaller font (Dash, 1 Dec 2026), and the part keeps a heading for screen readers. Above the step titles, "Define · Step 1 of 6" (from CSS) and a segmented bar show where the active step sits in its part. The step titles are boxed buttons. On desktop the part's numbered step titles (6, 7, 4 and 4) are on the left, one of them active, and the active step's image is on the right with the step's text under it as its caption. Since issue 037 (Option C, Dash, 11 Dec 2026) the step's title and text sit in a navy band joined to the top of its film, one card (`.how-card` and `.how-band` in `globals.css`). On a phone the band shows the text alone, because the title button sits right above it. Step 1 is active first. A click, Enter, the Up and Down keys (and Home and End) change the step, and each part keeps its own. On phones the steps are one column and the active step's image and text open under its title. A step film fits the screen width (issue 031), and its title has its own line above the sound button. A still step image would keep a readable 520px width and scroll sideways inside its own frame. The panel keeps its height when the step changes. | One step image per step (21): an animated product view with sample data, shown for the active step. Since issue 029 every step is a product film (16:9, a silent loop with a sound button for the voices, with Assess step 1 as the pilot of issue 026) |
| 6. Trust | `trust` (and `#faq`) | "Built for trust, not automation." beside eight questions as an accordion (the final copy's five, and since issue 032 three Dash approved: what the agent reads in email and calendar, the EU AI Act, and HR systems, each with a Confirm badge in review mode until its facts are confirmed): each question is a white card with a button and a round blue plus that opens its answer (the plus turns into a minus). Each answer's first sentence is in bold. The first is open on arrival, and more than one can be open. The headline stacks above the accordion on phones. | None (Dash, 29 Nov 2026: "The accordion alone is good enough") |

The four parts share one neutral chip style and are told apart by name and a small icon (`PART_CHIP` and `PART_ICON` in `src/components/visuals/ui.tsx`). Status colors stay reserved for leadership data.

## The discovery call form

"Request Discovery Call" in the navbar opens it (the hero's button went in issue 034), and so does the footer's "Book a demo" link (`book-a-demo.html` redirects to `/?briefing=open`). It is a native `<dialog>` (`src/components/BriefingModal.tsx`), with its text in `MODAL` in `src/content/copy.ts`.

- **Welcome:** "Glad you're here." and "Tell us a little about what you need, and we'll set up the right next step."
- **Fields:** Name and Email (required, the email checked), Firm (optional, since issue 032), "Need a solution by?" (1–3 months, 3–6 months, 6 months +, No date) and "Your role:" (Research, Recommend, Decide), both required, and "One thing this call must cover?" (optional). The two questions are native radio groups in fieldsets with legends, drawn as segmented buttons, so the arrow keys move between options. The two questions and their options are Dash's words, kept as he wrote them. On 10 Dec 2026 he approved "One thing this call must cover?" in place of his "One thing this demo must show you?", to match the discovery call buttons. The firm goes into the lead (`firm`) and the email.
- **Checks:** every missing answer is named and the focus moves to the first one. A hidden honeypot field drops bots while looking successful, and a double click sends one request.
- **Routing (Dash, 29 Nov 2026):** a timeline of 1–3 months, or the role Decide, goes to the calendar step: "Thank you. Let's find a time." with a "Choose a time" button that opens `calendarUrl` in a new tab. Every other answer gets "Thank you." and "Our team will get back to you within 24 hours." **The calendar link is not set yet** (Dash will send it): while `calendarUrl` is empty, or is not an `https://` link, the calendar route shows the 24-hour reply too. To switch it on, put the booking link in `calendarUrl` in `public/config.js`, rebuild and commit `out/`.
- **Delivery:** every request is for dash@craftarc.ai. With `leadEndpoint` set, the form posts the lead as JSON there. With only `leadEmail` set (today), it opens the visitor's email app with the request filled in and addressed to dash@craftarc.ai, and asks them to press send (with the calendar button too on the calendar route). With neither, it says it is not connected and logs an error. A server error or a network failure keeps the answers and offers the email address.

### Real delivery to dash@craftarc.ai: the options

A static site cannot send email by itself, and today each request depends on the visitor pressing send. Pick one service, then put its URL in `leadEndpoint` (`public/config.js`), rebuild and commit `out/`. Nothing has been signed up for or connected.

| Option | What Dash needs to do | Notes |
|---|---|---|
| Formspree | Create a free account with dash@craftarc.ai, add a form, confirm the address, and send us the form URL (`https://formspree.io/f/<id>`). | Accepts the JSON post as is. Free tier has a monthly cap (about 50), with spam filtering. |
| Web3Forms | Create an access key for dash@craftarc.ai on web3forms.com and send it to us. | Needs the access key added to each post (a small change to `leads.ts`). Free tier is generous. |
| FormSubmit | Nothing up front: the first request to `https://formsubmit.co/ajax/dash@craftarc.ai` sends a confirmation email that Dash clicks once. | Simplest, no account. The address appears in the page's config (it is already public in the footer). |
| Zapier or Make webhook | Make a "catch hook" that emails dash@craftarc.ai (and, if wanted, adds a row to a sheet or a CRM), and send us the hook URL. | Most flexible (CRM, Slack, scoring), needs a Zapier or Make plan. |
| HubSpot or your own API | Send us the endpoint that accepts a JSON POST. | Best when a CRM is chosen. |

The launch check keeps "Leads arrive without the visitor's email app" open until `leadEndpoint` is set.

### What a lead looks like

```json
{
  "name": "Alex Morgan", "email": "alex.morgan@exampleindustrial.com",
  "timeline": "1–3 months", "decision_role": "Recommend", "must_show": "How the evaluator gets two versions of one assessment.",
  "email_type": "work", "fit_score": 85, "priority": "hot", "route": "calendar",
  "source": "craftarc-website", "page": "https://.../", "submitted_at": "2026-11-29T07:00:00.000Z",
  "utm_source": "linkedin", "utm_medium": "paid", "utm_campaign": "ceo-q1", "li_fat_id": "...",
  "referrer": "...", "landing_page": "/?utm_source=linkedin..."
}
```

`route` is `calendar` for a timeline of 1–3 months or the role Decide, otherwise `follow_up` (it says what the lead asked for, even while the calendar link is not set). `priority` follows the same answers: `hot` for 1–3 months or Decide, `warm` for 3–6 months or Recommend, otherwise `nurture`. `fit_score` (0 to 100) orders leads within a priority: the timeline gives 50 (1–3 months), 30 (3–6 months), 10 (6 months +) or 0 (No date), the role gives 40 (Decide), 25 (Recommend) or 10 (Research), and a work email adds 10. The page pushes `cta_click`, `lead_submitted` (with the route) and `calendar_click` events to `window.dataLayer` for analytics.

## Image slots

`src/content/imageSlots.ts` lists all 22 slots: `hero-video`, and `how-define-1` to `how-define-6`, `how-assess-1` to `how-assess-7`, `how-plan-1` to `how-plan-4`, `how-grow-1` to `how-grow-4`. Each entry has a stable id, its section, its aspect ratio (16:9 for the video and the films, 16:10 for the other steps) and a one-line brief of what the image should show, taken from the copy beside it. The file's header lists the rules every image follows (the agent is "CraftArc Agent", three rating levels, the masked sample competencies, never the client). Why now (issue 018) and Trust (issue 019) have no image.

Since issue 021 the 21 How it works slots show the step images: animated product views from the visual kit (`src/components/kit/steps`, one component per step), rendered by `src/components/visuals/StepVisual.tsx` and scaled from their 600 x 375 design to the slot. The registry marks them `visual: "kit"` with a one-sentence `alt`, which screen readers hear. Each view holds sample data, so its slot is marked `data-sample` and its title bar shows "Illustrative Sample Data". The views play only while on screen, and hold one complete frame for visitors who prefer reduced motion. To change one, edit its component, check it in the gallery (`node scripts/build_kit_gallery.mjs`, then open `kit-gallery/dist/CraftArc_Step_Images.html`), and rebuild the site. Since issue 023 the `hero-video` poster is a still of Assess step 1 too, so no slot is empty. Since issue 024 the views follow the master visual system, the ARC Visual System, Draft 4 (`docs/visual_blend/ARC_Visual_System.html`). Its section 9 sets the website frame: the app's top bar is dropped, and the task header shows the title, the agent's name and the person. Set `SITE_FRAME` to `"app"` in `src/components/kit/steps/AppShell.tsx` to bring back the full app frame with the ARC wordmark.

### Product films (issue 026 pilot, all 21 steps since issue 029)

Dash asked on 6 Dec 2026 for the step images to look like the app, with the right frame and zoom, and to become videos so the CraftArc Agent can speak. Assess step 1 was the pilot (issues 026 to 028). On 7 Dec 2026 Dash approved it ("yes - please proceed"), and since issue 029 all 21 How it works steps are films. The rules are section 10 of the ARC Visual System (`docs/visual_blend/ARC_Visual_System.html`).

- **Frame:** 1920 x 1080 (16:9). The app is drawn at its real size, 1536 x 864 CSS pixels at 125%, with the full Draft 4 top bar (the CraftArc logo top left) and task header (`FilmFrame` in `src/components/kit/film/FilmApp.tsx`, styles in `film.css`). A film with a work panel puts the agent's column on the left (`AgentColumn` with `side`, about 400 kit pixels wide) and the panel on the right (`WorkPanel`).
- **Concept frame (issue 030):** a film that explains an idea, rather than what a person does in the app, does not start in the app frame (Dash, 7 Dec 2026). `ConceptFrame` draws the same card at the same size, with the CraftArc logo in the same place. It has no top bar, task header or composer, and shows the site's dot grid and type, with the CraftArc Agent top right as the voice. Its diagram parts are the `cf-` classes in `film.css`, with connectors drawn by `curvePath` and `Flowing`. `ConceptThenApp` crossfades from it into the app for what the person then sees (Define steps 1 and 2). Define step 4 stays on it throughout. The other 18 films keep the app frame.
- **Camera:** each beat of the film's script names the parts it shows (`data-cam`). The camera fits them with a margin, zooms up to 2x, and takes one second to move, eased. While the agent and the person talk, it stays on the whole app, and it zooms only on features and actions, such as a menu, a new row, a chart, the quick replies or a document's section (Dash, 7 Dec 2026, `buildShots` in `src/components/kit/film/film.ts`).
- **Script and scene:** `src/components/kit/film/scripts/<id>.json` holds the beats in order: the agent's lines (shown and spoken), the person's lines, actions and holds. `youName` names the person in the captions, and a person's line can carry its own `name` and `voice` when a film has more than one person (Define step 4). The scene is `src/components/kit/film/scenes/<id>.tsx` (with an optional `<id>.css`), a React component whose every part is a function of the film's time. It builds its timeline with `buildTimeline` and reads its cues with `cues(tl)`.
- **Shared parts** (`FilmApp.tsx`): `ConceptFrame` and `ConceptThenApp` (above), `AgentColumn` (the conversation, the voice orb, the quick replies and the composer, which keeps the newest turn in view clear of the orb and the replies), `WorkPanel`, `FilmBody`, `Spoken` (the person's words in step with their voice), `orbAt`, `appear`, `shown` and `Tap`.
- **Voices:** made on this machine with Kokoro at speed 1.0, so no script leaves it. The agent is `af_heart`. The people: Jordan Ellis `am_michael`, Morgan Hale `bf_emma`, Lena Ortiz `af_bella`, Alex Kim `am_adam`. Define step 4 shows the same question in English, French and Spanish (the agent `ff_siwis` and `ef_dora`, Julien Moreau `im_nicola` speaking French, Diego Navarro `em_alex`), because the offline voices have no German and their Japanese is not usable. `scripts/film/make_voice.py <id>...` writes the audio to `.film/voice/` (not committed) and the length of each line to `scripts/<id>.voice.json` (committed), which sets the timeline.
- **Render:** `scripts/film/render.mjs <id>` bundles the scene, opens it in Chromium at 1920 x 1080, draws every frame at its exact time, encodes it with ffmpeg (H.264, 30 fps, CRF 23), lays each voice line on its cue (AAC, 96 kbps, mono), and writes the video, the poster (the frame at 1 second, or at the scene's own `poster` time, which a concept film sets to its finished diagram) and the captions to `public/films/`. `--sheet 12` writes a contact sheet of 12 frames to `.film/<id>/sheet.jpg` for review, and `--still` writes single frames.
- **On the page:** `src/components/visuals/StepFilm.tsx` plays the film as a silent loop while it is on screen and its step is the active one, and pauses it when it leaves or the step changes (which also ends the sound). A film loads only when it plays (`preload="none"`, the poster shows until then), so the 21 films never hold up the page. "Play with sound" starts it again from the beginning with the voice, and it goes back to the silent loop when it ends or when "Sound off" is pressed. With reduced motion the poster shows until the button is pressed. Since issue 031 the line being spoken shows as a caption over the bottom of the film, in the silent loop too, with the speaker's name in bold (`.film-cc` in `globals.css`). Since issue 037 the captions are off while a film plays with sound, and a CC button beside Sound off turns them on (Dash: "switch off CC in the play mode"). The hero lightbox starts with its captions off, and its player's CC button turns them on. It comes from the film's .vtt track, which stays hidden so the browser does not draw its own (`filmCue.tsx`, shared with the hero film). Since issue 033 (Jason's review) a film has no title bar and no card around it: the sound button and the "Illustrative Sample Data" badge sit in a plain row above it (`.film-bar` in `globals.css`), and the film shows on its own with rounded corners. The registry marks the slot `visual: "film"` with its `film` files and an alt that starts "Sample film: ". The step images stay in the kit (`src/components/kit/steps`) for the hero poster and the gallery.

To make or change a film, from `website/` (the model files are `kokoro-v1.0.onnx` and `voices-v1.0.bin` from the kokoro-onnx releases, and `pip install kokoro-onnx soundfile`):

```bash
npm run build
```

```bash
KOKORO_DIR=/path/to/models python3 scripts/film/make_voice.py plan-2
```

```bash
NODE_PATH=$(npm root -g) node scripts/film/render.mjs plan-2 --sheet 12
```

```bash
NODE_PATH=$(npm root -g) node scripts/film/render.mjs plan-2
```

The third command writes a contact sheet to `.film/plan-2/sheet.jpg`. The fourth writes `public/films/plan-2.mp4`, `.jpg` and `.vtt` (about 5 minutes for a 50-second film). Then rebuild, run `bash website/tests/check_all.sh`, and commit `public/films` and `website/out` with the change.

An empty slot shows visitors a calm empty frame at its aspect ratio, with no text. It carries `data-placeholder`, so the launch check counts it. Add `?review` to the address to see each slot's id and brief on the frame.

To fill a slot:

1. Put the image in `public/images/slots/`, named after the slot, for example `how-define-3.png`.
2. In `src/content/imageSlots.ts`, add `src: "/images/slots/how-define-3.png"` and a one-sentence `alt` to that slot's entry.
3. Rebuild (`npm run build`), run `bash website/tests/check_all.sh`, and commit `website/out` with the change.

The hero's `hero-video` slot is the poster. The film it plays is the slot's `film` in `src/content/imageSlots.ts`, passed to `HeroDemoVideo` in `src/components/sections/HeroSection.tsx` as `src`, `captionsSrc` and `videoPoster`. Since issue 040 (Dash, 30 Dec 2026) that is the product film, `public/films/product-film.mp4` with its poster and captions (2:32). It is made offline from Dash's script in `docs/video/product_film`: see its README to change the narration, the edit or the voices, then copy the website encode (`--site`), its first-card poster and its captions into `public/films/` and rebuild. From issue 031 to 039 the Assess step 1 film stood in, marked `interim`. The play button still says "Watch the 90s Story" (issue 039), while the film runs 2:32 (claims ledger, flag 36).

### Hero headline test (issue 031)

Dash, 10 Dec 2026, asked for the headline and the line under it to be A/B tested, and on 11 Dec 2026 (issue 036) added a third version. `HERO.variants` in `src/content/copy.ts` holds the three versions:

- **bridge**: Dash's "Bridge your leadership gap" over "Develop leaders you have into the leaders you want". It is listed first, so it shows without JavaScript, in search results and in link previews, and it sets the tab title.
- **board**: the final copy's "Can you show your board today how deep your bench really is?" and its bridge line.
- **develop** (issue 036): Dash's "Develop the leaders you have into the leaders you want" over "Bridge the leadership gap efficiently through AI".

How it works (`src/lib/heroTest.ts`):

- A script in the page head picks a version before the page paints. It sets it on `<html>` as `data-hero`, and `globals.css` hides the other versions.
- Since issue 038 the hero is dynamic (Dash, 11 Dec 2026: "We need to keep the content fresh"). A visitor's first visit gets a version at random, a third each. Each later visit shows the next version in turn (bridge, board, develop, then bridge again), so a returning visitor sees every headline. The version holds through a visit, reloads included.
- A visit ends after 30 minutes away. The time counts from the last page load or from when the visitor last left the page or its tab (`touchHeroVisit`, called by `HeroTestBeacon`).
- The browser keeps `{ v, at, h, n }` in `localStorage` (key `craftarc_hero`): this visit's version, the last activity, one version per visit (the last 12) and the visit count. A visitor from before issue 038 has only a version id stored, which counts as their first visit.
- `?hero=bridge`, `?hero=board` or `?hero=develop` in the address shows that version for the visit, and the next visit goes on from it. Use it to review a version and in campaign links.
- Every discovery call request carries the headline on screen at the click: `hero_variant`, its words (`hero_headline`), the visit number (`hero_visit`) and the versions of earlier visits (`hero_earlier`, oldest first). The email quotes the headlines in their words.
- Each page view pushes `{ event: "hero_view", hero_variant, hero_visit }` to `window.dataLayer`. Nothing reads it today.

To read the test: count requests by the headline at the click, and look at the earlier visits' headlines for returning visitors. A conversion rate also needs page views by version, which needs an analytics tool (an open item for Dash). To end the test, leave one version in `HERO.variants`. To add a version, add an entry, its lines to `tests/approved_copy.txt` as `dash:` lines, and its id to the CSS rules in `globals.css` (the hide rule, and its own headline size and video sum, so the hero still fits the first screen).

### Audience links (issue 031)

`?tab=<id>` opens a What makes us distinctive tab where the visitor lands, and `#<id>` opens it and scrolls to the section. The ids are `professional-services`, `global-teams`, `mergers-acquisitions` and `fast-growth`. For example, `/?tab=global-teams&hero=bridge` for IT services outreach.

## Work on it

```bash
cd website && npm ci
```

```bash
npm run dev
```

```bash
npm run build
```

`npm run build` writes the static site to `website/out`. Commit `website/out` with every change: Vercel serves those files and builds nothing. Builds are reproducible (the build ID is a hash of the sources), and `node tests/check_build_fresh.mjs` fails if `out/` is out of date. Add `?review` to any address to see the placeholder labels that visitors never see. Add `?briefing=open` to open the discovery call form on arrival.

## Changing the copy

The copy is Dash's final copy and does not change without Dash. If Dash issues new copy, update the PDF in `docs/source/` (and its text extraction), `tests/approved_copy.txt` and `src/content/copy.ts` together. The copy lint fails if they disagree: every final-copy line of `approved_copy.txt` must be in the PDF's text, every copy line must be on the page, and every text block in the page body must come from `approved_copy.txt`. Dash's later wording (the call to action and the form's questions) is listed there as `dash:` lines, our Proof headers as `added:` lines, and the outcomes as `outcome:` lines, which the page may show without their final period.

## Preview website (no Vercel needed)

A private preview runs on claude.ai: **https://claude.ai/artifact/XpVgmnXx6akA8tnCrySdPS**. It is one self-contained page with the same components, copy, styles, fonts and footer as the live site, rendered in the browser. The footer's links to other pages point at the matching part of the page, because the preview has no other pages. Share it from the page's Share menu.

```bash
npm run preview:build
```

That writes `preview/dist/CraftArc_Website.html` from the current build (run `npm run build` first). `node tests/preview_check.mjs` checks it the way the artifact host serves it: inside the host's page shell, under its content policy, with all other network requests blocked. `check_all.sh` runs both. To update the preview, republish that file to the same artifact URL (ask Claude: "update the preview"). In the preview, the discovery call form cannot send anything: the artifact host blocks email links and outside requests. The preview embeds each film's poster and captions in the page (the artifact host does not serve .vtt files), and publishes the 21 films beside the page as the artifact's own files (`films/<id>.mp4`). `npm run preview:build` lists them. Every republish must include any film that changed, and the films go up over several publishes, because one publish carries at most 64MB.

## Before you go live

```bash
python3 website/tests/launch_check.py
```

It says READY only when all of these are done:

1. **Confirm the three new Trust answers** (issue 032), then remove their `confirm` field in `copy.ts`. Email and calendar: what is stored, for how long, how privileged or client-confidential threads stay out, and that anyone can disconnect at any time. The EU AI Act: a lawyer's read. HR systems: which connect today (the answer names Workday).
2. **Verify the ON Partners figure** ("94% of leaders say it's already changing the job") at source, record it in `docs/Claims_Ledger.md` (F01), and remove the placeholder mark in `WhyNowSection.tsx` (the `verify` field in `copy.ts`).
3. **Decide on the Fast Growth tab** (keep or drop), then remove its `reviewNote` in `copy.ts`.
4. **Set the calendar link** for discovery calls (`calendarUrl` in `public/config.js`). Until then, leads with 1–3 months or Decide get the 24-hour reply.
5. **Connect the lead form** to a service that emails dash@craftarc.ai (`leadEndpoint`, see the options above). With only `leadEmail` set, the form opens the visitor's email app (a warning in the launch check, not a failure).
6. **Publish a full privacy notice**, and confirm the AgenticPM legal links in the footer cover CraftArc (since issue 032 they say they are AgenticPM's pages), or give CraftArc its own.
7. **Remove the noindex setting** (`robots` in `src/app/layout.tsx`).

## Tests

Every change follows the ordered checklist in `CLAUDE.md`. Run its automated steps with:

```bash
bash website/tests/check_all.sh
```

It runs ESLint and the static build, the build freshness check, the copy lint self-test and the copy lint, the 58 browser tests, the preview build and check, and the launch check. The browser tests serve `website/out` with a mock lead endpoint and cover: page health, the six sections in order, the navbar links and "Request Discovery Call", the hero (security labels, the line under the headline, the four part cards, no buttons) and its order, the video slot and its lightbox, Why now (three columns, stacked on phones, no image), the use-case tabs (click, arrow keys, Home and End, one pain and one solution per slide, tags), the outcome header (fixed above the slides, its number, the 1/3 pair count, no period on screen), one constant card size across every slide and tab at 360, 390, 640, 768, 1024 and 1440 px with nothing overflowing, content-sized pain and solution boxes and the solution's bold first line, the slider (Next and Previous, arrow keys, Home and End, the tab order, scrolling, a tab switch resetting to slide 1, one card per screen, no sideways page scroll and every tab's controls inside the card on a phone), the autoplay (6 seconds, Pause, hover, reduced motion), the neutral part style, the draft badges, Proof (the four figures, the 1-2-3 track, the six results on the ring named by their headers, the status note, click, label and arrow keys, the 5-second cycle, hover, Pause, reduced motion, the phone list and card) and its `#setup` anchor, How it works (the four part cards and their hero lines, links to a part opening its tab, 21 titles with their own panels and slots, the copy's text under each image, "Step 1 of 6" and its bar, step 1 first, click, Enter, Up, Down, Home and End, a constant panel height, the phone accordion and the sideways image frame), the Trust accordion (first open, open and close by click, Enter and Space, more than one open, `aria-expanded` and `aria-controls`, no image) and its `#faq` anchor, the 22 image slots, the discovery call form (the welcome, labels and legends, Dash's options, validation and focus, the arrow keys, the full payload, honeypot, double submit, server error and retry, network failure, the email fallback on both routes, an unconfigured form, scoring, attribution, `?briefing=open`), routing (1–3 months and Decide to the calendar link in a new tab, 6 months + with Research to the 24-hour reply, no or bad `calendarUrl` falling back to the 24-hour reply), the footer against its snapshot (and its navy background) and every footer link, the redirect pages, phone, tablet and desktop widths, review mode, and that the page never names the client or shows a price.

## Hosting

The site is built and tested before it is committed, and Vercel only serves the finished files. `vercel.json` sets no install and no build, and serves `website/out`. `.vercelignore` uploads only `website/out` and `vercel.json`, so no source, docs or ledger reach Vercel. Push to `main` and Vercel redeploys the committed `website/out`. In the Vercel project settings, leave Root Directory empty and the build, install and output overrides off, so `vercel.json` applies. Any static host works the same way: serve `website/out`.
