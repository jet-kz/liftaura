import HeroSection from "@/components/HeroSection";
import IntroSection from "@/components/IntroSection";
import SupportCategoriesSection from "@/components/SupportCategoriesSection";
import ProcessSection from "@/components/ProcessSection";
import ApplySection from "@/components/ApplySection";
import TransparencySection from "@/components/TransparencySection";
import AboutUsSection from "@/components/AboutUsSection";

export default function Home() {
  return (
    <>
      <HeroSection />
      <IntroSection />
      <SupportCategoriesSection />
      <AboutUsSection />
      <ProcessSection />
      <ApplySection />
      <TransparencySection />
    </>
  );
}
