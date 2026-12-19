import Link from "next/link";
import { CATEGORIES, type CategoryId } from "@/lib/application-config";

const PROMISES = [
  {
    title: "Selection on merit",
    body: "Every applicant is assessed against published eligibility criteria and the requirements of their programme. Who you know plays no part.",
  },
  {
    title: "Work done in the open",
    body: "We publish regular updates on our projects, the people we support and our community activities, so anyone can see where support goes.",
  },
];

const AREAS: { id: CategoryId; title: string }[] = [
  { id: "education", title: "Education and scholarships" },
  { id: "healthcare", title: "Healthcare careers" },
  { id: "business", title: "Small business support" },
  { id: "community", title: "Community projects" },
];

export default function AboutValuesSection() {
  return (
    <section className="section bg-light" aria-labelledby="values-title">
      <div className="container">
        <h2 id="values-title" className="display-title values-title">What we fund, and how we decide</h2>
        <p className="values-lead">Two promises about how every application is handled, and the four areas we support.</p>

        <div className="values-promises">
          {PROMISES.map((p) => (
            <div key={p.title}>
              <h3>{p.title}</h3>
              <p>{p.body}</p>
            </div>
          ))}
        </div>

        <div className="values-areas">
          <h3 className="values-areas-title">Where we work</h3>
          <dl>
            {AREAS.map(({ id, title }) => (
              <div key={id}>
                <dt>{title}</dt>
                <dd>{CATEGORIES.find((c) => c.id === id)?.description}</dd>
              </div>
            ))}
          </dl>
          <Link href="/#support" className="values-more">See what each area asks for</Link>
        </div>
      </div>
    </section>
  );
}
