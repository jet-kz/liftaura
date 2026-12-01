import Link from "next/link";
import Image from "next/image";
import { ArrowRight, GraduationCap, Stethoscope, Briefcase, HeartHandshake } from "lucide-react";
import Reveal from "./Reveal";

const supports = [
  { icon: GraduationCap, title: "Undergraduate & graduate scholarships", desc: "Tuition, school fees and learning resources." },
  { icon: Stethoscope, title: "Healthcare opportunities", desc: "Career growth for nurses and health professionals." },
  { icon: Briefcase, title: "Business empowerment", desc: "Start-up and expansion support for entrepreneurs." },
  { icon: HeartHandshake, title: "Community projects", desc: "Funding for projects with lasting local impact." },
];

export default function ApplySection() {
  return (
    <section id="apply" className="apply-cta">
      <Image src="/apply-bg.jpg" alt="" fill sizes="100vw" className="apply-cta-bg" />
      <div className="apply-cta-overlay" aria-hidden />

      <div className="container apply-cta-inner">
        <Reveal className="apply-cta-copy">
          <span className="eyebrow">Apply for Support</span>
          <h2 className="apply-cta-title">
            Need support for your <span className="gradient-text">next step?</span>
          </h2>
          <p className="apply-cta-lead">
            Applications are open. Tell us about your goals, upload your documents securely, and our team will review every application on merit.
          </p>
          <div className="flex gap-3 flex-wrap">
            <Link href="/apply" className="btn btn-gold">
              Start your application <ArrowRight size={16} />
            </Link>
            <Link href="/apply#requirements" className="btn btn-glass">
              See requirements
            </Link>
          </div>
        </Reveal>

        <ul className="apply-cta-list">
          {supports.map(({ icon: Icon, title, desc }, i) => (
            <Reveal as="li" key={title} delay={i * 90}>
              <Link href="/apply#apply-form" className="apply-cta-item">
                <span className="apply-cta-icon"><Icon size={20} /></span>
                <div>
                  <p className="apply-cta-item-title">{title}</p>
                  <p className="apply-cta-item-desc">{desc}</p>
                </div>
                <ArrowRight size={16} className="apply-cta-arrow" />
              </Link>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
