import Link from "next/link";

import { MarqueeMotion } from "./MarqueeMotion";

import {
  servicesPricingCards,
  type ServicePricingCard,
} from "../../../config/nutritionServices";

/* Bandă cu toate serviciile care derulează continuu de la dreapta la stânga.
   Se oprește cât timp ții mouse-ul (sau focusul) pe ea și se poate trage cu
   mouse-ul sau cu degetul (vezi MarqueeMotion). Lista e pusă de două ori ca
   bucla să fie continuă; a doua copie e ascunsă pentru cititoarele de ecran. */

function detailsHref(service: ServicePricingCard) {
  return service.detailsAction.href ?? `/servicii#${service.id}`;
}

function MarqueeCard({
  service,
  hidden,
}: {
  service: ServicePricingCard;
  hidden: boolean;
}) {
  const tab = hidden ? -1 : undefined;
  const primaryClass =
    service.primaryAction.variant === "secondary"
      ? "button button-secondary"
      : "button button-primary";

  return (
    <article
      className={`marquee-service-card ${
        service.featured ? "marquee-service-card-featured" : ""
      }`.trim()}
    >
      <div className="marquee-service-copy">
        {service.badge ? (
          <p className="services-path-tag">{service.badge}</p>
        ) : null}
        <h3 className="h3">{service.title}</h3>
        <p className="compact-service-meta-line">{service.meta}</p>
        {service.note ? (
          <p className="compact-service-note">{service.note}</p>
        ) : null}
        <p className="compact-service-description">{service.description}</p>
      </div>
      <div className="marquee-service-actions">
        <Link className={primaryClass} href={service.primaryAction.href} tabIndex={tab}>
          {service.primaryAction.label}
        </Link>
        <Link
          className="button button-secondary"
          href={detailsHref(service)}
          tabIndex={tab}
        >
          {service.detailsAction.label}
        </Link>
      </div>
    </article>
  );
}

export function ServicesMarquee() {
  return (
    <MarqueeMotion label="Servicii de nutriție">
      {[false, true].map((hidden) => (
        <div
          aria-hidden={hidden || undefined}
          className="services-marquee-group"
          key={hidden ? "copy" : "main"}
        >
          {servicesPricingCards.map((service) => (
            <MarqueeCard hidden={hidden} key={service.id} service={service} />
          ))}
        </div>
      ))}
    </MarqueeMotion>
  );
}
