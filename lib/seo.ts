import type { Metadata } from 'next';
import { BUSINESS_WHATSAPP_NUMBER, STUDIO_INFO } from './config';

const SITE = STUDIO_INFO.siteUrl;
const BUSINESS_ID = `${SITE}/#business`;
const DEFAULT_IMAGE = '/images/og/layer-xyz.png';

interface PageMetadata {
  title: string;
  description: string;
  /** Address of the page, such as "/tools". The home page is "". */
  path: string;
  /** Picture shown when the page is shared */
  image?: string;
  /** False keeps the page out of search results */
  index?: boolean;
}

/** Title, description, main address and sharing details for one page. The site name is added to the title by the root layout. */
export function pageMetadata({ title, description, path, image = DEFAULT_IMAGE, index = true }: PageMetadata): Metadata {
  const url = `${SITE}${path}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, images: [image], siteName: STUDIO_INFO.name, locale: 'en_IN', type: 'website' },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
    ...(index ? {} : { robots: { index: false, follow: true } }),
  };
}

export interface Question {
  question: string;
  answer: string;
}

export interface Crumb {
  name: string;
  path: string;
}

/** The studio itself, on every page. Add the street address and opening hours here once they are public. */
export function businessJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    '@id': BUSINESS_ID,
    name: STUDIO_INFO.name,
    url: SITE,
    logo: `${SITE}/images/brand/icon-512.png`,
    image: `${SITE}${DEFAULT_IMAGE}`,
    description: STUDIO_INFO.description,
    telephone: `+${BUSINESS_WHATSAPP_NUMBER}`,
    priceRange: '3D printing from ₹5 per gram',
    address: {
      '@type': 'PostalAddress',
      addressLocality: STUDIO_INFO.city,
      addressRegion: STUDIO_INFO.state,
      addressCountry: 'IN',
    },
    areaServed: [
      { '@type': 'City', name: 'Coimbatore' },
      { '@type': 'State', name: 'Tamil Nadu' },
      { '@type': 'Country', name: 'India' },
    ],
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: `+${BUSINESS_WHATSAPP_NUMBER}`,
      contactType: 'customer service',
      areaServed: 'IN',
      availableLanguage: ['English', 'Tamil'],
    },
    sameAs: [STUDIO_INFO.instagramUrl],
  };
}

/** Tells search engines which name to show above results */
export function websiteJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: STUDIO_INFO.name,
    alternateName: ['Layer XYZ', 'layerxyz.in'],
    url: `${SITE}/`,
    publisher: { '@id': BUSINESS_ID },
  };
}

export function serviceJsonLd(service: { name: string; description: string; path: string; areas: string[] }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: service.name,
    serviceType: service.name,
    description: service.description,
    url: `${SITE}${service.path}`,
    provider: { '@id': BUSINESS_ID },
    areaServed: service.areas,
  };
}

export function breadcrumbJsonLd(crumbs: Crumb[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map(({ name, path }, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name,
      item: `${SITE}${path}`,
    })),
  };
}

export function faqJsonLd(questions: Question[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: questions.map(({ question, answer }) => ({
      '@type': 'Question',
      name: question,
      acceptedAnswer: { '@type': 'Answer', text: answer },
    })),
  };
}
