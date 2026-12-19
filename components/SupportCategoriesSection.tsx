import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CATEGORIES, EDUCATION_LEVELS, getCategoryDocuments, type CategoryId } from "@/lib/application-config";

/** Shorter display names for the four funded areas ("Other" is left to the form). */
const AREAS: { id: CategoryId; title: string }[] = [
  { id: "education", title: "Education and scholarships" },
  { id: "healthcare", title: "Healthcare careers" },
  { id: "business", title: "Small business support" },
  { id: "community", title: "Community projects" },
];

/** Required, category-specific documents, read from the same config the form uses. */
function requiredDocs(category: string, level?: string) {
  return getCategoryDocuments(category, level)
    .filter((d) => d.requirement === "required")
    .map((d) => d.label);
}

function needs(id: CategoryId): { label?: string; docs: string[] }[] {
  if (id === "education") {
    return EDUCATION_LEVELS.map((l) => ({ label: l.id === "undergraduate" ? "Undergraduate" : "Graduate", docs: requiredDocs(id, l.id) }));
  }
  return [{ docs: requiredDocs(id) }];
}

export default function SupportCategoriesSection() {
  return (
    <section id="support" className="section bg-light" aria-labelledby="support-title">
      <div className="container fund">
        <div className="fund-intro">
          <h2 id="support-title" className="display-title">Four areas we fund</h2>
          <p className="fund-lead">
            Each area has its own questions and documents. Pick the one closest to what you need; you can see
            exactly what to prepare before you start.
          </p>
          <p className="fund-note">
            Every application also needs a passport photograph, a valid ID and proof of payment.
          </p>
          <Link href="/apply" className="fund-cta">
            Start an application <ArrowRight size={16} aria-hidden />
          </Link>
        </div>

        <ul className="fund-list">
          {AREAS.map(({ id, title }) => {
            const cat = CATEGORIES.find((c) => c.id === id);
            return (
              <li key={id} className="fund-item">
                <h3>{title}</h3>
                <p className="fund-desc">{cat?.description}</p>
                <div className="fund-needs">
                  <p className="fund-needs-head">You&rsquo;ll need</p>
                  {needs(id).map(({ label, docs }) => (
                    <p key={label ?? id}>
                      {label && <strong>{label}: </strong>}
                      {docs.join(", ")}
                    </p>
                  ))}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
