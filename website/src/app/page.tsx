import { BriefingProvider } from "@/components/BriefingModal";
import Navbar from "@/components/Navbar";
import HomeMain from "@/components/HomeMain";
import Footer from "@/components/Footer";

/** The single page: the navbar, the final copy's six sections, then the footer (unchanged). */
export default function Home() {
  return (
    <BriefingProvider>
      <a className="skip" href="#main">Skip to content</a>
      <Navbar />
      <HomeMain />
      <Footer />
    </BriefingProvider>
  );
}
