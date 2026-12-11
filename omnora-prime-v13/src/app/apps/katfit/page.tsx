import { AppPortalLayout } from '@/components/apps/AppPortalLayout';
import { AppLandingView } from '@/components/apps/AppLandingView';
import { getAppEntry } from '@/data/appsCatalog';
import { buildAppJsonLd, buildAppLandingMetadata } from '@/lib/appsMetadata';

export const metadata = buildAppLandingMetadata('katfit');

export default function KatFitPage() {
  const app = getAppEntry('katfit');

  return (
    <AppPortalLayout app={app} activeTab="landing">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: buildAppJsonLd('katfit', 'landing') }}
      />
      <AppLandingView app={app} />
    </AppPortalLayout>
  );
}
