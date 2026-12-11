import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { AppPortalLayout } from '@/components/apps/AppPortalLayout';
import { AppLandingView } from '@/components/apps/AppLandingView';
import { APP_SLUGS, getAppEntry, isAppSlug } from '@/data/appsCatalog';
import { buildAppJsonLd, buildAppLandingMetadata } from '@/lib/appsMetadata';

export const dynamicParams = false;

export function generateStaticParams(): Array<{ slug: string }> {
  return APP_SLUGS.map((slug) => ({ slug }));
}

interface AppPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: AppPageProps): Promise<Metadata> {
  const { slug } = await params;
  if (!isAppSlug(slug)) {
    return {};
  }
  return buildAppLandingMetadata(slug);
}

export default async function AppDetailPage({ params }: AppPageProps) {
  const { slug } = await params;
  if (!isAppSlug(slug)) {
    notFound();
  }

  const app = getAppEntry(slug);

  return (
    <AppPortalLayout app={app} activeTab="landing">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: buildAppJsonLd(slug, 'landing') }}
      />
      <AppLandingView app={app} />
    </AppPortalLayout>
  );
}
