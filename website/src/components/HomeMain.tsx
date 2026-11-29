import HeroSection from "./sections/HeroSection";
import WhyNowSection from "./sections/WhyNowSection";
import DistinctiveSection from "./sections/DistinctiveSection";
import ProofSection from "./sections/ProofSection";
import HowItWorksSection from "./sections/HowItWorksSection";
import TrustSection from "./sections/TrustSection";

/** The page body: the final copy's six sections, in its order. Shared by the site (app/page.tsx) and the
 *  preview website (preview/entry.tsx), so the two cannot drift apart. */
export default function HomeMain() {
  return (
    <main id="main">
      <HeroSection />
      <WhyNowSection />
      <DistinctiveSection />
      <ProofSection />
      <HowItWorksSection />
      <TrustSection />
    </main>
  );
}
