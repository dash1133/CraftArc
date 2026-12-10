// The preview build: the same page components, copy and styles as the live site, rendered in the browser
// into one self-contained HTML file for a claude.ai Artifact (scripts/build_preview.mjs). Uses the same page body
// as src/app/page.tsx (HomeMain), so the two cannot drift apart.
import { createRoot } from "react-dom/client";
import { BriefingProvider } from "@/components/BriefingModal";
import Navbar from "@/components/Navbar";
import HomeMain from "@/components/HomeMain";
import { FOOTER_HTML } from "@/content/footer";
import { HERO_TEST_SCRIPT } from "@/lib/heroTest";

// The headline test picks this visitor's version before the page renders, as the live site's <head> script does.
const heroTest = document.createElement("script");
heroTest.textContent = HERO_TEST_SCRIPT;
document.head.appendChild(heroTest);

// The footer is the live footer. Only its links to other pages are pointed at the matching part of
// this single page, because the preview has no other pages.
const PREVIEW_FOOTER = FOOTER_HTML
  .replace(/href="index\.html#/g, 'href="#')
  .replace(/href="about\.html"/g, 'href="#setup"')
  .replace(/href="book-a-demo\.html"/g, 'href="#top"')
  .replace(/href="private-equity\.html#video"/g, 'href="#video"');

function Preview() {
  return (
    <BriefingProvider>
      <a className="skip" href="#main">Skip to content</a>
      <Navbar />
      <HomeMain />
      <div className="contents" dangerouslySetInnerHTML={{ __html: PREVIEW_FOOTER }} />
    </BriefingProvider>
  );
}

createRoot(document.getElementById("craftarc-root")!).render(<Preview />);
