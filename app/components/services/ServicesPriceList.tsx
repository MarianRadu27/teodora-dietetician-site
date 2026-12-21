import Link from "next/link";

import {
  formatServiceDuration,
  formatServicePrice,
  getNutritionService,
  nutritionPlanOptions,
  servicesPricingCards,
} from "../../../config/nutritionServices";
import { RevealOnScroll } from "../RevealOnScroll";

/* Toate tarifele pe scurt, ca un meniu: nume, detalii, puncte până la preț.
   Fiecare rând duce la serviciul lui din traseul de mai sus. Valorile vin din
   config/nutritionServices.ts, deci rămân sincronizate cu restul site-ului. */

type PriceRow = {
  label: string;
  meta: string;
  price: string;
  href: string;
};

const consultation = getNutritionService("consultatie-initiala");
const planFollowUp = getNutritionService("monitorizare-plan");
const educationFollowUp = getNutritionService("consiliere-nutritionala");
const bodyAnalysis = servicesPricingCards.find(
  (card) => card.id === "analiza-compozitie-corporala",
);
const [analysisDuration = "", analysisPrice = ""] = bodyAnalysis?.meta.split(" · ") ?? [];

const groups: { title: string; rows: PriceRow[] }[] = [
  {
    title: "Început",
    rows: [
      {
        label: consultation.title,
        meta: `${formatServiceDuration(consultation.durationMinutes)} · ${consultation.modalityLabel}`,
        price: formatServicePrice(consultation.priceLei),
        href: "#consultatie-initiala",
      },
    ],
  },
  {
    title: "Plan nutrițional personalizat",
    rows: nutritionPlanOptions.map((option) => ({
      label: `Plan pentru ${option.durationMonths} ${option.durationMonths === 1 ? "lună" : "luni"}`,
      meta: `Termen de realizare: până la ${option.deliveryDays} zile`,
      price: formatServicePrice(option.priceLei),
      href: "#plan-nutritional-personalizat",
    })),
  },
  {
    title: "Ședințe ulterioare",
    rows: [planFollowUp, educationFollowUp].map((service) => ({
      label: service.title,
      meta: `${formatServiceDuration(service.durationMinutes)} · ${service.modalityLabel}`,
      price: formatServicePrice(service.priceLei),
      href: `#${service.detailsAnchor}`,
    })),
  },
  ...(bodyAnalysis
    ? [
        {
          title: "Opțional",
          rows: [
            {
              label: bodyAnalysis.title,
              meta: `${analysisDuration} · Disponibilă doar în cabinet`,
              price: analysisPrice.replace(" de lei", " lei"),
              href: "#analiza-compozitie-corporala",
            },
          ],
        },
      ]
    : []),
];

export function ServicesPriceList() {
  return (
    <section className="section services-price-section" id="tarife">
      <div className="container">
        <RevealOnScroll>
          <div className="section-heading center services-price-heading">
            <p className="eyebrow">Pe scurt</p>
            <h2 className="h2">Servicii și tarife</h2>
          </div>
        </RevealOnScroll>

        <RevealOnScroll>
          <div className="price-menu">
            {groups.map((group) => (
              <div className="price-menu-group" key={group.title}>
                <p className="price-menu-group-title">{group.title}</p>
                <ul className="price-menu-list">
                  {group.rows.map((row) => (
                    <li key={row.label}>
                      <Link className="price-row" href={row.href}>
                        <strong className="price-row-label">{row.label}</strong>
                        <span aria-hidden="true" className="price-row-dots" />
                        <span className="price-row-value">{row.price}</span>
                        <small className="price-row-meta">{row.meta}</small>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </RevealOnScroll>
      </div>
    </section>
  );
}
