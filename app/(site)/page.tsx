import HeroSection from "@/components/HeroSection";
import IntroSection from "@/components/IntroSection";
import SupportCategoriesSection from "@/components/SupportCategoriesSection";
import ProcessSection from "@/components/ProcessSection";
import ApplySection from "@/components/ApplySection";
import TransparencySection from "@/components/TransparencySection";
import FounderSection from "@/components/FounderSection";
import DonateSection from "@/components/DonateSection";

export default function Home() {
  return (
    <>
      <HeroSection />
      <IntroSection />
      <SupportCategoriesSection />
      <FounderSection />
      <ProcessSection />
      <ApplySection />
      <TransparencySection />
      <DonateSection />
    </>
  );
}
