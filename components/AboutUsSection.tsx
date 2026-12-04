"use client";

import { useEffect, useRef, useState } from "react";
import { Plus } from "lucide-react";
import Reveal from "./Reveal";
import GlobeVisual, { type GlobeTag } from "./GlobeVisual";

type Item = {
  title: string;
  body: React.ReactNode;
  /** Labels pinned to points on the globe; it turns to face them when the item opens. */
  tags: GlobeTag[];
};

const values = [
  ["Integrity", "Honesty, accountability and transparency in everything we do."],
  ["Fairness", "Equal opportunity and merit-based selection."],
  ["Empowerment", "Helping people become independent, capable and confident."],
  ["Compassion", "Responding to real needs with purpose."],
  ["Impact", "Change that is meaningful and lasting."],
];

const items: Item[] = [
  {
    title: "Our mission",
    body: (
      <p>
        To empower individuals and communities by providing access to opportunities, resources and support that promote
        growth, self-reliance and meaningful impact.
      </p>
    ),
    tags: [
      { label: "Scholarships", lat: 34, lon: -20 },
      { label: "Business grants", lat: 6, lon: 28 },
      { label: "Healthcare support", lat: -26, lon: -4 },
    ],
  },
  {
    title: "Our vision",
    body: (
      <p>
        To become a trusted initiative that transforms lives, strengthens communities and inspires a future where people
        are empowered to achieve their full potential.
      </p>
    ),
    tags: [
      { label: "Nigeria", lat: 9, lon: 8 },
      { label: "United Kingdom", lat: 54, lon: -2 },
      { label: "United States", lat: 39, lon: -77 },
    ],
  },
  {
    title: "What we value",
    body: (
      <dl className="ab-values">
        {values.map(([name, desc]) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>{desc}</dd>
          </div>
        ))}
      </dl>
    ),
    tags: [
      { label: "Integrity", lat: 30, lon: 140 },
      { label: "Fairness", lat: -4, lon: 172 },
      { label: "Impact", lat: -36, lon: 128 },
    ],
  },
  {
    title: "How we select",
    body: (
      <p>
        Every applicant is assessed against published eligibility criteria and programme requirements. The process is
        fair, transparent and merit-based, so support goes to those ready to make the most of it.
      </p>
    ),
    tags: [
      { label: "Merit-based", lat: 38, lon: -150 },
      { label: "Transparent", lat: 4, lon: -118 },
      { label: "Published criteria", lat: -30, lon: -160 },
    ],
  },
];

const DURATION = 7000;

export default function AboutUsSection() {
  const [active, setActive] = useState(0);
  const [auto, setAuto] = useState(true);
  const [inView, setInView] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = listRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const select = (i: number) => {
    setAuto(false);
    setActive(i);
  };

  return (
    <section id="about-us" className="section bg-white" style={{ scrollMarginTop: "4rem" }}>
      <div className="container">
        {/* Intro */}
        <Reveal className="ab-intro">
          <div>
            <span className="eyebrow">About us</span>
            <h2 className="ab-heading">
              Creating opportunities.
              <br />
              Empowering lives.
            </h2>
          </div>
          <div className="ab-intro-copy">
            <p className="ab-lead">
              Liftaura Initiative Concept is a purpose-driven initiative supporting people and communities through
              education, career development, entrepreneurship and humanitarian assistance.
            </p>
            <p>
              We believe everyone deserves the chance to grow, whatever their background. Our work spans educational
              scholarships, international careers for nurses and healthcare professionals, business empowerment, support
              for healthcare facilities, and care for orphanages, elderly homes and vulnerable communities.
            </p>
          </div>
        </Reveal>

        {/* Accordion + visual */}
        <div className="ab-split">
          <div ref={listRef} className="ab-list">
            {items.map((item, i) => {
              const open = i === active;
              return (
                <div key={item.title} className={`ab-item ${open ? "is-open" : ""}`}>
                  <button
                    type="button"
                    className="ab-trigger"
                    aria-expanded={open}
                    aria-controls={`ab-panel-${i}`}
                    onClick={() => select(i)}
                  >
                    <span>{item.title}</span>
                    <Plus size={20} strokeWidth={1.5} className="ab-plus" aria-hidden />
                  </button>
                  <div id={`ab-panel-${i}`} className="ab-body" role="region">
                    <div className="ab-body-inner">{item.body}</div>
                  </div>
                  <span className="ab-progress" aria-hidden>
                    {open && (
                      <span
                        key={`${active}-${auto}`}
                        className={`ab-progress-bar ${auto ? "is-auto" : ""}`}
                        style={{
                          animationDuration: `${DURATION}ms`,
                          animationPlayState: inView ? "running" : "paused",
                        }}
                        onAnimationEnd={() => auto && setActive((a) => (a + 1) % items.length)}
                      />
                    )}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="ab-visual">
            <GlobeVisual tags={items[active].tags} tagKey={active} />
            <p className="ab-visual-caption">Drag to explore</p>
          </div>
        </div>
      </div>
    </section>
  );
}
