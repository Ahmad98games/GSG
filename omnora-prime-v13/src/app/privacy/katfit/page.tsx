import { AppPortalLayout } from '@/components/apps/AppPortalLayout';
import { PrivacyPolicyView } from '@/components/apps/PrivacyPolicyView';
import { getAppEntry } from '@/data/appsCatalog';
import { buildAppJsonLd, buildAppPrivacyMetadata } from '@/lib/appsMetadata';

export const metadata = buildAppPrivacyMetadata('katfit');

export default function KatFitPrivacyPage() {
  const app = getAppEntry('katfit');

  return (
    <AppPortalLayout app={app} activeTab="privacy">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: buildAppJsonLd('katfit', 'privacy') }}
      />
      <PrivacyPolicyView app={app} />
    </AppPortalLayout>
  );
}
