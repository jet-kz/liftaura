import { Target, Telescope, ShieldCheck, Scale, Sprout, HeartHandshake, Sparkles } from "lucide-react";
import Reveal from "./Reveal";

const values = [
  { icon: ShieldCheck, title: "Integrity", desc: "We uphold honesty, accountability and transparency in our activities." },
  { icon: Scale, title: "Fairness", desc: "We believe in equal opportunity and merit-based selection." },
  { icon: Sprout, title: "Empowerment", desc: "We support people in becoming independent, capable and confident." },
  { icon: HeartHandshake, title: "Compassion", desc: "We recognise the needs of individuals and communities and respond with purpose." },
  { icon: Sparkles, title: "Impact", desc: "We are committed to creating meaningful and lasting change." },
];

export default function AboutUsSection() {
  return (
    <section id="about-us" className="section bg-white" style={{ scrollMarginTop: "4rem" }}>
      <div className="container">
        {/* Intro */}
        <div className="aboutus-intro">
          <Reveal>
            <span className="eyebrow">About Us</span>
            <h2 className="section-title">
              Liftaura <span className="gradient-text-dark">Initiative Concept</span>
            </h2>
            <p className="aboutus-tagline">Creating opportunities. Empowering lives. Inspiring possibilities.</p>
          </Reveal>

          <Reveal className="aboutus-copy">
            <p className="aboutus-lead">
              Liftaura Initiative Concept is a purpose-driven initiative committed to creating opportunities, empowering
              individuals and supporting communities through education, career development, entrepreneurship and
              humanitarian assistance.
            </p>
            <p>
              We believe that every individual deserves an opportunity to grow, thrive and reach their full potential,
              regardless of their background or circumstances. Through our programmes, we seek to bridge gaps, provide
              meaningful support and contribute to a society where opportunities are accessible to those who are willing
              to make the most of them.
            </p>
            <p>
              Our areas of focus include educational scholarships, career and international opportunities for nurses and
              healthcare professionals, business empowerment, support for healthcare facilities, and assistance to
              orphanages, elderly homes and other vulnerable communities.
            </p>
            <p>
              At Liftaura, we believe that opportunity should be meaningful, support should be purposeful, and impact
              should be lasting. We are committed to a fair, transparent and merit-based selection process, ensuring that
              applicants are assessed according to established eligibility criteria and programme requirements.
            </p>
            <p>
              We are building more than an initiative; we are building a platform where ambition meets opportunity, where
              support creates possibilities, and where every contribution can make a difference.
            </p>
          </Reveal>
        </div>

        {/* Mission & vision */}
        <div className="aboutus-mv">
          <Reveal className="aboutus-card aboutus-card-blue">
            <Target size={26} />
            <h3>Our Mission</h3>
            <p>
              To empower individuals and communities by providing access to opportunities, resources and support that
              promote growth, self-reliance and meaningful impact.
            </p>
          </Reveal>
          <Reveal className="aboutus-card aboutus-card-gold">
            <Telescope size={26} />
            <h3>Our Vision</h3>
            <p>
              To become a trusted initiative that transforms lives, strengthens communities and inspires a future where
              people are empowered to achieve their full potential.
            </p>
          </Reveal>
        </div>

        {/* Values */}
        <Reveal className="aboutus-values-head">
          <span className="eyebrow">Our Values</span>
        </Reveal>
        <div className="aboutus-values">
          {values.map(({ icon: Icon, title, desc }, i) => (
            <Reveal key={title} className="aboutus-value">
              <div className={`aboutus-value-icon ${i % 2 === 0 ? "is-blue" : "is-gold"}`}>
                <Icon size={20} />
              </div>
              <h4>{title}</h4>
              <p>{desc}</p>
            </Reveal>
          ))}
        </div>

        <Reveal>
          <blockquote className="aboutus-quote">
            At Liftaura Initiative Concept, we believe that a single opportunity can change a life, and a changed life can
            transform a community.
          </blockquote>
        </Reveal>
      </div>
    </section>
  );
}
