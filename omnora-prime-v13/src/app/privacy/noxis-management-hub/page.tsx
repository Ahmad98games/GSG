import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Privacy Policy — Noxis Management Hub | Omnora Labs',
  description:
    'Official Google Play Store Privacy Policy for Noxis Management Hub by Omnora Labs (Founder: Ahmad Mahboob).',
};

export default function NoxisManagementHubPrivacyPage() {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <div className="mx-auto max-w-3xl px-6 py-12">
        <div className="mb-8 flex items-center justify-between border-b border-slate-200 pb-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
              Omnora Labs • Official Privacy Policy
            </p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
              Noxis Management Hub
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Package ID: <code className="rounded bg-slate-200 px-1.5 py-0.5 text-xs">com.omnoralabs.noxis</code> · Effective Date: December 15, 2026
            </p>
          </div>
          <Link
            href="/privacy"
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            All Policies
          </Link>
        </div>

        <div className="space-y-8 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm text-sm leading-relaxed text-slate-700">
          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900">1. Overview &amp; Developer Information</h2>
            <p>
              <strong>Noxis Management Hub</strong> is developed and published by <strong>Omnora Labs</strong>, founded by{' '}
              <strong>Ahmad Mahboob</strong>. We are committed to protecting your privacy and ensuring that your business,
              financial, inventory, and workforce records remain strictly under your control.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900">2. On-Device Data Storage (Standalone First)</h2>
            <p>
              By default, Noxis Management Hub operates as a standalone, offline-first mobile application. All records you
              enter — including customer/supplier parties, inventory SKUs, invoices, khata ledgers, worker wages, and cash
              sessions — are stored locally on your device inside an isolated SQLite database (<code>noxis_local.db</code>).
            </p>
            <p>
              <strong>Zero Shared Developer Backend:</strong> Omnora Labs does not host, view, sell, or access your local
              business data. Android Auto-Backup is disabled (<code>allowBackup=&quot;false&quot;</code>) to prevent unintended
              cross-device data exposure.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900">3. Optional Cloud Sync &amp; PC Hub Linking</h2>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                <strong>User-Owned Cloud (BYO-Supabase):</strong> If you choose to enable cloud sync in Settings, you connect
                your own private Supabase project and authenticate with your Google account. Your credentials are stored in
                hardware-backed encrypted storage (<code>SecureStore</code>), and all database rows are isolated to your
                authenticated user ID via Row Level Security (RLS).
              </li>
              <li>
                <strong>Optional PC Hub Sync:</strong> If you choose to pair with a Noxis Hub desktop computer over your local
                Wi-Fi network, data streams directly between your phone and your own PC without passing through Omnora Labs servers.
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900">4. Advertising (Google AdMob) &amp; Play Services</h2>
            <p>
              Noxis Management Hub uses <strong>Google AdMob</strong> to display Banner, Interstitial, and App Open ads.
              Google AdMob and its partners may collect and process device identifiers (such as the Android Advertising ID /
              <code>AD_ID</code>), IP address, and basic app interaction telemetry in accordance with Google&apos;s Privacy
              Policy to serve and measure ads.
            </p>
            <p>
              The app also uses <strong>Google Play Services</strong> and the <strong>Google Play In-App Updates API</strong>{' '}
              to check for and deliver official app updates safely through Google Play.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900">5. Device Permissions</h2>
            <ul className="list-disc pl-5 space-y-1.5">
              <li><strong>Camera:</strong> Used solely when you scan product barcodes, invoices, or optional PC Hub pairing QR codes.</li>
              <li><strong>Notifications (Android 13+):</strong> Used for built-in local reminders, task alerts, and low-stock/expense notifications.</li>
              <li><strong>Biometrics:</strong> Used optionally if you enable on-device App Lock. Biometric data never leaves your device&apos;s secure enclave.</li>
              <li><strong>Network / Wi-Fi:</strong> Used for optional PC Hub LAN sync, optional user-connected Supabase sync, and AdMob / Play Store services.</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900">6. Data Retention, Export &amp; Deletion</h2>
            <p>
              You have full control over your data at all times. Inside <strong>Settings</strong>, you can export your entire
              local database as a JSON backup, disconnect any linked Supabase cloud account, or permanently purge all local
              data. Uninstalling the app removes the local SQLite database from your device.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900">7. Children&apos;s Privacy</h2>
            <p>
              Noxis Management Hub is business management software and is not intended for or directed at children under the
              age of 13. We do not knowingly collect personal information from children.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900">8. Contact Us</h2>
            <p>
              For privacy questions, data deletion requests, or compliance inquiries, contact:
            </p>
            <div className="rounded-lg bg-slate-50 border border-slate-200 p-4 text-xs space-y-1">
              <p><strong>Company:</strong> Omnora Labs</p>
              <p><strong>Founder:</strong> Ahmad Mahboob</p>
              <p><strong>Email:</strong> support@noxishub.app</p>
              <p><strong>Website:</strong> https://noxishub.app</p>
            </div>
          </section>
        </div>

        <footer className="mt-8 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} Omnora Labs · Founded by Ahmad Mahboob
        </footer>
      </div>
    </main>
  );
}
