import Link from "next/link";
import type { ReactNode } from "react";

import {
  collaborationPaths,
  formatServiceDuration,
  formatServicePrice,
  getNutritionService,
  initialConsultationModeNotes,
  servicesPricingCards,
} from "../../../config/nutritionServices";
import { RevealOnScroll } from "../RevealOnScroll";
import { CollaborationPathCard } from "./CollaborationPathCard";
import { FollowUpServiceCard } from "./FollowUpServiceCard";
import { JOURNEY_ICONS } from "./journeyIcons";
import { JourneyStem } from "./JourneyStem";
import { ServicesAccordion } from "./ServicesAccordion";

/* Pagina de servicii ca un drum în 3 pași: consultația, alegerea direcției,
   monitorizarea. Fiecare serviciu (cu prețul, durata și „ce include”) apare
   o singură dată, chiar la pasul lui. Ancorele (#consultatie-initiala,
   #plan-nutritional-personalizat etc.) rămân aceleași, ca linkurile vechi
   să ducă în continuare la serviciul potrivit. */

const consultation = getNutritionService("consultatie-initiala");
const consultationCard = servicesPricingCards.find((card) => card.id === "consultatie-initiala");
const planFollowUp = getNutritionService("monitorizare-plan");
const educationFollowUp = getNutritionService("consiliere-nutritionala");
const bodyAnalysis = servicesPricingCards.find(
  (card) => card.id === "analiza-compozitie-corporala",
);

type JourneyStepProps = {
  stage: number;
  label: string;
  title: string;
  lead?: string;
  id?: string;
  children: ReactNode;
};

function JourneyStep({ stage, label, title, lead, id, children }: JourneyStepProps) {
  return (
    <div
      className={`journey-step ${id ? "services-anchor" : ""}`.trim()}
      data-journey-step=""
      id={id}
    >
      <div aria-hidden="true" className="journey-badge">
        <svg height="100%" viewBox="-17 -17 34 34" width="100%">
          <g
            className="journey-badge-icon"
            dangerouslySetInnerHTML={{ __html: JOURNEY_ICONS[stage] }}
          />
        </svg>
      </div>
      <div className="journey-content">
        <RevealOnScroll>
          <header className="journey-step-head">
            <p className="eyebrow">{label}</p>
            <h3 className="h2 journey-step-title">{title}</h3>
            {lead ? <p className="lead">{lead}</p> : null}
          </header>
        </RevealOnScroll>
        {children}
      </div>
    </div>
  );
}

export function ServicesJourney() {
  return (
    <section
      className="section services-journey-section services-route-section"
      id="traseu"
    >
      <div className="container">
        <RevealOnScroll>
          <div className="section-heading center services-journey-heading">
            <p className="eyebrow">Traseul colaborării</p>
            <h2 className="h2">Cum funcționează colaborarea?</h2>
            <p className="lead">
              Colaborarea începe, de regulă, cu o consultație nutrițională
              inițială. Ulterior, alegem împreună direcția potrivită și stabilim
              modul de monitorizare.
            </p>
          </div>
        </RevealOnScroll>

        <JourneyStem>
          <JourneyStep
            id="consultatie-initiala"
            label="Pasul 1 · Punct de pornire"
            lead={consultationCard?.description}
            stage={0}
            title={consultation.title}
          >
            <RevealOnScroll>
              <article className="soft-card services-main-card journey-card">
                <div className="services-section-grid">
                  <div>
                    <div className="services-badge-row journey-badge-row">
                      <span className="services-badge">
                        Durată: {formatServiceDuration(consultation.durationMinutes)}
                      </span>
                      <span className="services-badge">
                        Preț: {formatServicePrice(consultation.priceLei)}
                      </span>
                      <span className="services-badge services-badge--soft">
                        {consultation.modalityLabel}
                      </span>
                    </div>
                    <p className="body-text">{consultation.description}</p>
                  </div>
                  <div className="services-card-stack">
                    <div className="services-callout">
                      Planul nutrițional personalizat nu este inclus în prețul
                      consultației inițiale și poate fi solicitat separat.
                    </div>
                  </div>
                </div>

                <ServicesAccordion buttonLabel="Ce include consultația?">
                  <ul className="services-check-list">
                    {consultation.features.map((feature) => (
                      <li key={feature}>{feature}</li>
                    ))}
                  </ul>
                </ServicesAccordion>

                <div className="services-mode-note-grid">
                  <Link
                    className="services-mode-link-card"
                    href="/programare?modalitate=cabinet&serviciu=consultatie-initiala"
                  >
                    <h4 className="h3">Consultație în cabinet</h4>
                    <p className="body-text">{initialConsultationModeNotes.office}</p>
                    <span>Programează consultația în cabinet</span>
                  </Link>
                  <Link
                    className="services-mode-link-card"
                    href="/programare?modalitate=online&serviciu=consultatie-initiala"
                  >
                    <h4 className="h3">Consultație online</h4>
                    <p className="body-text">{initialConsultationModeNotes.online}</p>
                    <span>Programează consultația online</span>
                  </Link>
                </div>
              </article>
            </RevealOnScroll>
          </JourneyStep>

          <JourneyStep
            label="Pasul 2"
            lead="După consultația inițială, putem continua colaborarea în funcție de nivelul de structură și de sprijin de care ai nevoie."
            stage={1}
            title="Alegerea modalității de colaborare"
          >
            <div className="collaboration-path-grid">
              {collaborationPaths.map((path, index) => (
                <RevealOnScroll delay={index * 80} key={path.id}>
                  <CollaborationPathCard path={path} />
                </RevealOnScroll>
              ))}
            </div>
          </JourneyStep>

          <JourneyStep
            label="Pasul 3"
            lead="Tipul și frecvența ședințelor ulterioare sunt stabilite în funcție de direcția de lucru, obiective și evoluție."
            stage={2}
            title="Monitorizarea în funcție de modalitatea aleasă"
          >
            <div className="follow-up-grid">
              <RevealOnScroll>
                <FollowUpServiceCard
                  association="Pentru modalitatea „Plan nutrițional personalizat”"
                  ctaLabel="Programează monitorizarea"
                  featureLabel="Ce include ședința?"
                  recommendation="la aproximativ 2-3 săptămâni"
                  service={planFollowUp}
                />
              </RevealOnScroll>
              <RevealOnScroll delay={80}>
                <FollowUpServiceCard
                  association="Pentru modalitatea „Consiliere și educație nutrițională”"
                  ctaLabel="Programează o ședință de consiliere"
                  featureLabel="Ce putem aborda în cadrul ședințelor?"
                  recommendation="la aproximativ 2-4 săptămâni"
                  service={educationFollowUp}
                />
              </RevealOnScroll>
            </div>
          </JourneyStep>
        </JourneyStem>

        {bodyAnalysis ? (
          <RevealOnScroll>
            <article
              className="services-extra-card services-anchor"
              id="analiza-compozitie-corporala"
            >
              <div className="services-extra-copy">
                <p className="services-path-tag">Opțional</p>
                <h3 className="h3">{bodyAnalysis.title}</h3>
                <p className="compact-service-meta-line">{bodyAnalysis.meta}</p>
                <p className="body-text">{bodyAnalysis.description}</p>
              </div>
              <div className="services-extra-details">
                {(bodyAnalysis.detailsAction.content ?? []).map((detail) => (
                  <p key={detail}>{detail}</p>
                ))}
                <Link className="button button-primary" href={bodyAnalysis.primaryAction.href}>
                  Programează analiza
                </Link>
              </div>
            </article>
          </RevealOnScroll>
        ) : null}
      </div>
    </section>
  );
}
