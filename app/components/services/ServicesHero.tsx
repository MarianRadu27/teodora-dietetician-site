import Link from "next/link";

import {
  formatServiceDuration,
  formatServicePrice,
  getNutritionService,
  servicesHero,
} from "../../../config/nutritionServices";
import { RevealOnScroll } from "../RevealOnScroll";

const consultation = getNutritionService("consultatie-initiala");

export function ServicesHero() {
  return (
    <section className="section services-hero services-hero--split">
      <div className="container services-hero-grid">
        <RevealOnScroll>
          <div className="services-hero-intro">
            <p className="eyebrow">Servicii</p>
            <h1 className="h1">{servicesHero.title}</h1>
            <p className="lead">
              Fiecare persoană are nevoi și obiective diferite. De aceea, îți
              ofer servicii personalizate, bazate pe știință și adaptate
              stilului tău de viață, pentru rezultate reale și sustenabile.
            </p>
            <div className="button-row">
              <Link
                className="button button-primary"
                href={consultation.bookingQuery ?? "/programare"}
              >
                Programează consultația inițială
              </Link>
              <Link className="button button-secondary" href="#tarife">
                Vezi tarifele
              </Link>
            </div>
          </div>
        </RevealOnScroll>

        <RevealOnScroll delay={120}>
          <aside className="services-hero-card">
            <p className="services-path-tag">Punct de pornire</p>
            <p className="h3 services-hero-card-title">{consultation.title}</p>
            <dl className="services-hero-facts">
              <div>
                <dt>Durată</dt>
                <dd>{formatServiceDuration(consultation.durationMinutes)}</dd>
              </div>
              <div>
                <dt>Preț</dt>
                <dd>{formatServicePrice(consultation.priceLei)}</dd>
              </div>
              <div>
                <dt>Modalitate</dt>
                <dd>{consultation.modalityLabel}</dd>
              </div>
            </dl>
            <Link className="services-hero-card-link" href="#traseu">
              Descoperă cum decurge colaborarea
            </Link>
          </aside>
        </RevealOnScroll>
      </div>
    </section>
  );
}
