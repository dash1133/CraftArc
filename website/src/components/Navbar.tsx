import { CTA, NAV } from "@/content/copy";
import { BriefingButton } from "./BriefingModal";
import { CRAFTARC_LOGO } from "./kit/brand";

export default function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-[#e4e9f2] bg-[#f7f9fc]/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center gap-6 px-5 sm:px-8 lg:gap-4 xl:gap-6">
        <a href="#top" className="flex shrink-0 items-center" aria-label="CraftArc home">
          {/* Issue 033 (Jason's review, comment 1): the CraftArc logo Dash sent (docs/brand/CraftArc_Logo.webp), the same
              logo as on every app screen in the films, in place of the mark and the typed wordmark. */}
          {/* On a phone only the logo's blue square shows (the frame crops the image), so the button keeps its room. */}
          <span className="block w-[34px] overflow-hidden rounded-[8px] sm:w-auto sm:rounded-none">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={CRAFTARC_LOGO} alt="CraftArc" width={200} height={38} className="block h-[34px] w-auto max-w-none sm:h-[38px]" />
          </span>
        </a>
        {/* Issue 036: at 1024px the logo, the five links and the button were 15px wider than the screen, so the links
            and gaps are a little tighter until 1280px. */}
        <nav aria-label="Main" className="mx-auto hidden items-center gap-0.5 lg:flex">
          {NAV.map((n) => (
            <a key={n.href} href={n.href} className="whitespace-nowrap rounded-lg px-2 py-2.5 text-[15px] xl:px-3 font-medium text-[#3b4866] transition hover:bg-white hover:text-ink">{n.label}</a>
          ))}
        </nav>
        <BriefingButton from="header" variant="brand" className="ml-auto h-11 shrink-0 px-5 text-[15px] lg:ml-0">{CTA.primary}</BriefingButton>
      </div>
    </header>
  );
}
