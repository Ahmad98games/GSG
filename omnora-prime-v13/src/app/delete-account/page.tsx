import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Delete Account & Data — Noxis Management Hub | Omnora Labs',
  description:
    'Official account and data deletion instructions for Noxis Management Hub (com.omnoralabs.noxis) by Omnora Labs.',
};

export default function DeleteAccountPage() {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <div className="mx-auto max-w-3xl px-6 py-12">
        <div className="mb-8 flex items-center justify-between border-b border-slate-200 pb-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-red-600">
              Omnora Labs • Account &amp; Data Deletion
            </p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
              Delete Account — Noxis Management Hub
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              App: <strong>Noxis Management Hub</strong> (<code>com.omnoralabs.noxis</code>) · Developer:{' '}
              <strong>Omnora Labs</strong> (Founder: Ahmad Mahboob)
            </p>
          </div>
          <Link
            href="/privacy/noxis-management-hub"
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            Privacy Policy
          </Link>
        </div>

        <div className="space-y-8 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm text-sm leading-relaxed text-slate-700">
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900">
              1. How to Request Deletion of Your Account &amp; Data
            </h2>
            <p>
              You can delete your <strong>Noxis Management Hub</strong> account and all associated data immediately inside the
              app or by submitting a deletion request to Omnora Labs:
            </p>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2">
              <p className="font-semibold text-slate-900">Option A — Instant Deletion Inside the App</p>
              <ol className="list-decimal pl-5 space-y-1">
                <li>Open <strong>Noxis Management Hub</strong> on your Android device.</li>
                <li>Go to <strong>Settings → Data Management &amp; Safety Actions</strong>.</li>
                <li>Tap <strong>Purge Local Cached Data</strong> to permanently erase your local account, username, password hash, and all business records from <code>noxis_local.db</code>.</li>
                <li>If you linked a private Supabase project, go to <strong>Settings → Connect Your Own Supabase</strong> and tap <strong>Disconnect Supabase</strong> (and optionally delete your Supabase project from supabase.com).</li>
              </ol>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2">
              <p className="font-semibold text-slate-900">Option B — Email Deletion Request</p>
              <ol className="list-decimal pl-5 space-y-1">
                <li>Send an email to <strong>support@noxishub.app</strong> with the subject <em>&quot;Delete Account Request — Noxis Management Hub&quot;</em>.</li>
                <li>Include your registered <strong>username</strong> and business name.</li>
                <li>Omnora Labs will verify and process your request within <strong>7 business days</strong> and send confirmation.</li>
              </ol>
              <div className="pt-2">
                <a
                  href="mailto:support@noxishub.app?subject=Delete%20Account%20Request%20-%20Noxis%20Management%20Hub&body=Username%3A%20%0ABusiness%20Name%3A%20%0APlease%20delete%20my%20account%20and%20all%20associated%20data."
                  className="inline-flex items-center rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700"
                >
                  Send Account Deletion Email
                </a>
              </div>
            </div>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900">
              2. Types of Data Deleted vs. Retained &amp; Retention Period
            </h2>
            <ul className="list-disc pl-5 space-y-2">
              <li>
                <strong>Deleted Immediately:</strong> Your account credentials (username and salted password hash in{' '}
                <code>local_accounts</code>), business profile, parties/customers, inventory SKUs, invoices, khata ledger
                entries, worker/karigar records, and cash drawer sessions.
              </li>
              <li>
                <strong>Cloud Synced Data (If Enabled):</strong> Any records stored in your user-connected Supabase project
                (<code>user_accounts</code>, <code>parties</code>, <code>skus</code>, <code>invoices</code>,{' '}
                <code>karigars</code>, <code>khata_entries</code>) are deleted upon request or when you delete your Supabase project.
              </li>
              <li>
                <strong>Data Kept &amp; Retention Period:</strong> Omnora Labs does <strong>not</strong> retain your business
                records on developer servers (<strong>0 days</strong> retention). Support emails requesting account deletion
                are retained only until verification is complete and purged within <strong>30 days</strong>. Advertising
                identifiers handled by Google AdMob follow Google&apos;s standard retention policies.
              </li>
            </ul>
          </section>

          <section className="space-y-2 border-t border-slate-100 pt-6 text-xs text-slate-500">
            <p><strong>Developer:</strong> Omnora Labs (Founder: Ahmad Mahboob)</p>
            <p><strong>Support Email:</strong> support@noxishub.app</p>
            <p><strong>Website:</strong> https://noxishub.app</p>
          </section>
        </div>
      </div>
    </main>
  );
}
