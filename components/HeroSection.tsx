import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ChevronDown } from "lucide-react";

export default function HeroSection() {
  return (
    <section className="hero2">
      <div className="hero2-media" aria-hidden>
        <Image src="/empowerment.jpg" alt="" fill priority quality={90} sizes="100vw" className="hero2-img" />
      </div>
      <div className="hero2-overlay" aria-hidden />

      <div className="container hero2-inner hero-content">
        <p className="hero2-eyebrow">Community · Opportunity · Impact</p>

        <h1 className="hero2-title">
          <span className="gradient-text">Liftaura</span> Initiative
        </h1>

        <p className="hero2-tagline">
          Big dreams start small. We help them rise<span className="hero2-stop">.</span>
        </p>

        <p className="hero2-lead">
          A community-driven platform lifting people through scholarships, healthcare careers,
          business support and community projects.
        </p>

        <div className="hero2-ctas">
          <Link href="/apply" className="btn btn-gold btn-lg">
            Apply for support <ArrowRight size={16} />
          </Link>
          <Link href="/#about-us" className="btn btn-glass btn-lg">
            Learn about us
          </Link>
        </div>
      </div>

      <a href="#about" className="hero2-scroll" aria-label="Scroll to content">
        <ChevronDown size={18} />
      </a>
    </section>
  );
}
