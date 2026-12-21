import Link from "next/link";
import Image from "next/image";

import { SocialIcon } from "../components/SocialIcon";
import { brand } from "../siteContent";
import { createPageMetadata } from "../../lib/pageMetadata";
import {
  hasOfficeLocationMapUrl,
  isOfficeLocationValueComplete,
  officeLocation,
} from "../../config/officeLocation";

export const metadata = createPageMetadata({
  title: "Contact și consultații în Iași | Teodora Pălii",
  description:
    "Găsește datele de contact și locația consultațiilor nutriționale desfășurate în Iași, la DietON – Centrul de Dietetică și Nutriție.",
  canonical: "/contact",
});

/* Contact ca o listă editorială: poza mare în stânga (rămâne pe loc la scroll),
   în dreapta câte un rând pentru fiecare mod de contact, cu eticheta mică,
   valoarea scrisă mare și o săgeată. Programarea online e primul rând. */

type ContactRow = {
  label: string;
  value: string;
  note?: string;
  href: string;
  external?: boolean;
  primary?: boolean;
};

export default function ContactPage() {
  const optionalLocationDetails = [
    ["Etaj", officeLocation.floor],
    ["Cabinet", officeLocation.room],
    ["Acces", officeLocation.accessInstructions],
    ["Parcare", officeLocation.parkingInformation],
  ].filter(([, value]) => isOfficeLocationValueComplete(value));

  const rows: ContactRow[] = [
    {
      label: "Programare",
      value: "Alege ziua și ora disponibile",
      note: "Metoda principală de contact",
      href: "/programare",
      primary: true,
    },
    {
      label: "WhatsApp",
      value: "Scrie-mi pe WhatsApp",
      note: "Pentru întrebări rapide",
      href: brand.whatsappUrl,
      external: true,
    },
    {
      label: "E-mail",
      value: brand.email,
      href: `mailto:${brand.email}`,
    },
    {
      label: "Telefon",
      value: brand.phoneDisplay,
      href: "tel:+40778186580",
    },
    {
      label: "Cabinet",
      value: officeLocation.name,
      note: `${officeLocation.address}, ${officeLocation.city} · ${
        hasOfficeLocationMapUrl() ? "Deschide în Google Maps" : "numai pe bază de programare"
      }`,
      href: hasOfficeLocationMapUrl() ? officeLocation.mapUrl : "/programare?modalitate=cabinet",
      external: hasOfficeLocationMapUrl(),
    },
  ];

  return (
    <main>
      <section className="section contact-page">
        <div className="container contact-split">
          <div className="contact-split-photo-wrap">
            <div className="photo-hover contact-split-photo">
              <Image
                alt="Teodora Pălii"
                height={900}
                priority
                sizes="(max-width: 900px) 92vw, 480px"
                src={brand.contacImage}
                width={1600}
              />
            </div>
          </div>

          <div className="contact-split-copy">
            <h1 className="h1">Hai să stabilim primul pas</h1>
            <p className="lead">
              Programarea online este metoda principală de contact. Pentru
              întrebări rapide, poți folosi WhatsApp sau e-mail.
            </p>

            <ul className="contact-rows">
              {rows.map((row) => {
                const content = (
                  <>
                    <span className="contact-row-label">{row.label}</span>
                    <span className="contact-row-main">
                      <span className="contact-row-value">{row.value}</span>
                      {row.note ? <span className="contact-row-note">{row.note}</span> : null}
                    </span>
                    <span aria-hidden="true" className="contact-row-arrow">
                      →
                    </span>
                  </>
                );
                const className = `contact-row ${row.primary ? "contact-row--primary" : ""}`.trim();
                return (
                  <li key={row.label}>
                    {row.external ? (
                      <a className={className} href={row.href} rel="noopener noreferrer" target="_blank">
                        {content}
                      </a>
                    ) : row.href.startsWith("/") ? (
                      <Link className={className} href={row.href}>
                        {content}
                      </Link>
                    ) : (
                      <a className={className} href={row.href}>
                        {content}
                      </a>
                    )}
                  </li>
                );
              })}
            </ul>

            <div className="contact-split-footer">
              <p className="contact-split-note">
                {brand.location}, numai pe bază de programare.
              </p>
              {optionalLocationDetails.length > 0 ? (
                <dl className="office-detail-list">
                  {optionalLocationDetails.map(([label, value]) => (
                    <div key={label}>
                      <dt>{label}</dt>
                      <dd>{value}</dd>
                    </div>
                  ))}
                </dl>
              ) : null}
              <div aria-label="Rețele sociale" className="social-links contact-split-social">
                <a
                  aria-label="Deschide WhatsApp pentru Teodora Pălii"
                  className="social-link social-link-light"
                  href={brand.whatsappUrl}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  <SocialIcon name="whatsapp" />
                </a>
                <a
                  aria-label="Deschide pagina de Instagram Dietetician Teodora"
                  className="social-link social-link-light"
                  href={brand.instagramUrl}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  <SocialIcon name="instagram" />
                </a>
                <a
                  aria-label="Deschide pagina de Facebook Dietetician Teodora"
                  className="social-link social-link-light"
                  href={brand.facebookUrl}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  <SocialIcon name="facebook" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section final-cta">
        <div className="container">
          <div className="section-heading center" style={{ marginBottom: 24 }}>
            <h2 className="h2">Vrei să stabilim primul pas?</h2>
            <p className="lead">Alege ziua și ora disponibile.</p>
          </div>
          <div className="button-row" style={{ justifyContent: "center" }}>
            <Link className="button button-secondary" href="/programare">
              Programează-te
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
