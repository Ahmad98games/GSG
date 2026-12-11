import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, ShieldCheck, Smartphone } from 'lucide-react';
import { AppPortalLayout } from '@/components/apps/AppPortalLayout';
import { APPS_LIST, PUBLISHER_NAME, SITE_ORIGIN } from '@/data/appsCatalog';

export const metadata: Metadata = {
  title: `Mobile Apps — ${PUBLISHER_NAME}`,
  description:
    'Official mobile applications, product pages, and privacy policies published by Omnora Labs, including PokiVines, KatFit, and Vineout.',
  alternates: {
    canonical: `${SITE_ORIGIN}/apps`,
  },
  openGraph: {
    type: 'website',
    url: `${SITE_ORIGIN}/apps`,
    siteName: PUBLISHER_NAME,
    title: `Mobile Apps — ${PUBLISHER_NAME}`,
    description:
      'Explore mobile games and fitness apps by Omnora Labs, with direct links to each app overview and privacy policy.',
  },
};

export default function AppsDirectoryPage() {
  return (
    <AppPortalLayout activeTab="directory">
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14 space-y-10">
        <section className="space-y-3 max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            {PUBLISHER_NAME}
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Mobile Apps &amp; Privacy Hub
          </h1>
          <p className="text-base text-slate-600 leading-relaxed">
            Dedicated product pages and transparent privacy documentation for
            mobile applications published by {PUBLISHER_NAME}.
          </p>
        </section>

        <section
          aria-label="Omnora Labs applications"
          className="grid gap-6 md:grid-cols-3"
        >
          {APPS_LIST.map((app) => (
            <article
              key={app.slug}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-6"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  {app.logoUrl ? (
                    <img
                      src={app.logoUrl}
                      alt={`${app.name} icon`}
                      className="h-12 w-12 rounded-xl border border-slate-200 object-cover"
                    />
                  ) : (
                    <div
                      className="flex h-12 w-12 items-center justify-center rounded-xl text-base font-bold text-white"
                      style={{ backgroundColor: app.accentColor }}
                      aria-hidden="true"
                    >
                      {app.name.slice(0, 2).toUpperCase()}
                    </div>
                  )}

                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${app.accentBgClass} ${app.accentTextClass} ${app.accentBorderClass}`}
                  >
                    {app.category}
                  </span>
                </div>

                <div className="space-y-1.5">
                  <h2 className="text-xl font-bold text-slate-900">
                    {app.name}
                  </h2>
                  <p className="text-xs font-medium text-slate-500 inline-flex items-center gap-1">
                    <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
                    {app.platformLabel}
                  </p>
                  <p className="text-sm text-slate-600 leading-relaxed pt-1">
                    {app.shortDescription}
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-2 border-t border-slate-100 pt-4">
                <Link
                  href={app.landingPath}
                  className="inline-flex items-center justify-between rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-slate-800 transition-colors"
                >
                  <span>View {app.name}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
                <Link
                  href={app.privacyPath}
                  className="inline-flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 transition-colors"
                >
                  <span>Privacy Policy</span>
                  <ShieldCheck className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </section>
      </div>
    </AppPortalLayout>
  );
}
