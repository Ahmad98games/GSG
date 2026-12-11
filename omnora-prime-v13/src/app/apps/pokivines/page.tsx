import { AppPortalLayout } from '@/components/apps/AppPortalLayout';
import { AppLandingView } from '@/components/apps/AppLandingView';
import { getAppEntry } from '@/data/appsCatalog';
import { buildAppJsonLd, buildAppLandingMetadata } from '@/lib/appsMetadata';

export const metadata = buildAppLandingMetadata('pokivines');

export default function PokiVinesPage() {
  const app = getAppEntry('pokivines');

  return (
    <AppPortalLayout app={app} activeTab="landing">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: buildAppJsonLd('pokivines', 'landing') }}
      />
      <AppLandingView app={app} />
    </AppPortalLayout>
  );
}
