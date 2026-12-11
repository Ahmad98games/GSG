import { AppPortalLayout } from '@/components/apps/AppPortalLayout';
import { PrivacyPolicyView } from '@/components/apps/PrivacyPolicyView';
import { getAppEntry } from '@/data/appsCatalog';
import { buildAppJsonLd, buildAppPrivacyMetadata } from '@/lib/appsMetadata';

export const metadata = buildAppPrivacyMetadata('pokivines');

export default function PokiVinesPrivacyPage() {
  const app = getAppEntry('pokivines');

  return (
    <AppPortalLayout app={app} activeTab="privacy">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: buildAppJsonLd('pokivines', 'privacy') }}
      />
      <PrivacyPolicyView app={app} />
    </AppPortalLayout>
  );
}
