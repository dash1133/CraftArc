import { FOOTER_HTML } from "@/content/footer";

/** The footer, rendered from its markup in src/content/footer.ts (Dash lifted the footer lock on 10 Dec 2026). */
export default function Footer() {
  return <div className="contents" dangerouslySetInnerHTML={{ __html: FOOTER_HTML }} />;
}
