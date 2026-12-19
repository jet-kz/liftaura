import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import Lifted from "./Lifted";

export default function HeroSection() {
  return (
    <section className="hero2" aria-labelledby="hero-title">
      <div className="hero2-media" aria-hidden>
        <Image src="/empowerment.jpg" alt="" fill priority quality={90} sizes="100vw" className="hero2-img" />
      </div>
      <div className="hero2-overlay" aria-hidden />

      <div className="container hero2-inner">
        <h1 id="hero-title" className="hero2-title">Liftaura Initiative</h1>

        <p className="hero2-tagline">
          Big dreams start small. We help them <Lifted>rise</Lifted>.
        </p>

        <p className="hero2-lead">
          We fund scholarships, healthcare careers, small businesses and community projects, and we choose who
          receives support on merit.
        </p>

        <div className="hero2-ctas">
          <Link href="/apply" className="hero2-cta">
            Apply for support <ArrowRight size={18} aria-hidden />
          </Link>
          <Link href="/#process" className="hero2-link">
            How selection works
          </Link>
        </div>
      </div>
    </section>
  );
}
