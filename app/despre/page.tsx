import Link from "next/link";

import { RoadTimeline, type RoadStep } from "../components/about/RoadTimeline";
import { RevealOnScroll } from "../components/RevealOnScroll";
import { brand } from "../siteContent";
import { aboutIntro, aboutSections } from "../../content/about";
import { createPageMetadata } from "../../lib/pageMetadata";

export const metadata = createPageMetadata({
  title: "Despre Teodora Pălii | Nutriționist-Dietetician",
  description:
    "Descoperă pregătirea, abordarea și modul de lucru al Teodorei Pălii, nutriționist-dietetician autorizat în Iași, în cadrul consultațiilor.",
  canonical: "/despre",
});

const section = (title: string) => {
  const found = aboutSections.find((item) => item.title === title);
  if (!found) throw new Error(`Lipsește secțiunea „${title}” din content/about.ts`);
  return found;
};

const start = section("De unde a pornit interesul pentru nutriție");
const view = section("Cum privesc alimentația");
const audience = section("Pe cine îmi doresc să sprijin");
const consultations = section("Cum lucrez în consultații");
const role = section("Rolul meu în colaborarea cu tine");

// tot textul paginii Despre, așezat pe drum, în ordinea poveștii
const steps: RoadStep[] = [
  {
    stage: "De aici a pornit",
    title: start.title,
    paragraphs: start.paragraphs,
    image: { src: brand.aboutImage, alt: "Teodora Pălii", width: 900, height: 1200 },
  },
  {
    stage: "Studii",
    title: "Pregătirea universitară",
    paragraphs: [aboutIntro[1], aboutIntro[2]],
    tags: ["Licență", "Master", "UMF „Grigore T. Popa” Iași"],
  },
  {
    stage: "Profesie",
    title: "Nutriționist-dietetician autorizat",
    paragraphs: [aboutIntro[0]],
  },
  {
    stage: "Abordare",
    title: view.title,
    paragraphs: view.paragraphs,
  },
  {
    stage: "Pentru cine",
    title: audience.title,
    paragraphs: audience.paragraphs,
  },
  {
    stage: "Consultații",
    title: consultations.title,
    paragraphs: consultations.paragraphs,
    image: {
      src: brand.aboutImage1,
      alt: "Teodora Pălii în cabinet",
      width: 900,
      height: 1200,
    },
  },
  {
    stage: "Acum",
    title: role.title,
    paragraphs: role.paragraphs,
    now: true,
    cta: { label: "Programează o consultație", href: brand.bookingUrl },
  },
];

export default function AboutPage() {
  return (
    <main className="about-page">
      <section className="section road-section">
        <div className="container">
          <RevealOnScroll>
            <div className="road-heading">
              <h1 className="h1">
                Bună, sunt <span className="road-accent">Teodora Pălii.</span>
              </h1>
            </div>
          </RevealOnScroll>
          <RoadTimeline steps={steps} />
        </div>
      </section>

      <section className="section final-cta">
        <div className="container">
          <div className="section-heading center" style={{ marginBottom: 24 }}>
            <h2 className="h2 title-center">Vrei să discutăm despre obiectivele tale?</h2>
            <p className="lead">
              Primul pas este o conversație în care vedem ce ai nevoie și cum
              putem lucra împreună.
            </p>
          </div>
          <div className="button-row" style={{ justifyContent: "center" }}>
            <Link className="button button-secondary" href={brand.bookingUrl}>
              Programează o consultație
            </Link>
            <Link className="button button-secondary" href="/servicii">
              Vezi serviciile
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
