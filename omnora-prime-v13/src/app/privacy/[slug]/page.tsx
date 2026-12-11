import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { AppPortalLayout } from '@/components/apps/AppPortalLayout';
import { PrivacyPolicyView } from '@/components/apps/PrivacyPolicyView';
import { APP_SLUGS, getAppEntry, isAppSlug } from '@/data/appsCatalog';
import { buildAppJsonLd, buildAppPrivacyMetadata } from '@/lib/appsMetadata';

export const dynamicParams = false;

export function generateStaticParams(): Array<{ slug: string }> {
  return APP_SLUGS.map((slug) => ({ slug }));
}

interface PrivacyPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: PrivacyPageProps): Promise<Metadata> {
  const { slug } = await params;
  if (!isAppSlug(slug)) {
    return {};
  }
  return buildAppPrivacyMetadata(slug);
}

export default async function AppPrivacyPage({ params }: PrivacyPageProps) {
  const { slug } = await params;
  if (!isAppSlug(slug)) {
    notFound();
  }

  const app = getAppEntry(slug);

  return (
    <AppPortalLayout app={app} activeTab="privacy">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: buildAppJsonLd(slug, 'privacy') }}
      />
      <PrivacyPolicyView app={app} />
    </AppPortalLayout>
  );
}
