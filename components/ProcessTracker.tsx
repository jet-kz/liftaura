"use client";

import { useEffect, useRef, useState } from "react";

export type ProcessStep = { title: string; desc: string };

type Props = {
  id?: string;
  eyebrow: string;
  title: string;
  intro: string;
  steps: ProcessStep[];
  tone?: "light" | "white";
};

/**
 * Scroll-driven process timeline: a rail fills as you scroll and each step
 * lights up when it reaches the middle of the screen. The left column stays
 * pinned on large screens and shows which step you're on.
 */
export default function ProcessTracker({ id, eyebrow, title, intro, steps, tone = "light" }: Props) {
  const listRef = useRef<HTMLDivElement>(null);
  const stepRefs = useRef<(HTMLLIElement | null)[]>([]);
  const [progress, setProgress] = useState(0);
  const [active, setActive] = useState(-1);

  useEffect(() => {
    let frame = 0;
    const measure = () => {
      frame = 0;
      const list = listRef.current;
      if (!list) return;
      const anchor = window.innerHeight * 0.55;
      const rect = list.getBoundingClientRect();
      const p = (anchor - rect.top) / rect.height;
      setProgress(Math.min(1, Math.max(0, p)));

      let current = -1;
      stepRefs.current.forEach((el, i) => {
        if (el && el.getBoundingClientRect().top <= anchor) current = i;
      });
      setActive(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  const shown = Math.max(0, active);
  const pct = Math.round(progress * 100);

  return (
    <section id={id} className={`section tracker ${tone === "white" ? "bg-white" : "bg-light"}`} style={{ scrollMarginTop: "4rem" }}>
      <div className="container tracker-grid">
        {/* Pinned summary */}
        <div className="tracker-aside">
          <div className="tracker-sticky">
            <span className="eyebrow">{eyebrow}</span>
            <h2 className="section-title">{title}</h2>
            <p className="section-desc">{intro}</p>

            <div className="tracker-status" aria-hidden>
              <span className="tracker-status-num" key={shown}>
                {String(shown + 1).padStart(2, "0")}
              </span>
              <div>
                <p className="tracker-status-label">
                  Step {shown + 1} of {steps.length}
                </p>
                <p className="tracker-status-title">{steps[shown]?.title}</p>
                <div className="tracker-meter">
                  <div style={{ width: `${pct}%` }} />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Timeline */}
        <div ref={listRef} className="tracker-list">
          <div className="tracker-rail" aria-hidden>
            <div className="tracker-rail-fill" style={{ transform: `scaleY(${progress})` }} />
          </div>
          <ol>
          {steps.map((step, i) => {
            const state = i < active ? "is-done" : i === active ? "is-active" : "";
            return (
              <li key={step.title} ref={(el) => { stepRefs.current[i] = el; }} className={`tracker-step ${state}`}>
                <span className="tracker-dot" aria-hidden>
                  <span>{i + 1}</span>
                </span>
                <div className="tracker-body">
                  <p className="tracker-step-num">Step {String(i + 1).padStart(2, "0")}</p>
                  <h3>{step.title}</h3>
                  <p>{step.desc}</p>
                </div>
              </li>
            );
          })}
          </ol>
        </div>
      </div>
    </section>
  );
}
