import { AppPortalLayout } from '@/components/apps/AppPortalLayout';
import { AppLandingView } from '@/components/apps/AppLandingView';
import { getAppEntry } from '@/data/appsCatalog';
import { buildAppJsonLd, buildAppLandingMetadata } from '@/lib/appsMetadata';

export const metadata = buildAppLandingMetadata('vineout');

export default function VineoutPage() {
  const app = getAppEntry('vineout');

  return (
    <AppPortalLayout app={app} activeTab="landing">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: buildAppJsonLd('vineout', 'landing') }}
      />
      <AppLandingView app={app} />
    </AppPortalLayout>
  );
}
