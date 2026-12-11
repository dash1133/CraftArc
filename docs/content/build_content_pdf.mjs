// Builds docs/CraftArc_Website_Content.pdf (and .html): every word on the website, section by section, plus the
// image-slot briefs. Sources: the site's copy and slot registry (website/src/content), and the text shown only in
// some states (form errors, the footer), read from the built site (website/out).
// Run from the repository root, after `npm run build` in website/:  node docs/content/build_content_pdf.mjs
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const SITE = path.join(ROOT, "website");
const OUT = path.join(SITE, "out");
const req = createRequire(path.join(SITE, "package.json"));
const { build } = req("esbuild");
const { chromium } = req("playwright");

// ---------------------------------------------------------------- the site's copy and image slots
const bundled = await build({
  stdin: {
    contents: `export * from "./src/content/copy.ts"; export { IMAGE_SLOTS } from "./src/content/imageSlots.ts";`,
    resolveDir: SITE, loader: "ts",
  },
  bundle: true, write: false, format: "esm", platform: "neutral", logLevel: "error",
});
const C = await import(`data:text/javascript;base64,${Buffer.from(bundled.outputFiles[0].text).toString("base64")}`);
const commit = execSync("git rev-parse --short HEAD", { cwd: ROOT }).toString().trim();

// ---------------------------------------------------------------- text shown only in some states
const TYPES = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".woff2": "font/woff2" };
const server = http.createServer((q, r) => {
  const f = path.join(OUT, decodeURIComponent(new URL(q.url, "http://x").pathname === "/" ? "/index.html" : new URL(q.url, "http://x").pathname));
  if (!f.startsWith(OUT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { "Content-Type": TYPES[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(r);
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const BASE = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto(BASE + "/?review");
await page.waitForTimeout(600);
const V = {};
V.badges = [...new Set(await page.$$eval(".ph-badge:not(.ph-slot)", (els) => els.map((e) => e.textContent.trim())))];
await page.click('header [data-cta="header"]');
await page.waitForSelector("#briefing[open]");
await page.click("#bf-submit");
V.formErrors = await page.$$eval("#briefing-form [id$='-err'], #bf-status", (els) => els.map((e) => e.textContent.trim()).filter(Boolean));
await page.keyboard.press("Escape");
V.footer = await page.evaluate(() => {
  const f = document.querySelector(".site-footer");
  return {
    sub: "Shown in the logo image (Agentic leadership development).",
    tagline: f.querySelector(".footer-tagline").textContent.trim(),
    family: f.querySelector(".footer-family").textContent.trim(),
    social: [...f.querySelectorAll(".footer-social a")].map((a) => a.getAttribute("aria-label")),
    cols: [...f.querySelectorAll(".footer-cols > div")].map((c) => ({ head: c.querySelector(".footer-head").textContent.trim(), links: [...c.querySelectorAll("a")].map((a) => a.textContent.trim()) })),
    bottom: [...f.querySelectorAll(".footer-bottom p")].map((p) => p.textContent.trim()),
  };
});

// ---------------------------------------------------------------- the document
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const p = (s) => `<p>${esc(s)}</p>`;
const lead = (l, b) => `<p><strong>${esc(l)}</strong> ${esc(b)}</p>`;
const kv = (k, v) => `<p class="kv"><span>${esc(k)}</span>${esc(v)}</p>`;
const sec = (n, title, body) => `<section><h2>${n ? `<span class="n">${n}</span>` : ""}${esc(title)}</h2>${body}</section>`;
const slots = (section) => C.IMAGE_SLOTS.filter((s) => s.section === section);
const slotNote = (list) => list.length ? `<div class="vis"><p class="vis-h">Image slot${list.length > 1 ? "s" : ""}</p>${list.map((s) => `<p class="vis-b"><strong>${esc(s.id)}</strong> (${esc(s.aspect)}): ${esc(s.brief)}${s.src ? ` · filled: ${esc(s.src)}` : s.visual ? ` · shows a sample product view: ${esc(s.alt || "")}` : " · empty"}</p>`).join("")}</div>` : "";

const H = C.HERO, W = C.WHY_NOW, D = C.DISTINCTIVE, PR = C.PROOF, HW = C.HOW, T = C.TRUST, M = C.MODAL;
const body = [
  sec("", "Page and navigation", [
    kv("Browser tab title", C.META.title), kv("Search description", C.META.description),
    kv("Navigation links", C.NAV.map((n) => n.label).join(" · ")), kv("Header button", C.CTA.primary),
  ].join("")),
  sec("1", "Hero", [
    kv("Security label", `${H.security} (approved by Dash on 10 Dec 2026, in place of the final copy's "SOC 2 · ISO 27001")`),
    // The headline test (issue 031, three versions since issue 036): every version, in the order the page lists them.
    H.variants.map((v, i) => `<p class="kv"><span>Headline test, version ${i + 1} (${esc(v.id)})${i === 0 ? ", shown first" : ""}</span></p><h3 class="big">${esc(v.headline)}</h3>${p(v.bridge)}${v.emphasis.length ? `<p class="sub">Shown with ${v.emphasis.map((w) => `"${esc(w)}"`).join(" and ")} in bold (issues 034 and 035).</p>` : ""}`).join("") + `<p class="sub">Since issue 038 the hero changes from visit to visit. The first visit gets a version at random, and each later visit shows the next one in turn.</p>`,
    slotNote(slots("Hero")),
    `<ul>${C.PARTS.map((x) => `<li><strong>${esc(x.name)}:</strong> ${esc(x.line)}</li>`).join("")}</ul>`,
    kv("Buttons", `None since issue 034 (Dash, 10 Dec 2026). ${C.CTA.primary} is in the header, and "${C.CTA.watch}" is the label of the film's play button.`),
  ].join("")),
  sec("2", W.title, W.items.map((x) => lead(x.lead, x.body)).join("")),
  sec("3", D.title, `<p class="sub">One pain and its solution per slide, in one card. The slides move on every 6 seconds while the card is in view (Pause, hover and reduced motion stop them). Each outcome sits fixed above its slides, numbered 1 to 4, with a pair count (1/3, 2/3, 3/3), and shows without its final period.</p>` +
    D.tabs.map((t) => `<h3>${esc(t.name)}${t.status === "draft" ? ' <span class="tag">Draft</span>' : ""}</h3>` +
    t.boxes.map((b, i) => `<div class="box"><p class="out"><span class="k">Outcome ${i + 1}</span> ${esc(b.outcome)}</p>${b.pairs.map((x, k) => `<p class="label">Slide, pair ${k + 1}/${b.pairs.length}</p><p><span class="k">Pain</span> ${esc(x.pain)}</p><p><span class="k">Solution [${esc(x.tags.join(", "))}]</span> ${esc(x.solution)}</p>`).join("")}</div>`).join("")).join("")),
  sec("4", PR.title, [
    `<p><span class="k">Three figures beside the heading, written by us, approved by Dash on 10 Dec 2026</span></p><ul>${PR.metrics.map((m) => `<li><strong>${esc(m.value)}</strong> ${esc(m.label)}</li>`).join("")}</ul>`,
    lead(PR.context.lead, PR.context.body), lead(PR.tried.lead, PR.tried.body),
    `<p><strong>${esc(PR.experience.lead)}</strong> <span class="k">Box headers written by us at Dash's request, awaiting approval</span></p><ul>${PR.experience.points.map((x, i) => `<li><strong>${esc(PR.experience.headers[i])}</strong> ${esc(x)}</li>`).join("")}</ul>`,
    lead(PR.commitment.lead, `${PR.commitment.headline} ${PR.commitment.body}`),
  ].join("")),
  sec("5", HW.title, `<p class="sub">The four parts are tabs (01 to 04), one shown at a time. Each part shows its step titles on the left, with "Step 1 of 6" and a segmented bar above them, and the active step's film on the right. Since issue 037 (Option C) the step's title and text sit in a navy band joined to the top of its film, one card.</p>` + HW.parts.map((x) => `<h3>${esc(x.name)}</h3><p class="sub">${esc(x.line)}</p><ol>${x.steps.map((s, i) => `<li><strong>${esc(s.title)}</strong> ${esc(s.body)}<div class="vis-inline">${((z) => z.visual ? `Image (sample data): ${esc(z.alt)}` : `Image slot ${esc(z.id)}: ${esc(z.brief)}`)(C.IMAGE_SLOTS.find((z) => z.part === x.name && z.step === i + 1))}</div></li>`).join("")}</ol>`).join("")),
  sec("6", T.title, [`<h3>${esc(T.headline)}</h3>`, T.qa.map((x) => lead(x.q, x.a) + (x.confirm ? p(`Added on 10 Dec 2026 at Dash's approval. ${x.confirm}.`) : "")).join(""), slotNote(slots("Trust"))].join("")),
  sec("", "Discovery call form", [
    `<h3>${esc(M.title)}</h3>`, p(M.intro),
    kv("Fields", `${M.fields.name} · ${M.fields.email} · ${M.fields.firm} ${M.fields.optional} · ${M.fields.timeline} · ${M.fields.role} · ${M.fields.mustShow} ${M.fields.optional}`),
    kv(M.fields.timeline, M.timelines.join(" · ")), kv(M.fields.role, M.roles.join(" · ")),
    kv("Button", C.CTA.submit), kv("Privacy line", M.privacy),
    kv("When fields are missing", V.formErrors.join(" ")),
    kv("Routing", "1–3 months or Decide: the calendar step (when the calendar link is set). Otherwise: the 24-hour reply."),
    kv("Calendar step", `${M.calendar.title} ${M.calendar.body} Button: ${M.calendar.button}`),
    kv("24-hour reply", `${M.followUp.title} ${M.followUp.body}`),
    kv("Email fallback", `${M.email.title} ${M.email.followUp} (calendar route: ${M.email.calendar}) ${M.email.missing.replace("{email}", "dash@craftarc.ai")}`),
  ].join("")),
  sec("", "Review-mode badges (hidden from visitors)", `<ul>${V.badges.map((b) => `<li>${esc(b)}</li>`).join("")}</ul>`),
  sec("", "Footer (Product and Legal links changed on 10 Dec 2026)", [
    kv("Brand line", V.footer.sub), kv("Tagline", V.footer.tagline), kv("Family", V.footer.family),
    kv("Social", V.footer.social.join(" · ")),
    V.footer.cols.map((c) => kv(c.head, c.links.join(" · "))).join(""),
    V.footer.bottom.map((b) => p(b)).join(""),
  ].join("")),
].join("");

const css = fs.readFileSync(path.join(OUT, fs.readFileSync(path.join(OUT, "index.html"), "utf8").match(/href="(\/_next\/static\/css\/[^"]+)"/)[1]), "utf8");
const faces = (css.match(/@font-face\{[^}]+\}/g) || []).join("\n");
const html = `<!doctype html><html lang="en-US"><head><meta charset="utf-8"><title>CraftArc website content</title><style>
${faces}
@page { size: A4; margin: 18mm 16mm 18mm 16mm; }
body { font-family: Inter, system-ui, sans-serif; color: #0f172a; font-size: 10.5pt; line-height: 1.5; margin: 0; }
.cover { border-bottom: 2px solid #0f172a; padding-bottom: 12px; margin-bottom: 18px; }
.cover h1 { font-family: "Instrument Serif", Georgia, serif; font-weight: 400; font-size: 30pt; margin: 0 0 4px; letter-spacing: -0.01em; }
.cover p { margin: 2px 0; color: #475569; }
section { break-inside: auto; margin: 0 0 16px; }
h2 { font-size: 14pt; margin: 18px 0 8px; padding-top: 10px; border-top: 1px solid #e2e8f0; break-after: avoid; }
h2 .n { display: inline-block; min-width: 22px; color: #475569; font-weight: 500; }
h3 { font-size: 12.5pt; margin: 10px 0 6px; break-after: avoid; }
h3.big { font-family: "Instrument Serif", Georgia, serif; font-weight: 400; font-size: 20pt; line-height: 1.15; }
p { margin: 0 0 6px; }
.sub { color: #475569; font-weight: 600; }
.label { font-size: 8pt; letter-spacing: 0.08em; color: #475569; margin: 4px 0 2px; }
.k { font-size: 8.5pt; font-weight: 600; color: #475569; margin-right: 4px; }
.out { font-weight: 600; }
.box { border-left: 2px solid #e2e8f0; padding-left: 10px; margin: 6px 0 10px; break-inside: avoid; }
.kv { display: grid; grid-template-columns: 150px 1fr; gap: 10px; }
.kv span { color: #475569; font-weight: 600; }
ul, ol { margin: 2px 0 8px 18px; padding: 0; } li { margin: 3px 0; }
.vis { border: 1px dashed #cbd5e1; background: #f8fafc; border-radius: 6px; padding: 6px 10px; margin: 4px 0 10px; break-inside: avoid; }
.vis-h { font-size: 7.5pt; letter-spacing: 0.1em; text-transform: uppercase; color: #64748b; margin: 0 0 3px; }
.vis-b { font-size: 9pt; color: #334155; margin: 0 0 2px; }
.vis-inline { font-size: 8.5pt; color: #64748b; margin-top: 2px; }
.tag { font-size: 7.5pt; font-weight: 600; color: #92400e; background: #fffbeb; border: 1px solid #fde68a; border-radius: 10px; padding: 1px 6px; vertical-align: middle; }
</style></head><body>
<div class="cover"><h1>CraftArc website content</h1>
<p>Every word on the website, section by section, in page order, as published from commit ${esc(commit)} on ${new Date().toLocaleDateString("en-US", { day: "numeric", month: "long", year: "numeric" })}.</p>
<p>The page copy is Dash's final website copy (28 Nov 2026), verbatim, from website/src/content/copy.ts, plus Dash's later wording of 29 Nov 2026 (the call to action and the form's questions), and the Proof box headers and the four Proof figures we wrote at his request. Image-slot briefs come from website/src/content/imageSlots.ts.</p></div>
${body}
</body></html>`;

const outHtml = path.join(ROOT, "docs", "CraftArc_Website_Content.html");
const outPdf = path.join(ROOT, "docs", "CraftArc_Website_Content.pdf");
fs.writeFileSync(outHtml, html);
const doc = await browser.newPage();
await doc.goto(BASE + "/");
await doc.setContent(html, { waitUntil: "load" });
await doc.evaluate(() => document.fonts.ready);
await doc.pdf({
  path: outPdf, format: "A4", printBackground: true, preferCSSPageSize: true,
  displayHeaderFooter: true, headerTemplate: "<span></span>",
  footerTemplate: `<div style="font-size:8px;color:#64748b;width:100%;padding:0 16mm;display:flex;justify-content:space-between;"><span>CraftArc website content</span><span><span class="pageNumber"></span> of <span class="totalPages"></span></span></div>`,
});
await browser.close();
server.close();
console.log(`wrote ${path.relative(ROOT, outPdf)} and ${path.relative(ROOT, outHtml)}`);
