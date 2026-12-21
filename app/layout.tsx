import type { Metadata } from "next";
import { Bodoni_Moda, Inter } from "next/font/google";
import type { ReactNode } from "react";

import Script from "next/script";

import { LogoIntro } from "./components/LogoIntro";
import { ScrollTree } from "./components/ScrollTree";
import { LOGO_INTRO_PRE_SCRIPT } from "./components/logoIntroScript";
import { CookieConsentManager } from "./components/cookies/CookieConsentManager";
import { ScrollToTopButton } from "./components/ScrollToTopButton";
import { SiteFooter } from "./components/SiteFooter";
import { SiteHeader } from "./components/SiteHeader";
import { brand } from "./siteContent";
import "./globals.css";

const siteUrl = "https://dieteticianteodora.ro";

const inter = Inter({
  subsets: ["latin", "latin-ext"],
  variable: "--font-inter",
});

const bodoni = Bodoni_Moda({
  subsets: ["latin", "latin-ext"],
  style: ["italic"],
  variable: "--font-heading",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Nutriționist-Dietetician Iași | Teodora Pălii",
  description:
    "Consultații nutriționale personalizate pentru scădere în greutate, afecțiuni metabolice și digestive și o relație echilibrată cu alimentația.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Teodora Pălii | Nutriționist-Dietetician Autorizat",
    description:
      "Nutriție personalizată, fără diete rigide, în Iași și online.",
    siteName: "Dietetician Teodora Pălii",
    type: "website",
    locale: "ro_RO",
    url: "/",
    images: [
      {
        url: brand.socialImage,
        width: 1200,
        height: 630,
        alt: "Teodora Pălii, nutriționist-dietetician autorizat",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Teodora Pălii | Nutriționist-Dietetician Autorizat",
    description:
      "Consultații nutriționale personalizate în Iași și online.",
    images: [brand.socialImage],
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "MedicalBusiness",
    name: brand.name,
    description:
      "Consultații nutriționale personalizate pentru scădere în greutate, afecțiuni metabolice și digestive și o relație echilibrată cu alimentația.",
    url: "https://dieteticianteodora.ro",
    image: `${siteUrl}${brand.socialImage}`,
    email: brand.email,
    telephone: "+40778186580",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Iași",
      addressCountry: "RO",
    },
    areaServed: ["Iași", "România", "Online"],
    sameAs: [brand.instagramUrl, brand.facebookUrl],
    founder: {
      "@type": "Person",
      name: brand.name,
      jobTitle: brand.role,
    },
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Servicii nutriționale",
      itemListElement: [
        "Consultație nutrițională inițială",
        "Monitorizare nutrițională",
        "Pachet nutrițional personalizat",
      ].map((name) => ({
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name,
        },
      })),
    },
  };

  return (
    <html data-scroll-behavior="smooth" lang="ro" suppressHydrationWarning>
      <body className={`${inter.variable} ${bodoni.variable}`}>
        <Script id="logo-intro-pre" strategy="beforeInteractive">
          {LOGO_INTRO_PRE_SCRIPT}
        </Script>
        <LogoIntro />
        <ScrollTree />
        <script
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
          type="application/ld+json"
        />
        <div className="site-shell">
          <SiteHeader />
          {children}
          <SiteFooter />
        </div>
        <ScrollToTopButton />
        <CookieConsentManager />
      </body>
    </html>
  );
}
