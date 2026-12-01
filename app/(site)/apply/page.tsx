import Image from "next/image";
import { FileText, ShieldCheck, Calendar, Circle } from "lucide-react";
import ProcessTracker from "@/components/ProcessTracker";
import CTASection from "@/components/CTASection";
import ApplicationForm from "@/components/apply/ApplicationForm";
import { CATEGORY_DOCUMENTS, GENERAL_DOCUMENTS, type DocumentSlot } from "@/lib/application-config";

export const metadata = {
  title: "Apply for Support | Liftaura Initiative",
  description: "Apply for education, healthcare, business or community support from Liftaura Initiative.",
};

const SUPPORT_AREAS: { title: string; tag: string; desc: string; docs: DocumentSlot[] }[] = [
  {
    title: "Undergraduate Scholarship",
    tag: "Education",
    desc: "For applicants seeking financial assistance for undergraduate studies.",
    docs: CATEGORY_DOCUMENTS["education:undergraduate"],
  },
  {
    title: "Graduate Scholarship",
    tag: "Education",
    desc: "For applicants who have completed their first degree and are seeking support for postgraduate studies.",
    docs: CATEGORY_DOCUMENTS["education:graduate"],
  },
  {
    title: "Healthcare Career Support",
    tag: "Healthcare",
    desc: "For nurses and other healthcare professionals seeking international opportunities, further education or career development.",
    docs: CATEGORY_DOCUMENTS.healthcare,
  },
  {
    title: "Business Empowerment",
    tag: "Entrepreneurship",
    desc: "For applicants seeking support to start or expand a business.",
    docs: CATEGORY_DOCUMENTS.business,
  },
  {
    title: "Community Projects",
    tag: "Community",
    desc: "For projects that create lasting impact in a community.",
    docs: CATEGORY_DOCUMENTS.community,
  },
];

function requirementNote(d: DocumentSlot) {
  if (d.requirement === "conditional") return <span className="text-muted">, {d.description.replace(/\.$/, "").toLowerCase()}</span>;
  if (d.requirement === "optional") return <span className="text-muted"> (optional)</span>;
  return null;
}

export default function ApplyPage() {
  return (
    <>
      {/* HERO */}
      <section className="bg-dark hero-wrapper w-full hero-half">
        <div className="absolute inset-0 z-0">
          <Image src="/students.jpg" alt="Students" fill className="object-cover object-center" priority quality={90} />
        </div>
        <div className="absolute inset-0 z-0 hero-gradient-home" />
        <div className="container hero-content w-full text-center mt-8">
          <span className="eyebrow">Apply for Support</span>
          <h1 className="hero-title mb-4 max-w-700 mx-auto text-primary">
            Empowering your <span className="gradient-text">journey.</span>
          </h1>
          <p className="section-desc max-w-500 mx-auto text-secondary">
            Every application is evaluated fairly and transparently. Apply online and upload your documents securely.
          </p>
        </div>
      </section>

      {/* REQUIRED DOCUMENTS */}
      <section className="section bg-white" id="requirements" style={{ scrollMarginTop: "4rem" }}>
        <div className="container">
          <div className="max-w-700 mb-12">
            <span className="eyebrow">Before you apply</span>
            <h2 className="section-title">What you&apos;ll need</h2>
            <p className="section-desc">
              Prepare digital copies (PDF, JPG or PNG) of the documents for your category. Every applicant also needs the general documents below.
            </p>
          </div>

          <div className="doc-group mb-12">
            <h3 className="doc-group-title">General documents — all applicants</h3>
            <ul className="doc-list">
              {GENERAL_DOCUMENTS.map((d) => (
                <li key={d.id}>
                  <Circle size={14} />
                  <span>
                    {d.label}
                    {d.requirement === "conditional" ? <span className="text-muted"> — required if not shown on your ID</span> : null}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="areas-grid">
            {SUPPORT_AREAS.map((area, i) => (
              <div key={area.title} className="doc-group">
                <span className="tag">{area.tag}</span>
                <h3 className="doc-group-title">
                  {i + 1}. {area.title}
                </h3>
                <p className="text-muted text-sm mb-4">{area.desc}</p>
                <ul className="doc-list">
                  {area.docs.map((d) => (
                    <li key={d.id}>
                      <Circle size={14} />
                      <span>
                        {d.label}
                        {requirementNote(d)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <ProcessTracker
        eyebrow="Our Process"
        title="How it works"
        intro="Five clear steps from application to impact."
        steps={[
          { title: "Submit Application", desc: "Fill out the application form with clear, honest details and upload your documents." },
          { title: "Merit Review", desc: "Our team reviews every application based on need, eligibility, and impact potential." },
          { title: "Assessment (CBT)", desc: "Shortlisted applicants may be invited for a short assessment test or brief interview." },
          { title: "Support Delivered", desc: "Verified applicants receive support tailored to their specific need area." },
          { title: "Impact Reported", desc: "We follow up and share your story (with permission) to inspire the community." },
        ]}
      />

      {/* FORM */}
      <section className="section bg-white" id="apply-form">
        <div className="container">
          <div className="max-w-700 mx-auto">
            <div className="text-center mb-10">
              <span className="eyebrow">Apply</span>
              <h2 className="section-title">Application form</h2>
              <p className="section-desc mx-auto">Complete each step. Your progress is kept while you move between steps.</p>
            </div>
            <ApplicationForm />
          </div>
        </div>
      </section>

      {/* PRINCIPLES */}
      <section className="section bg-light">
        <div className="container">
          <div className="card-grid cols-3 max-w-1000 mx-auto">
            {[
              { icon: FileText, title: "Honesty first", desc: "We verify all details. Inaccurate information results in immediate disqualification." },
              { icon: ShieldCheck, title: "Merit based", desc: "Impact potential and genuine need are our primary evaluation criteria." },
              { icon: Calendar, title: "Rolling basis", desc: "Applications are reviewed periodically. We will contact you if shortlisted." },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title}>
                <Icon size={22} className="feature-icon" />
                <h4 className="font-semibold mb-2">{title}</h4>
                <p className="text-sm text-muted">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <CTASection />
    </>
  );
}
