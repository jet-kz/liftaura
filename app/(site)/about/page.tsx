import AboutHeroSection from "@/components/AboutHeroSection";
import AboutMissionSection from "@/components/AboutMissionSection";
import AboutValuesSection from "@/components/AboutValuesSection";
import AboutVisionSection from "@/components/AboutVisionSection";
import CTASection from "@/components/CTASection";

export const metadata = {
  title: "About Us | Liftaura Initiative",
  description: "Learn about Liftaura Initiative — a community-driven platform creating opportunities through collective support, merit-based selection, and full transparency.",
};

export default function AboutPage() {
  return (
    <>
      <AboutHeroSection />
      <AboutMissionSection />
      <AboutValuesSection />
      <AboutVisionSection />
      <CTASection />
    </>
  );
}
