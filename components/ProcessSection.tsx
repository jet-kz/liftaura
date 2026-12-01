import ProcessTracker from "./ProcessTracker";

const steps = [
  {
    title: "Community Support",
    desc: "Members of our community support the initiative through voluntary contributions and participation.",
  },
  {
    title: "Review, Merit Assessment & Selection",
    desc: "All applications are carefully reviewed through a structured process. Selection is based on merit and eligibility, quality and clarity of application, level of need and impact potential, and performance in a short assessment (CBT or interview).",
  },
  {
    title: "Verification",
    desc: "Selected applicants may be contacted for verification and additional information before support is provided.",
  },
  {
    title: "Support & Impact",
    desc: "Support may include educational assistance, career support, business assistance, or community aid. Final selection is based on overall evaluation and available resources.",
  },
  {
    title: "Transparency",
    desc: "We are committed to accountability. Updates, impact stories, and community progress will be shared through our official platforms.",
  },
];

export default function ProcessSection() {
  return (
    <ProcessTracker
      id="process"
      eyebrow="How We Operate"
      title="Our Process"
      intro="A clear, fair path from community support to real impact. Scroll through each stage of how we work."
      steps={steps}
    />
  );
}
