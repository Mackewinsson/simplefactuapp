import { canonicalUrl, getSiteUrl } from "./site-url";

export interface FAQItem {
  question: string;
  answer: string;
}

export interface BreadcrumbItem {
  name: string;
  url: string;
}

function organizationNode() {
  const base = getSiteUrl();
  return {
    "@type": "Organization",
    "@id": `${base}/#organization`,
    name: "Simple*Factu",
    url: base,
    logo: {
      "@type": "ImageObject",
      url: `${base}/og-image.png`,
    },
    sameAs: [
      "https://github.com/Mackewinsson/simplefactu",
      "https://github.com/Mackewinsson/simplefactuapp",
    ],
    description:
      "Infraestructura API y software de facturación compatible con Veri*Factu para autónomos, pymes y desarrolladores (RD 1007/2023, OM HAC/1177/2024).",
  };
}

function softwareApplicationNode() {
  const base = getSiteUrl();
  return {
    "@type": "SoftwareApplication",
    "@id": `${base}/#software`,
    name: "Simple*Factu",
    operatingSystem: "Web-based",
    applicationCategory: "BusinessApplication",
    url: base,
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: "EUR",
      lowPrice: "0.00",
      highPrice: "99.00",
      offerCount: "3",
    },
    publisher: {
      "@id": `${base}/#organization`,
    },
    description:
      "Software y API para enviar facturas a la AEAT bajo Veri*Factu: huellas, encadenamiento y envío SOAP gestionados en el servidor.",
  };
}

function webSiteNode() {
  const base = getSiteUrl();
  return {
    "@type": "WebSite",
    "@id": `${base}/#website`,
    url: base,
    name: "Simple*Factu",
    description:
      "Software y API Veri*Factu para autónomos y pymes en España",
    inLanguage: "es",
    publisher: {
      "@id": `${base}/#organization`,
    },
  };
}

export function buildOrganizationSchema() {
  return {
    "@context": "https://schema.org",
    ...organizationNode(),
  };
}

export function buildSoftwareApplicationSchema() {
  return {
    "@context": "https://schema.org",
    ...softwareApplicationNode(),
  };
}

export function buildWebSiteSchema() {
  return {
    "@context": "https://schema.org",
    ...webSiteNode(),
  };
}

/** Landing page: Organization + SoftwareApplication + WebSite in one graph. */
export function buildHomePageJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [webSiteNode(), organizationNode(), softwareApplicationNode()],
  };
}

export function buildArticleSchema(params: {
  title: string;
  description: string;
  slug: string;
  datePublished: string;
  dateModified?: string;
  authorName?: string;
}) {
  const base = getSiteUrl();
  const url = canonicalUrl(`/blog/${params.slug}`);

  return {
    "@context": "https://schema.org",
    // BlogPosting unlocks article rich results; TechArticle keeps the
    // technical how-to signal for Veri*Factu / AEAT guides.
    "@type": ["BlogPosting", "TechArticle"],
    "@id": `${url}#article`,
    isPartOf: {
      "@type": "WebPage",
      "@id": url,
    },
    headline: params.title,
    description: params.description,
    mainEntityOfPage: url,
    datePublished: params.datePublished,
    dateModified: params.dateModified ?? params.datePublished,
    author: {
      "@type": "Organization",
      name: params.authorName ?? "Equipo de Seguridad y Fiscalidad Simple*Factu",
      url: base,
    },
    publisher: {
      "@type": "Organization",
      "@id": `${base}/#organization`,
      name: "Simple*Factu",
      logo: {
        "@type": "ImageObject",
        url: `${base}/og-image.png`,
      },
    },
    about: [
      {
        "@type": "Thing",
        name: "Veri*Factu",
        sameAs: "https://es.wikipedia.org/wiki/Veri*Factu",
      },
      {
        "@type": "Thing",
        name: "Agencia Estatal de Administración Tributaria",
        sameAs: "https://www.agenciatributaria.es",
      },
      {
        "@type": "Legislation",
        name: "Real Decreto 1007/2023",
      },
      {
        "@type": "Legislation",
        name: "Orden HAC/1177/2024",
      },
    ],
  };
}

export function buildFAQSchema(faqs: FAQItem[]) {
  if (!faqs || faqs.length === 0) return null;

  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}

export function buildBreadcrumbSchema(items: BreadcrumbItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url.startsWith("http") ? item.url : canonicalUrl(item.url),
    })),
  };
}
