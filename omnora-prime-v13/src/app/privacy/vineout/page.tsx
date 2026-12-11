import { AppPortalLayout } from '@/components/apps/AppPortalLayout';
import { PrivacyPolicyView } from '@/components/apps/PrivacyPolicyView';
import { getAppEntry } from '@/data/appsCatalog';
import { buildAppJsonLd, buildAppPrivacyMetadata } from '@/lib/appsMetadata';

export const metadata = buildAppPrivacyMetadata('vineout');

export default function VineoutPrivacyPage() {
  const app = getAppEntry('vineout');

  return (
    <AppPortalLayout app={app} activeTab="privacy">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: buildAppJsonLd('vineout', 'privacy') }}
      />
      <PrivacyPolicyView app={app} />
    </AppPortalLayout>
  );
}
