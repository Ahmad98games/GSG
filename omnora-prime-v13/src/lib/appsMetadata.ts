import type { Metadata } from 'next';
import {
  PUBLISHER_NAME,
  SITE_ORIGIN,
  getAppEntry,
  type AppSlug,
} from '@/data/appsCatalog';

export function buildAppLandingMetadata(slug: AppSlug): Metadata {
  const app = getAppEntry(slug);
  const canonicalUrl = `${SITE_ORIGIN}${app.landingPath}`;

  return {
    title: `${app.name} — ${PUBLISHER_NAME}`,
    description: app.shortDescription,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      type: 'website',
      url: canonicalUrl,
      siteName: PUBLISHER_NAME,
      title: `${app.name} — ${PUBLISHER_NAME}`,
      description: app.shortDescription,
      ...(app.iconSrc
        ? { images: [{ url: `${SITE_ORIGIN}${app.iconSrc}`, alt: `${app.name} icon` }] }
        : {}),
    },
  };
}

export function buildAppPrivacyMetadata(slug: AppSlug): Metadata {
  const app = getAppEntry(slug);
  const canonicalUrl = `${SITE_ORIGIN}${app.privacyPath}`;
  const description = `Official Privacy Policy for ${app.name}, published by ${PUBLISHER_NAME}.`;

  return {
    title: `${app.name} Privacy Policy — ${PUBLISHER_NAME}`,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      type: 'article',
      url: canonicalUrl,
      siteName: PUBLISHER_NAME,
      title: `${app.name} Privacy Policy — ${PUBLISHER_NAME}`,
      description,
    },
  };
}

export function buildAppJsonLd(slug: AppSlug, kind: 'landing' | 'privacy'): string {
  const app = getAppEntry(slug);

  if (kind === 'privacy') {
    return JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: `${app.name} Privacy Policy`,
      url: `${SITE_ORIGIN}${app.privacyPath}`,
      isPartOf: {
        '@type': 'WebSite',
        name: PUBLISHER_NAME,
        url: `${SITE_ORIGIN}/apps`,
      },
      publisher: {
        '@type': 'Organization',
        name: PUBLISHER_NAME,
      },
    });
  }

  return JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: app.name,
    applicationCategory: app.applicationCategory,
    operatingSystem: 'Android',
    description: app.shortDescription,
    url: `${SITE_ORIGIN}${app.landingPath}`,
    author: {
      '@type': 'Organization',
      name: PUBLISHER_NAME,
    },
    publisher: {
      '@type': 'Organization',
      name: PUBLISHER_NAME,
    },
  });
}
