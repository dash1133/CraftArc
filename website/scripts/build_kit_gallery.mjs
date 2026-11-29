// Builds the visual kit's review gallery: one self-contained HTML page for a claude.ai Artifact.
// Run: node scripts/build_kit_gallery.mjs   Writes kit-gallery/dist/CraftArc_Step_Images.html (not committed).
import { build } from "esbuild";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const SITE = join(dirname(fileURLToPath(import.meta.url)), "..");
const DIST = join(SITE, "kit-gallery", "dist");
const result = await build({
  entryPoints: [join(SITE, "kit-gallery", "entry.tsx")],
  bundle: true, write: false, minify: true, format: "iife", target: "es2020", jsx: "automatic",
  outdir: DIST, loader: { ".css": "css" },
  define: { "process.env.NODE_ENV": '"production"' },
  alias: { "@": join(SITE, "src") },
  logLevel: "error",
});
const js = result.outputFiles.find((f) => f.path.endsWith(".js")).text.replaceAll("</script", "<\\/script");
const css = result.outputFiles.filter((f) => f.path.endsWith(".css")).map((f) => f.text).join("\n");
const html = `<title>CraftArc Step Images</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Jost:wght@500;600&display=swap">
<style>${css}</style>
<div id="kit-root"></div>
<script>${js}</script>
`;
mkdirSync(DIST, { recursive: true });
const file = join(DIST, "CraftArc_Step_Images.html");
writeFileSync(file, html);
console.log(`kit gallery: wrote ${file} (${(html.length / 1024).toFixed(0)} KB)`);
