import React from 'react';
import Link from 'next/link';
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  Gamepad2,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import { OmnoraBrandLogo } from '@/components/apps/OmnoraBrandLogo';
import { PUBLISHER_NAME, type AppCatalogEntry } from '@/data/appsCatalog';

interface AppLandingViewProps {
  app: AppCatalogEntry;
}

export function AppLandingView({ app }: AppLandingViewProps) {
  const isPlaceholderStore = app.storeUrl.startsWith('[');
  const FallbackIcon = app.slug === 'katfit' ? Activity : Gamepad2;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-16 space-y-14">
      {/* Studio Product Hero */}
      <section className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0D1017] p-6 sm:p-10">
        <div
          className="pointer-events-none absolute -top-24 right-0 h-64 w-64 rounded-full blur-3xl opacity-15"
          style={{ backgroundColor: app.accentHex }}
          aria-hidden="true"
        />

        <div className="relative flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-6 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2.5">
              <span
                className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium ${app.badgeClass}`}
              >
                {app.category}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs font-medium text-slate-300">
                <Smartphone className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                {app.platformLabel}
              </span>
              <span className="inline-flex items-center rounded-full border border-white/10 bg-white/[0.02] px-3 py-1 text-xs font-medium text-slate-400">
                {app.statusBadge}
              </span>
            </div>

            <div className="flex items-center gap-4">
              {app.iconSrc ? (
                <img
                  src={app.iconSrc}
                  alt={`${app.name} app icon`}
                  className="h-16 w-16 rounded-2xl border border-white/10 object-cover shadow-lg sm:h-20 sm:w-20"
                />
              ) : (
                <div
                  className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-white/[0.05] sm:h-20 sm:w-20"
                  aria-hidden="true"
                >
                  <FallbackIcon
                    className={`h-8 w-8 sm:h-9 sm:w-9 ${app.accentTextClass}`}
                  />
                </div>
              )}

              <div className="space-y-1">
                <div className="inline-flex items-center gap-2 text-xs font-medium text-slate-400">
                  <OmnoraBrandLogo size="sm" showWordmark={false} />
                  <span>{PUBLISHER_NAME}</span>
                </div>
                <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
                  {app.name}
                </h1>
              </div>
            </div>

            <p className="text-lg font-medium text-slate-200 leading-relaxed">
              {app.tagline}
            </p>
            <p className="text-sm text-slate-400 leading-relaxed">
              {app.heroSummary}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              {isPlaceholderStore ? (
                <span
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ${app.ctaClass}`}
                  title="Replace [PLAY_STORE_URL_PLACEHOLDER] in src/data/appsCatalog.ts once live"
                >
                  <span>Google Play</span>
                  <span className="rounded-md bg-black/20 px-2 py-0.5 font-mono text-[11px]">
                    {app.storeUrl}
                  </span>
                </span>
              ) : (
                <a
                  href={app.storeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition-colors ${app.ctaClass}`}
                >
                  <span>Get on Google Play</span>
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
              )}

              <Link
                href={app.privacyPath}
                className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm font-medium text-slate-200 hover:bg-white/[0.08] hover:text-white transition-colors"
              >
                <ShieldCheck className="h-4 w-4 text-slate-400" aria-hidden="true" />
                <span>Privacy Policy</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Preview Frames */}
      <section aria-labelledby="showcase-heading" className="space-y-5">
        <div className="flex items-baseline justify-between gap-4">
          <h2
            id="showcase-heading"
            className="text-xl font-semibold tracking-tight text-white"
          >
            Product Preview
          </h2>
          <span className="text-xs text-slate-500">
            Screenshot preview frames
          </span>
        </div>

        <div
          className={`grid gap-5 ${
            app.showcaseFrames.length >= 3
              ? 'sm:grid-cols-3'
              : 'md:grid-cols-2'
          }`}
        >
          {app.showcaseFrames.map((frame) => (
            <div
              key={frame.label}
              className="rounded-2xl border border-white/[0.08] bg-[#0D1017] p-4"
            >
              <div
                className={`${frame.aspect} w-full rounded-xl border border-dashed border-white/10 bg-[#090A0F] flex flex-col items-center justify-center p-6 text-center`}
              >
                <p className="text-sm font-semibold text-slate-200">
                  {frame.label}
                </p>
                <p className="mt-2 max-w-xs text-xs text-slate-500 leading-relaxed">
                  {frame.caption}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Highlights */}
      <section aria-labelledby="highlights-heading" className="space-y-5">
        <h2
          id="highlights-heading"
          className="text-xl font-semibold tracking-tight text-white"
        >
          {app.highlightsHeading}
        </h2>

        <div className="grid gap-5 md:grid-cols-3">
          {app.highlights.map((item) => (
            <div
              key={item.step}
              className="rounded-2xl border border-white/[0.08] bg-[#0D1017] p-6 space-y-2.5"
            >
              <span
                className={`inline-block font-mono text-xs font-semibold ${app.accentTextClass}`}
              >
                {item.step}
              </span>
              <h3 className="text-base font-semibold text-white">
                {item.title}
              </h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Feature Bento Grid */}
      <section aria-labelledby="features-heading" className="space-y-5">
        <h2
          id="features-heading"
          className="text-xl font-semibold tracking-tight text-white"
        >
          Key Capabilities
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">
          {app.features.map((feature) => (
            <div
              key={feature.title}
              className="flex items-start gap-3.5 rounded-2xl border border-white/[0.08] bg-[#0D1017] p-5"
            >
              <CheckCircle2
                className={`mt-0.5 h-5 w-5 shrink-0 ${app.accentTextClass}`}
                aria-hidden="true"
              />
              <div className="space-y-1">
                <h3 className="text-sm font-semibold text-white">
                  {feature.title}
                </h3>
                <p className="text-sm text-slate-400 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Legal & Compliance Card */}
      <section className="rounded-2xl border border-white/[0.08] bg-[#0D1017] p-6 sm:p-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h2 className="text-base font-semibold text-white">
            Privacy &amp; Data Compliance
          </h2>
          <p className="text-sm text-slate-400">
            Review how {app.name} handles local storage, permissions, and optional
            services.
          </p>
        </div>

        <Link
          href={app.privacyPath}
          className="inline-flex items-center gap-2 self-start rounded-xl border border-white/10 bg-white/[0.05] px-4 py-2.5 text-sm font-medium text-white hover:bg-white/[0.1] transition-colors"
        >
          <span>Read {app.name} Privacy Policy</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </section>
    </div>
  );
}
