// Builds the CraftArc overview deck (docs/deck/CraftArc_Overview.pptx) from the website's own copy.
//
// Every line on a slide that comes from the website is read from website/src/content/copy.ts, so the deck can
// never drift from the page. Where a slide shows an excerpt (the first sentence of a solution or an answer, or a
// step's title), the speaker notes carry the full text. The team pages come from the AgenticPM deck of 18 Aug 2026
// (pages 5 and 32), as Dash asked on 10 Dec 2026. The look follows section 11 of the ARC Visual System
// (docs/visual_blend/ARC_Visual_System.html): Dash's deck standard in the CraftArc colors.
//
// Run from this folder: npm install, then node build_deck.cjs (the website's node_modules must exist too, for
// esbuild, sharp, react and lucide-react). Writes CraftArc_Overview.pptx beside this file.
const fs = require("fs");
const path = require("path");
const { createRequire } = require("module");

const HERE = __dirname;
const ROOT = path.resolve(HERE, "..", "..");
const WEB = path.join(ROOT, "website");
const webRequire = createRequire(path.join(WEB, "package.json"));
const esbuild = webRequire("esbuild");
const sharp = webRequire("sharp");
const React = webRequire("react");
const { renderToStaticMarkup } = webRequire("react-dom/server");
const lucide = webRequire("lucide-react");
const pptxgen = require("pptxgenjs");

const OUT = path.join(HERE, "CraftArc_Overview.pptx");
const A = (...p) => path.join(HERE, "assets", ...p);

// ---------- Copy, straight from the website ----------
function loadCopy() {
  const res = esbuild.buildSync({
    stdin: { contents: `export * from "./src/content/copy.ts";`, resolveDir: WEB, loader: "ts" },
    bundle: true, format: "cjs", platform: "node", write: false, logLevel: "silent",
  });
  const mod = { exports: {} };
  new Function("module", "exports", "require", res.outputFiles[0].text)(mod, mod.exports, require);
  return mod.exports;
}
const COPY = loadCopy();
const { HERO, PARTS, WHY_NOW, DISTINCTIVE, PROOF, HOW, TRUST, CTA } = COPY;
const BRIDGE = HERO.variants.find((v) => v.id === "bridge");
const BOARD = HERO.variants.find((v) => v.id === "board");
const DEVELOP = HERO.variants.find((v) => v.id === "develop");
const PS = DISTINCTIVE.tabs.find((t) => t.id === "professional-services");

// First sentence, or the first n sentences, of a verbatim paragraph.
const sentences = (s) => s.match(/[^.?!]+[.?!]+(\s|$)/g).map((x) => x.trim());
const firstSentences = (s, n = 1) => sentences(s).slice(0, n);

// ---------- Team, from the AgenticPM deck (18 Aug 2026), pages 5 and 32 ----------
const TEAM_MODEL = {
  title: "Team model",
  model: "Clients First, No Sales",
  blocks: [
    ["Technology", "AI pods comprised of engineers with AI, prompt, backend, frontend and DevOps expertise"],
    ["Customer Success", "Forward deployed teams with AI coaches, product managers, implementation and marketing members"],
  ],
};
const GEOGRAPHY = {
  title: "Geographic presence",
  lines: ["Team members are based in USA, Canada and India.", "AI Lab operates out of India with more than 20 engineers."],
};
const TEAM_LEAD = "Exceptional and diverse team with passion to create value through AI in private markets (sample profiles)";
const PROFILES = [
  ["ross-klein", "Ross Klein", "Forward Deployed Engineer", "Works with clients to configure AI Agents and fine tune AI based on evaluations. Holds a degree from UW Madison"],
  ["vijay-yadav", "Vijay Yadav", "Forward Deployed Engineer", "Specializes in deploying client-focused AI applications, Vijay draws on his experience at A&M and EY. Holds an MBA in Finance."],
  ["karan-s", "Karan S", "Implementation Consultant", "Successful track record in delivering AI-innovation for private markets. Holds an MBA in Artificial Intelligence"],
  ["harshal-shinde", "Harshal Shinde", "Engineer, AI Lab", "Founding engineer of AI Lab, responsible for building high-quality RAG pipelines."],
  ["rahul-chouhan", "Rahul Chouhan", "Product Manager", "Successful track record in delivering AI-innovation for private markets. Holds a degree from IIT Delhi."],
  ["parth-yadav", "Parth Yadav", "UX Lead, AI Lab", "Senior UX Designer turning complex problems into intuitive, impactful solutions. Self-taught UX design."],
];
const FOUNDER = {
  name: "Bibhudatta “Dash”",
  bio: [
    "Dash is a product innovator and generative AI entrepreneur with over 30 years of digital transformation and product development experience.",
    "He is the founder of two AI-focused ventures: Infinite Possibilities (2013), which specializes in building AI platforms for enterprises / software vendors, and Agentic Private Markets (2025), a product company developing AI agents for private market participants.",
    "Prior to his entrepreneurial ventures, Dash served as VP at Inmar Technologies, where he launched DeductionsLink, an accounts receivable software platform. Previously, he spent 9 years at McKinsey & Company as an Associate Partner, helping clients achieve significant operational improvements through end-to-end process reengineering. Dash also held leadership roles in Quality, IT and Finance during his 9-year tenure at Microsoft.",
    "Dash is a published AI thought leader, with work featured in Harvard Business Review. He earned his MBA in Operations from IIM Mumbai, India (1998) and holds a degree in Mechanical Engineering from NIT Rourkela, India (1994).",
  ],
};
const LEAD_EMAIL = "dash@craftarc.ai";
const FAMILY = "Part of the AgenticPM family";

// The frame each How it works slide shows (a still from that step's film, 1920 x 1080).
const PART_FRAME = { Define: ["define-1.jpg", 1], Assess: ["assess-5.jpg", 5], Plan: ["plan-1.jpg", 1], Grow: ["grow-4.jpg", 4] };

// ---------- Theme ----------
const THEME = {
  name: "CraftArc",
  headFontFace: "Century Gothic",
  bodyFontFace: "Segoe UI",
  colors: {
    dk1: "182A4F", // navy: titles and headings
    lt1: "FFFFFF",
    dk2: "314158", // body text
    lt2: "F8FAFC", // card fill
    accent1: "245DE5", // brand blue: actions, highlights, the selected part
    accent2: "F58220", // orange: fills only (number circles)
    accent3: "E4E9F2", // hairlines and card borders
    accent4: "45556C", // muted labels
    accent5: "111E3A", // deep navy
    accent6: "EEF3FD", // blue tint: chips and the active step
    hlink: "245DE5",
    folHlink: "182A4F",
  },
};
const HEX = THEME.colors;
const ON_NAVY = { text: "CAD5E2", highlight: "8EC5FF" }; // light slate and light blue, for the navy close slide only

async function applyTheme(file, theme) {
  const JSZip = require(require.resolve("jszip", { paths: [require.resolve("pptxgenjs")] }));
  const zip = await JSZip.loadAsync(fs.readFileSync(file), { createFolders: false });
  for (const k of Object.keys(zip.files)) if (zip.files[k].dir) delete zip.files[k];
  const part = "ppt/theme/theme1.xml";
  const slots = ["dk1", "lt1", "dk2", "lt2", "accent1", "accent2", "accent3", "accent4", "accent5", "accent6", "hlink", "folHlink"];
  const scheme = `<a:clrScheme name="${theme.name}">${slots.map((s) => `<a:${s}><a:srgbClr val="${theme.colors[s]}"/></a:${s}>`).join("")}</a:clrScheme>`;
  let xml = await zip.file(part).async("string");
  if (!/<a:clrScheme[\s\S]*?<\/a:clrScheme>/.test(xml)) throw new Error("No color scheme in the theme");
  xml = xml.replace(/<a:clrScheme[\s\S]*?<\/a:clrScheme>/, scheme).replace(/(<a:theme\b[^>]*\bname=")[^"]*"/, `$1${theme.name}"`);
  zip.file(part, xml, { createFolders: false });
  fs.writeFileSync(file, await zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE" }));
}

// ---------- Images ----------
const data = (buf, type = "png") => `image/${type};base64,${buf.toString("base64")}`;
async function icon(name, hex, px = 256) {
  const svg = renderToStaticMarkup(React.createElement(lucide[name], { size: px, color: `#${hex}`, strokeWidth: 1.75 }));
  return data(await sharp(Buffer.from(svg)).png().toBuffer());
}
async function circlePhoto(file, px = 240) {
  const mask = Buffer.from(`<svg width="${px}" height="${px}"><circle cx="${px / 2}" cy="${px / 2}" r="${px / 2}" fill="#fff"/></svg>`);
  const buf = await sharp(file).resize(px, px, { kernel: "lanczos3" }).composite([{ input: mask, blend: "dest-in" }]).png().toBuffer();
  return data(buf);
}
async function roundedPhoto(file, px = 900, r = 60) {
  const mask = Buffer.from(`<svg width="${px}" height="${px}"><rect width="${px}" height="${px}" rx="${r}" fill="#fff"/></svg>`);
  const buf = await sharp(file).resize(px, px).composite([{ input: mask, blend: "dest-in" }]).png().toBuffer();
  return data(buf);
}
async function webpToPng(file) {
  return data(await sharp(file).png().toBuffer());
}
// The AgenticPM mark from the site footer (APM design system), drawn in one color.
async function apmMark(hex) {
  const footer = fs.readFileSync(path.join(WEB, "src/content/footer.ts"), "utf8").replace(/\\"/g, '"');
  const m = footer.match(/<span class="apm-mark"[^>]*><svg viewBox="([^"]+)">([\s\S]*?)<\/svg>/);
  if (!m) throw new Error("AgenticPM mark not found in footer.ts");
  const [, viewBox, inner] = m;
  const [, , w, h] = viewBox.split(/\s+/).map(Number);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" width="${w * 24}" height="${h * 24}"><g fill="#${hex}">${inner.replace(/fill="[^"]*"/g, "")}</g></svg>`;
  return { data: data(await sharp(Buffer.from(svg)).png().toBuffer()), ratio: w / h };
}

// ---------- Build ----------
async function main() {
  const pres = new pptxgen();
  pres.layout = "LAYOUT_WIDE"; // 13.333 x 7.5 in
  pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
  pres.author = "CraftArc";
  pres.company = "CraftArc";
  pres.title = "CraftArc overview";
  const C = pres.SchemeColor;
  const T = { navy: C.text1, ink: C.text2, white: C.background1, card: C.background2, blue: C.accent1, orange: C.accent2, line: C.accent3, muted: C.accent4, deep: C.accent5, tint: C.accent6 };
  const HEAD = "+mj-lt";
  const W = 13.333, M = 0.6, CW = W - 2 * M;

  const LOGO = await webpToPng(path.join(WEB, "public/brand/craftarc-logo.webp"));
  const LOGO_LIGHT = await webpToPng(path.join(WEB, "public/brand/craftarc-logo-light.webp"));
  const LOGO_RATIO = 1000 / 190;
  const ICON = {
    Define: await icon("Ruler", HEX.dk1), Assess: await icon("ClipboardCheck", HEX.dk1),
    Plan: await icon("Route", HEX.dk1), Grow: await icon("Sprout", HEX.dk1),
    why: [await icon("MessageSquareText", HEX.accent1), await icon("BrainCircuit", HEX.accent1), await icon("CircleDollarSign", HEX.accent1)],
    users: await icon("Users", HEX.accent1), pin: await icon("MapPin", HEX.accent1), shield: await icon("ShieldCheck", HEX.accent1),
  };
  const MARK = await apmMark("FFFFFF");

  // Layouts. Logo and slide number live on the layout, never on a slide.
  // Layout parts are made fresh for every layout: pptxgenjs changes option objects in place.
  const slideNumber = () => ({ x: W - M - 0.8, y: 6.98, w: 0.8, h: 0.3, fontSize: 10, color: HEX.accent4, align: "right" });
  const logoTopRight = () => ({ image: { x: W - M - 1.75, y: 0.42, w: 1.75, h: 1.75 / LOGO_RATIO, data: LOGO } });
  const titleBox = (y, h, size = 25) => ({ placeholder: { options: { name: "title", type: "title", x: M, y, w: 9.7, h, fontFace: HEAD, fontSize: size, bold: true, color: T.navy, align: "left", valign: "top", margin: 0 }, text: "" } });
  const eyebrowBox = () => ({ placeholder: { options: { name: "eyebrow", type: "body", x: M, y: 0.42, w: 9.7, h: 0.3, fontSize: 11, bold: true, color: T.blue, align: "left", valign: "top", margin: 0, bullet: false }, text: "" } });

  pres.defineSlideMaster({
    title: "CA_COVER", background: { color: "FFFFFF" },
    objects: [
      { image: { x: M, y: 0.5, w: 2.3, h: 2.3 / LOGO_RATIO, data: LOGO } },
      { placeholder: { options: { name: "title", type: "title", x: M, y: 1.85, w: 6.1, h: 1.55, fontFace: HEAD, fontSize: 40, bold: true, color: T.navy, align: "left", valign: "top", margin: 0 }, text: "" } },
      { placeholder: { options: { name: "subline", type: "body", x: M, y: 3.5, w: 6.1, h: 0.9, fontSize: 20, color: T.ink, align: "left", valign: "top", margin: 0, bullet: false }, text: "" } },
    ],
  });
  pres.defineSlideMaster({ title: "CA_TITLE", background: { color: "FFFFFF" }, objects: [logoTopRight(), titleBox(0.55, 0.9)], slideNumber: slideNumber() });
  pres.defineSlideMaster({ title: "CA_EYEBROW", background: { color: "FFFFFF" }, objects: [logoTopRight(), eyebrowBox(), titleBox(0.75, 0.9)], slideNumber: slideNumber() });
  pres.defineSlideMaster({
    title: "CA_PART", background: { color: "FFFFFF" },
    objects: [
      logoTopRight(), eyebrowBox(), titleBox(0.75, 0.5),
      { placeholder: { options: { name: "subtitle", type: "body", x: M, y: 1.27, w: 9.7, h: 0.4, fontSize: 16, color: T.ink, align: "left", valign: "top", margin: 0, bullet: false }, text: "" } },
    ],
    slideNumber: slideNumber(),
  });
  pres.defineSlideMaster({
    title: "CA_DARK", background: { color: HEX.dk1 },
    objects: [
      { image: { x: M, y: 0.6, w: 2.6, h: 2.6 / LOGO_RATIO, data: LOGO_LIGHT } },
      { placeholder: { options: { name: "title", type: "title", x: M, y: 2.0, w: 11.5, h: 0.9, fontFace: HEAD, fontSize: 40, bold: true, color: "FFFFFF", align: "left", valign: "top", margin: 0 }, text: "" } },
    ],
  });

  // Small builders. Fresh option objects every call (pptxgenjs mutates them).
  const card = (s, x, y, w, h, name, fill = T.card) =>
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.12, fill: { color: fill }, line: { color: T.line, width: 1 }, objectName: name });
  const numberCircle = (s, x, y, d, n, size, name) =>
    s.addText(String(n), { x, y, w: d, h: d, shape: pres.shapes.OVAL, fill: { color: T.orange }, line: { color: T.orange, width: 0 }, color: T.navy, bold: true, fontSize: size, align: "center", valign: "middle", margin: 0, isTextBox: true, objectName: name });
  const chip = (s, text, x, y, w, h, opts = {}) =>
    s.addText(text, { x, y, w, h, shape: pres.shapes.ROUNDED_RECTANGLE, rectRadius: 0.06, fill: { color: opts.fill || T.white }, line: { color: opts.line || T.line, width: 1, dashType: opts.dash ? "dash" : "solid" }, color: opts.color || T.muted, bold: opts.bold !== false, fontSize: opts.size || 9, align: "center", valign: "middle", margin: 0, isTextBox: true, objectName: opts.name || `chip ${text}` });
  const framedImage = (s, file, x, y, w, h, name) => {
    s.addShape(pres.shapes.RECTANGLE, { x: x - 0.02, y: y - 0.02, w: w + 0.04, h: h + 0.04, fill: { color: T.white }, line: { color: T.line, width: 1 }, shadow: { type: "outer", color: "0F172A", opacity: 0.12, blur: 10, offset: 3, angle: 90 }, objectName: `${name} frame` });
    s.addImage({ path: file, x, y, w, h, altText: name, objectName: name });
    chip(s, "Illustrative Sample Data", x + w - 1.9, y - 0.42, 1.9, 0.3, { name: `${name} sample badge`, color: T.ink });
  };
  const notes = (...lines) => lines.flat().filter(Boolean).join("\n\n");

  // 1. Hero (cover)
  pres.addSection({ title: "Hero" });
  {
    const s = pres.addSlide({ masterName: "CA_COVER", sectionTitle: "Hero" });
    chip(s, HERO.security, M, 1.3, 1.55, 0.36, { fill: T.tint, line: T.tint, color: T.blue, size: 11, name: "security label" });
    const [before, after] = BRIDGE.headline.split(BRIDGE.highlight);
    // "Bridge your" on its own line, so the highlighted phrase stays whole in Century Gothic's width.
    s.addText([{ text: before.trim(), options: { breakLine: true } }, { text: BRIDGE.highlight, options: { color: T.blue } }, { text: after }], { placeholder: "title" });
    const re = new RegExp(`(${BRIDGE.emphasis.join("|")})`);
    s.addText(BRIDGE.bridge.split(re).filter(Boolean).map((t) => ({ text: t, options: BRIDGE.emphasis.includes(t) ? { bold: true, color: T.navy } : {} })), { placeholder: "subline" });
    framedImage(s, A("frames", "cover-assess-1.jpg"), 7.05, 1.3, 5.683, 5.683 * 9 / 16, "Sample screen: a self-assessment with the CraftArc Agent");
    const cw = (CW - 3 * 0.25) / 4, cy = 4.9, ch = 1.85;
    PARTS.forEach((p, i) => {
      const x = M + i * (cw + 0.25);
      card(s, x, cy, cw, ch, `part ${p.name}`, T.white);
      numberCircle(s, x + 0.22, cy + 0.22, 0.44, i + 1, 14, `part ${p.name} number`);
      s.addText(p.name, { x: x + 0.8, y: cy + 0.22, w: cw - 1.4, h: 0.44, fontFace: HEAD, fontSize: 18, bold: true, color: T.navy, valign: "middle", margin: 0, isTextBox: true, objectName: `part ${p.name} name` });
      s.addImage({ data: ICON[p.name], x: x + cw - 0.56, y: cy + 0.28, w: 0.32, h: 0.32, altText: `${p.name} icon`, objectName: `part ${p.name} icon` });
      s.addText(p.line, { x: x + 0.22, y: cy + 0.82, w: cw - 0.44, h: 0.9, fontSize: 12.5, color: T.ink, valign: "top", margin: 0, isTextBox: true, objectName: `part ${p.name} line` });
    });
    s.addNotes(notes(
      "Hero, as on the website (craftarc.ai). The page runs a headline test with three versions.",
      `Version shown first (bridge): ${BRIDGE.headline}. ${BRIDGE.bridge}.`,
      `Second version (board, from the final copy): ${BOARD.headline} ${BOARD.bridge}`,
      `Third version (develop, Dash, 11 Dec 2026): ${DEVELOP.headline}. ${DEVELOP.bridge}.`,
      `Security label: ${HERO.security}.`,
      PARTS.map((p, i) => `${i + 1}. ${p.name}: ${p.line}`).join("\n"),
      `Call to action on the site: ${CTA.primary}. The hero film plays in the video slot, with ${CTA.watch} as its play button.`,
    ));
  }

  // 2. Why now
  pres.addSection({ title: WHY_NOW.title });
  {
    const s = pres.addSlide({ masterName: "CA_TITLE", sectionTitle: WHY_NOW.title });
    s.addText(WHY_NOW.title, { placeholder: "title" });
    const cw = (CW - 2 * 0.3) / 3, cy = 1.75, ch = 5.0;
    WHY_NOW.items.forEach((it, i) => {
      const x = M + i * (cw + 0.3);
      card(s, x, cy, cw, ch, `why now ${i + 1}`);
      numberCircle(s, x + 0.3, cy + 0.3, 0.52, String(i + 1).padStart(2, "0"), 13, `why now ${i + 1} number`);
      s.addShape(pres.shapes.OVAL, { x: x + cw - 0.82, y: cy + 0.3, w: 0.52, h: 0.52, fill: { color: T.tint }, line: { color: T.tint, width: 0 }, objectName: `why now ${i + 1} icon circle` });
      s.addImage({ data: ICON.why[i], x: x + cw - 0.71, y: cy + 0.41, w: 0.3, h: 0.3, altText: ["Speech bubble icon", "AI icon", "Cost icon"][i], objectName: `why now ${i + 1} icon` });
      s.addText(it.lead, { x: x + 0.3, y: cy + 1.1, w: cw - 0.6, h: 0.8, fontFace: HEAD, fontSize: 17, bold: true, color: T.navy, valign: "top", margin: 0, isTextBox: true, objectName: `why now ${i + 1} lead` });
      s.addText(it.body, { x: x + 0.3, y: cy + 1.95, w: cw - 0.6, h: 2.45, fontSize: 14, color: T.ink, valign: "top", margin: 0, lineSpacingMultiple: 1.1, isTextBox: true, objectName: `why now ${i + 1} body` });
      if (it.verify) chip(s, it.verify.badge, x + 0.3, cy + ch - 0.5, cw - 0.6, 0.3, { dash: true, name: "verify badge" });
    });
    s.addNotes(notes(
      WHY_NOW.items.map((it, i) => `${i + 1}. ${it.lead} ${it.body}`),
      "To verify before this deck goes out: the ON Partners figure (94%) is not yet checked at source. The website hides it from visitors until it is.",
    ));
  }

  // 3. What makes us distinctive (Professional Services, the locked tab)
  pres.addSection({ title: DISTINCTIVE.title });
  {
    const s = pres.addSlide({ masterName: "CA_TITLE", sectionTitle: DISTINCTIVE.title });
    s.addText(DISTINCTIVE.title, { placeholder: "title" });
    chip(s, PS.name, M, 1.38, 2.1, 0.34, { fill: T.navy, line: T.navy, color: T.white, size: 11, name: "tab" });
    s.addText([{ text: "Pain", options: { color: T.muted } }, { text: "     " }, { text: "Solution", options: { bold: true, color: T.navy } }], { x: M + 2.35, y: 1.38, w: 3, h: 0.34, fontSize: 11, valign: "middle", margin: 0, isTextBox: true, objectName: "legend" });
    const cw = (CW - 3 * 0.22) / 4, cy = 1.9, ch = 4.98;
    PS.boxes.forEach((b, i) => {
      const x = M + i * (cw + 0.22);
      card(s, x, cy, cw, ch, `outcome ${i + 1}`);
      numberCircle(s, x + 0.2, cy + 0.2, 0.42, i + 1, 13, `outcome ${i + 1} number`);
      s.addText("Outcome", { x: x + 0.72, y: cy + 0.2, w: 1.5, h: 0.42, fontSize: 10, bold: true, color: T.muted, valign: "middle", margin: 0, isTextBox: true, objectName: `outcome ${i + 1} label` });
      s.addText(b.outcome.replace(/\.$/, ""), { x: x + 0.2, y: cy + 0.75, w: cw - 0.4, h: 1.1, fontFace: HEAD, fontSize: 13, bold: true, color: T.navy, valign: "top", margin: 0, isTextBox: true, objectName: `outcome ${i + 1} text` });
      s.addShape(pres.shapes.LINE, { x: x + 0.2, y: cy + 1.9, w: cw - 0.4, h: 0, line: { color: T.line, width: 1 }, objectName: `outcome ${i + 1} rule` });
      const runs = [];
      b.pairs.forEach((p, j) => {
        const last = j === b.pairs.length - 1;
        runs.push({ text: firstSentences(p.pain)[0], options: { color: T.muted, breakLine: true } });
        runs.push({ text: firstSentences(p.solution)[0], options: { bold: true, color: T.navy, breakLine: !last, paraSpaceAfter: last ? 0 : 8 } });
      });
      s.addText(runs, { x: x + 0.2, y: cy + 2.02, w: cw - 0.4, h: ch - 2.14, fontSize: 10.5, valign: "top", margin: 0, paraSpaceAfter: 3, isTextBox: true, objectName: `outcome ${i + 1} pairs` });
    });
    s.addNotes(notes(
      `${PS.name}: every pain and its full solution, under each outcome. The slide shows each pain's and each solution's first sentence.`,
      PS.boxes.map((b, i) => [`Outcome ${i + 1}: ${b.outcome.replace(/\.$/, "")}`, ...b.pairs.map((p) => `Pain: ${p.pain}\nSolution: ${p.solution}`)].join("\n")),
      `Other tabs on the website: ${DISTINCTIVE.tabs.filter((t) => t !== PS).map((t) => t.name).join(", ")}. They are drafts awaiting Dash's approval, so this deck leaves them out.`,
    ));
  }

  // 4. Proof
  pres.addSection({ title: PROOF.title });
  {
    const s = pres.addSlide({ masterName: "CA_TITLE", sectionTitle: PROOF.title });
    s.addText(PROOF.title, { placeholder: "title" });
    const cw = (CW - 2 * 0.3) / 3;
    PROOF.metrics.forEach((m, i) => {
      const x = M + i * (cw + 0.3);
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: 1.55, w: cw, h: 1.05, rectRadius: 0.12, fill: { color: T.tint }, line: { color: T.tint, width: 0 }, objectName: `metric ${i + 1} card` });
      s.addText(m.value, { x: x + 0.25, y: 1.62, w: cw - 0.5, h: 0.6, fontFace: HEAD, fontSize: 30, bold: true, color: T.navy, valign: "middle", margin: 0, isTextBox: true, objectName: `metric ${i + 1} value` });
      s.addText(m.label, { x: x + 0.25, y: 2.2, w: cw - 0.5, h: 0.3, fontSize: 12, color: T.muted, valign: "top", margin: 0, isTextBox: true, objectName: `metric ${i + 1} label` });
    });
    const stories = [
      [PROOF.context.lead, [{ text: PROOF.context.body }]],
      [PROOF.tried.lead, [{ text: PROOF.tried.body }]],
      [PROOF.commitment.lead, [{ text: `${PROOF.commitment.headline} `, options: { bold: true, color: T.navy } }, { text: PROOF.commitment.body }]],
    ];
    stories.forEach(([lead, runs], i) => {
      const x = M + i * (cw + 0.3);
      s.addText(lead, { x, y: 2.85, w: cw, h: 0.32, fontFace: HEAD, fontSize: 14, bold: true, color: T.navy, valign: "top", margin: 0, isTextBox: true, objectName: `story ${i + 1} lead` });
      s.addText(runs, { x, y: 3.22, w: cw, h: 1.95, fontSize: 11.5, color: T.ink, valign: "top", margin: 0, isTextBox: true, objectName: `story ${i + 1} body` });
    });
    s.addText(PROOF.experience.lead, { x: M, y: 5.3, w: 6, h: 0.32, fontFace: HEAD, fontSize: 14, bold: true, color: T.navy, valign: "top", margin: 0, isTextBox: true, objectName: "experience lead" });
    const n = PROOF.experience.headers.length, ew = (CW - (n - 1) * 0.14) / n, ey = 5.72, eh = 1.1;
    PROOF.experience.headers.forEach((h, i) => {
      const x = M + i * (ew + 0.14), last = i === n - 1;
      card(s, x, ey, ew, eh, `experience ${i + 1}`, last ? T.tint : T.card);
      if (last) s.addShape(pres.shapes.OVAL, { x: x + 0.17, y: ey + 0.2, w: 0.14, h: 0.14, fill: { color: T.blue }, line: { color: T.blue, width: 0 }, objectName: "live dot" });
      else numberCircle(s, x + 0.12, ey + 0.12, 0.3, i + 1, 10, `experience ${i + 1} number`);
      s.addText(h, { x: x + 0.12, y: ey + 0.48, w: ew - 0.24, h: eh - 0.56, fontSize: 10.5, bold: true, color: T.navy, valign: "top", margin: 0, isTextBox: true, objectName: `experience ${i + 1} header` });
    });
    s.addNotes(notes(
      PROOF.metrics.map((m) => `${m.value} (${m.label})`).join("\n"),
      `${PROOF.context.lead} ${PROOF.context.body}`,
      `${PROOF.tried.lead} ${PROOF.tried.body}`,
      `${PROOF.commitment.lead} ${PROOF.commitment.headline} ${PROOF.commitment.body}`,
      `${PROOF.experience.lead}\n${PROOF.experience.headers.map((h, i) => `${i + 1}. ${h}: ${PROOF.experience.points[i]}`).join("\n")}`,
      "The client is never named. Add no other result or figure without the client's approval.",
    ));
  }

  // 5 to 8. How it works, one slide per part
  pres.addSection({ title: HOW.title });
  HOW.parts.forEach((p, pi) => {
    const s = pres.addSlide({ masterName: "CA_PART", sectionTitle: HOW.title });
    s.addText(`${HOW.title} · ${String(pi + 1).padStart(2, "0")}`, { placeholder: "eyebrow" });
    s.addText(p.name, { placeholder: "title" });
    s.addText(p.line, { placeholder: "subtitle" });
    const [frame, shown] = PART_FRAME[p.name];
    const top = 1.95, area = 4.65, rowH = area / p.steps.length;
    p.steps.forEach((st, i) => {
      const y = top + i * rowH;
      if (i + 1 === shown) s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: M - 0.1, y: y - 0.1, w: 5.0, h: rowH - 0.04, rectRadius: 0.1, fill: { color: T.tint }, line: { color: T.tint, width: 0 }, objectName: "shown step" });
      numberCircle(s, M, y, 0.36, i + 1, 11, `step ${i + 1} number`);
      s.addText(st.title, { x: M + 0.52, y: y - 0.02, w: 4.28, h: rowH - 0.14, fontSize: 13.5, bold: true, color: T.navy, valign: "top", margin: 0, isTextBox: true, objectName: `step ${i + 1} title` });
    });
    const iw = 6.883, ih = iw * 9 / 16, ix = W - M - iw;
    framedImage(s, A("frames", frame), ix, top, iw, ih, `Sample screen: ${p.name} step ${shown}`);
    s.addText(`Step ${shown} of ${p.steps.length} · ${p.steps[shown - 1].title}`, { x: ix, y: top + ih + 0.12, w: iw, h: 0.32, fontSize: 11, color: T.muted, valign: "top", margin: 0, isTextBox: true, objectName: "caption" });
    HOW.parts.forEach((q, qi) => {
      const on = qi === pi;
      chip(s, `${String(qi + 1).padStart(2, "0")} ${q.name}`, M + qi * 1.33, 6.9, 1.25, 0.32, { fill: on ? T.navy : T.white, line: on ? T.navy : T.line, color: on ? T.white : T.muted, size: 10, name: `part tab ${q.name}` });
    });
    s.addNotes(notes(
      `${p.name}: ${p.line}`,
      p.steps.map((st, i) => `Step ${i + 1}. ${st.title} ${st.body}`),
      `The picture is a still from the step ${shown} film on the website (illustrative sample data). Every step has its own film there.`,
    ));
  });

  // 9. Trust
  pres.addSection({ title: TRUST.title });
  {
    const s = pres.addSlide({ masterName: "CA_EYEBROW", sectionTitle: TRUST.title });
    s.addText(TRUST.title, { placeholder: "eyebrow" });
    s.addText(TRUST.headline, { placeholder: "title" });
    const cw = (CW - 0.2) / 2, top = 1.75, gap = 0.14, ch = (6.85 - top - 3 * gap) / 4;
    TRUST.qa.forEach((qa, i) => {
      const x = M + (i % 2) * (cw + 0.2), y = top + Math.floor(i / 2) * (ch + gap);
      card(s, x, y, cw, ch, `question ${i + 1}`);
      // Century Gothic runs wide (about 0.108 in a character at 13pt): a question that cannot fit one line gets two.
      const qw = cw - (qa.confirm ? 1.4 : 0.44), twoLines = qa.q.length * 0.108 > qw, qh = twoLines ? 0.5 : 0.28;
      s.addText(qa.q, { x: x + 0.22, y: y + 0.13, w: qw, h: qh, fontFace: HEAD, fontSize: 13, bold: true, color: T.navy, valign: "top", margin: 0, isTextBox: true, objectName: `question ${i + 1} text` });
      if (qa.confirm) chip(s, "Confirm", x + cw - 1.1, y + 0.14, 0.88, 0.26, { dash: true, name: `question ${i + 1} confirm badge` });
      const [lead, next] = firstSentences(qa.a, 2), ay = y + 0.2 + qh;
      s.addText([{ text: lead, options: { bold: true } }, ...(next ? [{ text: ` ${next}` }] : [])], { x: x + 0.22, y: ay, w: cw - 0.44, h: y + ch - 0.08 - ay, fontSize: 11, color: T.ink, valign: "top", margin: 0, isTextBox: true, objectName: `question ${i + 1} answer` });
    });
    s.addNotes(notes(
      `${TRUST.title}. ${TRUST.headline} The slide shows each answer's first two sentences. The full answers:`,
      TRUST.qa.map((qa) => `${qa.q}\n${qa.a}${qa.confirm ? `\n(${qa.confirm})` : ""}`),
    ));
  }

  // 10. Founder (AgenticPM deck, page 32)
  pres.addSection({ title: "Team" });
  {
    const s = pres.addSlide({ masterName: "CA_TITLE", sectionTitle: "Team" });
    s.addText("Founder", { placeholder: "title" });
    s.addImage({ data: await roundedPhoto(A("team", "dash.jpg")), x: M, y: 1.75, w: 3.3, h: 3.3, altText: "Photo of Dash", objectName: "founder photo" });
    s.addText(FOUNDER.name, { x: M, y: 5.2, w: 3.3, h: 0.42, fontFace: HEAD, fontSize: 18, bold: true, color: T.navy, align: "center", valign: "middle", margin: 0, isTextBox: true, objectName: "founder name" });
    const bx = M + 3.3 + 0.45, bw = W - M - bx;
    card(s, bx, 1.75, bw, 5.0, "founder bio card");
    s.addText(FOUNDER.bio.map((t, i) => ({ text: t, options: { breakLine: i < FOUNDER.bio.length - 1 } })), { x: bx + 0.35, y: 2.05, w: bw - 0.7, h: 4.45, fontSize: 14, color: T.ink, valign: "top", margin: 0, paraSpaceAfter: 10, isTextBox: true, objectName: "founder bio" });
    s.addNotes(notes("From the AgenticPM deck (18 Aug 2026), page 32, About Founder.", FOUNDER.bio));
  }

  // 11. Team (AgenticPM deck, page 5)
  {
    const s = pres.addSlide({ masterName: "CA_EYEBROW", sectionTitle: "Team" });
    s.addText(FAMILY, { placeholder: "eyebrow" });
    s.addText("Team", { placeholder: "title" });
    const lw = 3.9, top = 1.75;
    card(s, M, top, lw, 2.85, "team model card");
    s.addImage({ data: ICON.users, x: M + 0.25, y: top + 0.24, w: 0.3, h: 0.3, altText: "Team icon", objectName: "team model icon" });
    s.addText(TEAM_MODEL.title, { x: M + 0.65, y: top + 0.2, w: lw - 0.9, h: 0.38, fontFace: HEAD, fontSize: 15, bold: true, color: T.navy, valign: "middle", margin: 0, isTextBox: true, objectName: "team model title" });
    const modelRuns = [{ text: TEAM_MODEL.model, options: { bold: true, italic: true, color: T.blue, breakLine: true, paraSpaceAfter: 8 } }];
    TEAM_MODEL.blocks.forEach(([h, t], i) => {
      modelRuns.push({ text: h, options: { bold: true, color: T.navy, breakLine: true } });
      modelRuns.push({ text: t, options: { breakLine: i < TEAM_MODEL.blocks.length - 1, paraSpaceAfter: 8 } });
    });
    s.addText(modelRuns, { x: M + 0.25, y: top + 0.72, w: lw - 0.5, h: 2.0, fontSize: 12, color: T.ink, valign: "top", margin: 0, isTextBox: true, objectName: "team model text" });
    const gy = top + 2.85 + 0.2;
    card(s, M, gy, lw, 6.85 - gy, "geography card");
    s.addImage({ data: ICON.pin, x: M + 0.25, y: gy + 0.24, w: 0.3, h: 0.3, altText: "Map pin icon", objectName: "geography icon" });
    s.addText(GEOGRAPHY.title, { x: M + 0.65, y: gy + 0.2, w: lw - 0.9, h: 0.38, fontFace: HEAD, fontSize: 15, bold: true, color: T.navy, valign: "middle", margin: 0, isTextBox: true, objectName: "geography title" });
    s.addText(GEOGRAPHY.lines.map((t, i) => ({ text: t, options: { breakLine: i < GEOGRAPHY.lines.length - 1 } })), { x: M + 0.25, y: gy + 0.72, w: lw - 0.5, h: 6.85 - gy - 0.9, fontSize: 13, color: T.ink, valign: "top", margin: 0, paraSpaceAfter: 8, isTextBox: true, objectName: "geography text" });
    const rx = M + lw + 0.3, rw = W - M - rx;
    s.addText(TEAM_LEAD, { x: rx, y: top, w: rw, h: 0.55, fontFace: HEAD, fontSize: 14, bold: true, color: T.navy, valign: "top", margin: 0, isTextBox: true, objectName: "profiles lead" });
    const pw = (rw - 2 * 0.2) / 3, py = top + 0.7, ph = (6.85 - py - 0.18) / 2;
    for (const [i, [file, name, role, text]] of PROFILES.entries()) {
      const x = rx + (i % 3) * (pw + 0.2), y = py + Math.floor(i / 3) * (ph + 0.18);
      card(s, x, y, pw, ph, `profile ${name}`);
      s.addImage({ data: await circlePhoto(A("team", `${file}.jpg`)), x: x + 0.16, y: y + 0.18, w: 0.7, h: 0.7, altText: `Photo of ${name}`, objectName: `profile ${name} photo` });
      s.addText([{ text: name, options: { bold: true, color: T.navy, fontSize: 12.5, breakLine: true } }, { text: role, options: { color: T.muted, fontSize: 10 } }], { x: x + 0.98, y: y + 0.1, w: pw - 1.1, h: 0.86, valign: "middle", margin: 0, isTextBox: true, objectName: `profile ${name} name` });
      s.addText(text, { x: x + 0.16, y: y + 1.06, w: pw - 0.32, h: ph - 1.16, fontSize: 10.5, color: T.ink, valign: "top", margin: 0, isTextBox: true, objectName: `profile ${name} text` });
    }
    s.addNotes(notes("From the AgenticPM deck (18 Aug 2026), page 5, About Agentic Private Markets Team.", `${TEAM_MODEL.title}: ${TEAM_MODEL.model}.`, TEAM_MODEL.blocks.map(([h, t]) => `${h}: ${t}`), GEOGRAPHY.lines.join(" "), TEAM_LEAD, PROFILES.map(([, n, r, t]) => `${n}, ${r}. ${t}`)));
  }

  // 12. Close
  pres.addSection({ title: "Close" });
  {
    const s = pres.addSlide({ masterName: "CA_DARK", sectionTitle: "Close" });
    const [before, after] = BRIDGE.headline.split(BRIDGE.highlight);
    s.addText([{ text: before }, { text: BRIDGE.highlight, options: { color: ON_NAVY.highlight } }, { text: after }], { placeholder: "title" });
    const re = new RegExp(`(${BRIDGE.emphasis.join("|")})`);
    s.addText(BRIDGE.bridge.split(re).filter(Boolean).map((t) => ({ text: t, options: BRIDGE.emphasis.includes(t) ? { bold: true, color: "FFFFFF" } : {} })), { x: M, y: 3.0, w: 11, h: 0.5, fontSize: 20, color: ON_NAVY.text, valign: "top", margin: 0, isTextBox: true, objectName: "subline" });
    s.addText(CTA.primary, { x: M, y: 4.05, w: 3.9, h: 0.68, shape: pres.shapes.ROUNDED_RECTANGLE, rectRadius: 0.1, fill: { color: T.blue }, line: { color: T.blue, width: 0 }, color: "FFFFFF", bold: true, fontSize: 18, align: "center", valign: "middle", margin: 0, isTextBox: true, objectName: "call to action" });
    s.addText(LEAD_EMAIL, { x: M, y: 4.9, w: 6, h: 0.4, fontSize: 16, color: ON_NAVY.text, valign: "top", margin: 0, isTextBox: true, objectName: "email" });
    const mh = 0.3, mw = mh * MARK.ratio;
    s.addImage({ data: MARK.data, x: M, y: 6.6, w: mw, h: mh, altText: "AgenticPM mark", objectName: "AgenticPM mark" });
    s.addText(FAMILY, { x: M + mw + 0.15, y: 6.6, w: 5, h: mh, fontSize: 12, color: ON_NAVY.text, valign: "middle", margin: 0, isTextBox: true, objectName: "family" });
    s.addNotes(notes(`${CTA.primary}. Every request goes to ${LEAD_EMAIL}.`));
  }

  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  console.log(`Wrote ${path.relative(ROOT, OUT)} (${pres.slides.length} slides)`);
}

main().catch((e) => { console.error(e); process.exit(1); });
