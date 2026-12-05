import { CTA, NAV } from "@/content/copy";
import { BriefingButton } from "./BriefingModal";

export default function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-[#e4e9f2] bg-[#f7f9fc]/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center gap-6 px-5 sm:px-8">
        <a href="#top" className="flex shrink-0 items-center gap-3" aria-label="CraftArc home">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/assets/img/logo-mark.svg" alt="" width={32} height={32} />
          {/* Light agentic theme (5 Dec 2026): the wordmark in navy Space Grotesk, as in the design. */}
          <span className="hidden font-display text-[18px] font-bold tracking-[0.14em] text-ink sm:inline">CRAFT ARC</span>
        </a>
        <nav aria-label="Main" className="mx-auto hidden items-center gap-0.5 lg:flex">
          {NAV.map((n) => (
            <a key={n.href} href={n.href} className="whitespace-nowrap rounded-lg px-3 py-2.5 text-[15px] font-medium text-[#3b4866] transition hover:bg-white hover:text-ink">{n.label}</a>
          ))}
        </nav>
        <BriefingButton from="header" className="ml-auto h-11 shrink-0 px-5 text-[15px] lg:ml-0">{CTA.primary}</BriefingButton>
      </div>
    </header>
  );
}
