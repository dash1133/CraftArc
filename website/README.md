# CraftArc website

A single-page executive site built with Next.js 15 (App Router, TypeScript strict), Tailwind CSS v4 and lucide-react. Every visible line in the page body is Dash's final website copy (`docs/source/CraftArc_Website_Copy_Final.pdf`, 28 Nov 2026), verbatim: "final wording. do not change." Where a section is long, the type is smaller. The footer is the site's original footer and never changes (`CLAUDE.md`, item 7).

```
website/
├── src/
│   ├── app/                 layout (fonts, metadata, review mode), page, globals.css
│   ├── content/
│   │   ├── copy.ts          the final copy, verbatim, by section
│   │   ├── imageSlots.ts    the image-slot registry: id, section, aspect ratio, brief, src and alt
│   │   └── footer.ts        the footer markup, unchanged (do not edit)
│   ├── components/          Navbar, BriefingModal, HomeMain (the six sections), Footer, sections/ (six), visuals/
│   └── lib/leads.ts         attribution, lead scoring, delivery
├── public/
│   ├── config.js            where leads go (edit before launch, then rebuild and commit out/)
│   ├── assets/img/          logo and favicon
│   ├── images/slots/        images for the slots (add them here)
│   └── about.html, book-a-demo.html, private-equity.html   redirects for the footer's links
├── tests/                   browser tests, copy lint and the approved copy, launch check, footer snapshot
└── out/                     the built site: committed, and exactly what Vercel serves
```

## The page

Six sections, in the final copy's order. The navbar links to each by its section name, and its "Book a Briefing" button opens the briefing form.

| Section | id | What it shows | Image |
|---|---|---|---|
| 1. Hero | `top` | Top to bottom: the security labels (SOC 2 · ISO 27001), the headline, the bridge line, the video, the four parts (Define, Assess, Plan, Grow with their lines), then Book a Briefing and Watch the 60s Story. Phones keep the same order. | The 16:9 video slot (`#video`), the centerpiece, at close to the content width: a poster placeholder until the film exists. Watch the 60s Story and the play button open a lightbox. At 1440 x 900 the headline, the bridge line and the top of the video are in the first screen. |
| 2. Why now | `why-now` | Three equal columns on desktop, one per lead-in with its paragraph, stacked on phones | None (Dash, 29 Nov 2026) |
| 3. What makes us distinctive | `distinctive` | Four use-case tabs (Professional Services, Global Teams, Mergers & Acquisitions, Fast Growth). In each tab the boxes are a horizontal slider, one slide per box. Each slide leads with its outcome, numbered 1 to 4 by its place in the tab, and every pain (quieter) and solution (stronger, with a part tag in its corner) of that box sits under it. The slider scrolls natively with snap points (touch swipe works), has Previous and Next buttons and a position count, answers the Left and Right arrow keys while the track has focus, and shows the next slide peeking in at the edge. The track takes the height of the slide in view. Opening a tab starts it at slide 1. | None, by design |
| 4. Proof | `proof` (and `#setup`) | Context, what they tried, the CraftArc experience (seven points with line icons) and the commitment, on a dark band. The firm is never named. | None, by design |
| 5. How it works | `how` | Define, Assess, Plan and Grow, each with its hero line and numbered steps (6, 7, 4 and 4) | One slot per step (21). On desktop a sticky panel beside the steps shows the active step's slot: it follows the step in view, a click on a step, or the panel's step buttons. On phones each slot sits under its step. |
| 6. Trust | `trust` (and `#faq`) | "Built for trust, not automation." and the five questions as an accordion: each question is a button with a plus icon that opens its answer (the plus turns into an x). The first is open on arrival, and more than one can be open. | One slot, beside the accordion on desktop and above it on phones |

The four parts share one neutral chip style and are told apart by name and a small icon (`PART_CHIP` and `PART_ICON` in `src/components/visuals/ui.tsx`). Status colors stay reserved for leadership data.

## Image slots

`src/content/imageSlots.ts` lists all 23 slots: `hero-video`, `trust`, and `how-define-1` to `how-define-6`, `how-assess-1` to `how-assess-7`, `how-plan-1` to `how-plan-4`, `how-grow-1` to `how-grow-4`. Each entry has a stable id, its section, its aspect ratio (16:9 for the video, 4:3 for Trust, 16:10 for the steps) and a one-line brief of what the image should show, taken from the copy beside it. The file's header lists the rules every image follows (the agent is "CraftArc Agent", three rating levels, the masked sample competencies, never the client).

An empty slot shows visitors a calm empty frame at its aspect ratio, with no text. It carries `data-placeholder`, so the launch check counts it. Add `?review` to the address to see each slot's id and brief on the frame.

To fill a slot:

1. Put the image in `public/images/slots/`, named after the slot, for example `how-define-3.png`.
2. In `src/content/imageSlots.ts`, add `src: "/images/slots/how-define-3.png"` and a one-sentence `alt` to that slot's entry.
3. Rebuild (`npm run build`), run `bash website/tests/check_all.sh`, and commit `website/out` with the change.

The hero's `hero-video` slot is the poster. To play the film, pass `src` (and `captionsSrc`) to `HeroDemoVideo` in `src/components/sections/HeroSection.tsx`.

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

`npm run build` writes the static site to `website/out`. Commit `website/out` with every change: Vercel serves those files and builds nothing. Builds are reproducible (the build ID is a hash of the sources), and `node tests/check_build_fresh.mjs` fails if `out/` is out of date. Add `?review` to any address to see the placeholder labels that visitors never see. Add `?briefing=open` to open the briefing form on arrival.

## Changing the copy

The copy is Dash's final copy and does not change without Dash. If Dash issues new copy, update the PDF in `docs/source/` (and its text extraction), `tests/approved_copy.txt` and `src/content/copy.ts` together. The copy lint fails if they disagree: every line of `approved_copy.txt` must be in the PDF's text, every copy line must be on the page, and every text block in the page body must come from `approved_copy.txt`.

## Preview website (no Vercel needed)

A private preview runs on claude.ai: **https://claude.ai/artifact/XpVgmnXx6akA8tnCrySdPS**. It is one self-contained page with the same components, copy, styles, fonts and footer as the live site, rendered in the browser. The footer's links to other pages point at the matching part of the page, because the preview has no other pages. Share it from the page's Share menu.

```bash
npm run preview:build
```

That writes `preview/dist/CraftArc_Website.html` from the current build (run `npm run build` first). `node tests/preview_check.mjs` checks it the way the artifact host serves it: inside the host's page shell, under its content policy, with all other network requests blocked. `check_all.sh` runs both. To update the preview, republish that file to the same artifact URL (ask Claude: "update the preview"). In the preview, the briefing form cannot send anything: the artifact host blocks email links and outside requests.

## Before you go live

```bash
python3 website/tests/launch_check.py
```

It says READY only when all of these are done:

1. **Fill the image slots** (23, see above), or decide which stay empty and remove their placeholder mark.
2. **Supply the 60-second film.** Until then the video slot shows its poster placeholder.
3. **Confirm ISO 27001.** Only SOC 2 Type 2 is confirmed. The hero's ISO 27001 label is marked until Dash confirms it (or it is removed).
4. **Verify the ON Partners figure** ("94% of leaders say it's already changing the job") at source, record it in `docs/Claims_Ledger.md` (F01), and remove the placeholder mark in `WhyNowSection.tsx` (the `verify` field in `copy.ts`).
5. **Decide on the Fast Growth tab** (keep or drop), then remove its `reviewNote` in `copy.ts`.
6. **Connect the lead form.** In `public/config.js` (then rebuild and commit `out/`), set `leadEndpoint` to a URL that accepts a JSON POST (Formspree, a Zapier or Make webhook, HubSpot, or your own API). With only `leadEmail` set, the form opens the visitor's email app. With neither, it says it is not connected and logs an error.
7. **Publish a full privacy notice**, and confirm the AgenticPM legal links in the footer cover CraftArc.
8. **Remove the noindex setting** (`robots` in `src/app/layout.tsx`).

## What a lead looks like

```json
{
  "name": "Alex Morgan", "role": "CEO", "company": "Example Industrial", "email": "alex.morgan@exampleindustrial.com",
  "message": "...", "email_type": "work", "fit_score": 90, "priority": "hot",
  "source": "craftarc-website", "page": "https://.../", "submitted_at": "2026-11-26T07:00:00.000Z",
  "utm_source": "linkedin", "utm_medium": "paid", "utm_campaign": "ceo-q1", "li_fat_id": "...",
  "referrer": "...", "landing_page": "/?utm_source=linkedin..."
}
```

`fit_score` (0 to 100) favors business leaders (CEO, founder, chair or managing partner highest, then COO, CFO, managing director or partner) over HR, as the memo says to sell to business leaders. A work email adds 30, a message of 20 characters or more adds 10, and a company name that matches the email domain adds 10. `priority` is `hot` at 70 or more, `warm` at 45 or more, otherwise `nurture`. The page pushes `cta_click` and `lead_submitted` events to `window.dataLayer` for analytics.

## Tests

Every change follows the ordered checklist in `CLAUDE.md`. Run its automated steps with:

```bash
bash website/tests/check_all.sh
```

It runs ESLint and the static build, the build freshness check, the copy lint self-test and the copy lint, the 39 browser tests, the preview build and check, and the launch check. The browser tests serve `website/out` with a mock lead endpoint and cover: page health, the six sections in order, the navbar links, the hero (security labels, the four parts, both buttons) and its order (the video after the bridge line and before the four parts, close to the content width, in the first desktop screen), the video slot and its lightbox, Why now (three columns, stacked on phones, no image), the use-case tabs (click, arrow keys, Home and End, four boxes per tab with paired pains and solutions, tags and one outcome), the slider in every tab (one slide per box, the numbered outcome on top, Next and Previous, arrow keys, Home and End, the tab order, scrolling, a tab switch resetting to slide 1, no sideways page scroll on a phone), the neutral part style, the draft badges, Proof and its `#setup` anchor, How it works (21 step slots with their ids, the sticky panel on click, on its buttons and on scroll, slots inline on phones), the Trust accordion (first open, open and close by click, Enter and Space, more than one open, `aria-expanded` and `aria-controls`, the image beside it) and its `#faq` anchor, the image-slot registry, the briefing form (accessibility, validation, full payload, honeypot, double submit, server error and retry, network failure, email fallback, unconfigured form, scoring, attribution, `?briefing=open`), the footer against its snapshot and every footer link, the redirect pages, phone, tablet and desktop widths, review mode, and that the page never names the client or shows a price.

## Hosting

The site is built and tested before it is committed, and Vercel only serves the finished files. `vercel.json` sets no install and no build, and serves `website/out`. `.vercelignore` uploads only `website/out` and `vercel.json`, so no source, docs or ledger reach Vercel. Push to `main` and Vercel redeploys the committed `website/out`. In the Vercel project settings, leave Root Directory empty and the build, install and output overrides off, so `vercel.json` applies. Any static host works the same way: serve `website/out`.
