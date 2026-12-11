import React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import { PUBLISHER_NAME, type AppCatalogEntry } from '@/data/appsCatalog';

interface AppLandingViewProps {
  app: AppCatalogEntry;
}

export function AppLandingView({ app }: AppLandingViewProps) {
  const isPlaceholderStore = app.storeUrl.startsWith('[');

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14 space-y-14">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
        <div
          className="absolute inset-x-0 top-0 h-1.5"
          style={{ backgroundColor: app.accentColor }}
          aria-hidden="true"
        />
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div className="space-y-5 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2.5">
              <span
                className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium ${app.accentBgClass} ${app.accentTextClass} ${app.accentBorderClass}`}
              >
                {app.category}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600">
                <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
                {app.platformLabel}
              </span>
              <span className="inline-flex items-center rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-500">
                {app.statusBadge}
              </span>
            </div>

            <div className="flex items-center gap-4">
              {app.logoUrl ? (
                <img
                  src={app.logoUrl}
                  alt={`${app.name} app icon`}
                  className="h-16 w-16 rounded-2xl border border-slate-200 object-cover shadow-xs sm:h-20 sm:w-20"
                />
              ) : (
                <div
                  className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-slate-200 text-2xl font-bold text-white shadow-xs sm:h-20 sm:w-20"
                  style={{ backgroundColor: app.accentColor }}
                  aria-hidden="true"
                >
                  {app.name.slice(0, 2).toUpperCase()}
                </div>
              )}

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  By {PUBLISHER_NAME}
                </p>
                <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                  {app.name}
                </h1>
              </div>
            </div>

            <p className="text-lg font-medium text-slate-700 leading-relaxed">
              {app.tagline}
            </p>
            <p className="text-sm text-slate-600 leading-relaxed">
              {app.heroSummary}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              {isPlaceholderStore ? (
                <span
                  className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium text-white shadow-xs ${app.ctaBgClass}`}
                  title="Replace [PLAY_STORE_URL_PLACEHOLDER] in src/data/appsCatalog.ts once live"
                >
                  <span>Google Play</span>
                  <span className="rounded bg-white/20 px-1.5 py-0.5 font-mono text-[11px]">
                    {app.storeUrl}
                  </span>
                </span>
              ) : (
                <a
                  href={app.storeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-medium text-white shadow-xs transition-colors ${app.ctaBgClass}`}
                >
                  <span>Get on Google Play</span>
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
              )}

              <Link
                href={app.privacyPath}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors"
              >
                <ShieldCheck className="h-4 w-4 text-slate-500" aria-hidden="true" />
                <span>Privacy Policy</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Visual Showcase Slots */}
      <section aria-labelledby="showcase-heading" className="space-y-4">
        <div className="flex items-baseline justify-between gap-4">
          <h2
            id="showcase-heading"
            className="text-xl font-semibold tracking-tight text-slate-900"
          >
            App Preview
          </h2>
          <span className="text-xs text-slate-500">
            Ready for production screenshots
          </span>
        </div>

        <div
          className={`grid gap-5 ${
            app.showcaseFrames.length >= 3
              ? 'sm:grid-cols-3'
              : app.showcaseFrames.length === 2
              ? 'md:grid-cols-2'
              : 'grid-cols-1'
          }`}
        >
          {app.showcaseFrames.map((frame) => (
            <div
              key={frame.label}
              className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs space-y-3"
            >
              <div
                className={`${frame.aspect} w-full rounded-lg border border-dashed border-slate-300 bg-slate-50 flex flex-col items-center justify-center p-6 text-center`}
              >
                <p className="text-sm font-semibold text-slate-700">
                  {frame.label}
                </p>
                <p className="mt-1.5 max-w-xs text-xs text-slate-500 leading-relaxed">
                  {frame.caption}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* How It Plays / Core Experience */}
      <section aria-labelledby="highlights-heading" className="space-y-5">
        <h2
          id="highlights-heading"
          className="text-xl font-semibold tracking-tight text-slate-900"
        >
          {app.highlightsHeading}
        </h2>

        <div className="grid gap-5 md:grid-cols-3">
          {app.highlights.map((item) => (
            <div
              key={item.step}
              className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-2.5"
            >
              <span
                className={`inline-block font-mono text-xs font-semibold ${app.accentTextClass}`}
              >
                {item.step}
              </span>
              <h3 className="text-base font-semibold text-slate-900">
                {item.title}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Key Features Grid */}
      <section aria-labelledby="features-heading" className="space-y-5">
        <h2
          id="features-heading"
          className="text-xl font-semibold tracking-tight text-slate-900"
        >
          Key Features
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">
          {app.features.map((feature) => (
            <div
              key={feature.title}
              className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <CheckCircle2
                className={`mt-0.5 h-5 w-5 shrink-0 ${app.accentTextClass}`}
                aria-hidden="true"
              />
              <div className="space-y-1">
                <h3 className="text-sm font-semibold text-slate-900">
                  {feature.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Privacy & Store CTA */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h2 className="text-base font-semibold text-slate-900">
            Data Transparency &amp; Support
          </h2>
          <p className="text-sm text-slate-600">
            Review how {app.name} handles local storage, permissions, and optional
            services.
          </p>
        </div>

        <Link
          href={app.privacyPath}
          className="inline-flex items-center gap-2 self-start rounded-lg border border-slate-300 bg-slate-50 px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-100 transition-colors"
        >
          <span>Read {app.name} Privacy Policy</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </section>
    </div>
  );
}
