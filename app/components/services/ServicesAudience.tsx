import {
  servicesAudienceGroups,
  servicesExclusions,
} from "../../../config/nutritionServices";
import { RevealOnScroll } from "../RevealOnScroll";

/* Pentru cine: cele 8 grupuri (4 categorii de persoane și 4 obiective)
   ca un șir de etichete scurte, plus nota cu ce nu include. */

export function ServicesAudience() {
  const items = [
    ...servicesAudienceGroups.audiences,
    ...servicesAudienceGroups.goals,
  ];

  return (
    <section className="section about-band services-audience-section">
      <div className="container">
        <RevealOnScroll>
          <div className="section-heading center services-audience-heading">
            <p className="eyebrow">Pentru cine</p>
            <p className="lead">
              Serviciile sunt gândite pentru persoane aflate în etape diferite,
              cu obiective și nevoi nutriționale variate.
            </p>
          </div>
        </RevealOnScroll>

        <ul className="services-tag-grid">
          {items.map((item, index) => (
            <li key={item.title}>
              <RevealOnScroll delay={(index % 4) * 50}>
                <article className="services-tag">
                  <h3 className="services-tag-title">{item.title}</h3>
                  <p className="services-tag-text">{item.description}</p>
                </article>
              </RevealOnScroll>
            </li>
          ))}
        </ul>

        <RevealOnScroll>
          <p className="services-exclusion-note services-exclusion-note--center">
            {servicesExclusions}
          </p>
        </RevealOnScroll>
      </div>
    </section>
  );
}
