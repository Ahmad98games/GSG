import type { Metadata } from 'next';
import Link from 'next/link';
import {
  Activity,
  ArrowRight,
  Gamepad2,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import { AppPortalLayout } from '@/components/apps/AppPortalLayout';
import { OmnoraBrandLogo } from '@/components/apps/OmnoraBrandLogo';
import { APPS_LIST, PUBLISHER_NAME, SITE_ORIGIN } from '@/data/appsCatalog';

export const metadata: Metadata = {
  title: `Mobile Apps — ${PUBLISHER_NAME}`,
  description:
    'Official mobile applications, product pages, and privacy policies published by Omnora Labs: PokiVines and KatFit.',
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
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 space-y-12">
        <section className="space-y-4 max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs font-medium text-slate-300">
            <OmnoraBrandLogo size="sm" showWordmark={false} />
            <span>{PUBLISHER_NAME} Studio Hub</span>
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-white sm:text-5xl">
            Mobile Apps &amp; Privacy Hub
          </h1>

          <p className="text-base text-slate-400 leading-relaxed">
            Dedicated product pages and transparent privacy documentation for
            mobile applications published by {PUBLISHER_NAME}.
          </p>
        </section>

        <section
          aria-label="Omnora Labs applications"
          className="grid gap-6 md:grid-cols-2"
        >
          {APPS_LIST.map((app) => {
            const FallbackIcon = app.slug === 'katfit' ? Activity : Gamepad2;

            return (
              <article
                key={app.slug}
                className={`group flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#0D1017] p-6 sm:p-8 transition-colors ${app.ringClass} space-y-6`}
              >
                <div className="space-y-5">
                  <div className="flex items-start justify-between gap-4">
                    {app.iconSrc ? (
                      <img
                        src={app.iconSrc}
                        alt={`${app.name} icon`}
                        className="h-14 w-14 rounded-2xl border border-white/10 object-cover"
                      />
                    ) : (
                      <div
                        className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/15 bg-white/[0.05]"
                        aria-hidden="true"
                      >
                        <FallbackIcon className={`h-7 w-7 ${app.accentTextClass}`} />
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-end gap-2">
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${app.badgeClass}`}
                      >
                        {app.category}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="text-2xl font-bold tracking-tight text-white">
                        {app.name}
                      </h2>
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400">
                        <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
                        {app.platformLabel}
                      </span>
                    </div>

                    <p className="text-sm font-medium text-slate-200">
                      {app.tagline}
                    </p>
                    <p className="text-sm text-slate-400 leading-relaxed">
                      {app.shortDescription}
                    </p>
                  </div>
                </div>

                <div className="grid gap-3 border-t border-white/[0.08] pt-5 sm:grid-cols-2">
                  <Link
                    href={app.landingPath}
                    className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition-colors ${app.ctaClass}`}
                  >
                    <span>Explore App</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                  <Link
                    href={app.privacyPath}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-xs font-medium text-slate-200 hover:bg-white/[0.08] hover:text-white transition-colors"
                  >
                    <ShieldCheck className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                    <span>Privacy Policy</span>
                  </Link>
                </div>
              </article>
            );
          })}
        </section>
      </div>
    </AppPortalLayout>
  );
}
