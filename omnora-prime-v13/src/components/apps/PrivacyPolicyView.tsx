import React from 'react';
import Link from 'next/link';
import { ArrowLeft, Info } from 'lucide-react';
import { PUBLISHER_NAME, type AppCatalogEntry } from '@/data/appsCatalog';

interface PrivacyPolicyViewProps {
  app: AppCatalogEntry;
}

export function PrivacyPolicyView({ app }: PrivacyPolicyViewProps) {
  const { privacy } = app;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14 space-y-10">
      {/* Header & Metadata Card */}
      <header className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8 space-y-5">
        <div
          className="absolute inset-x-0 top-0 h-1.5"
          style={{ backgroundColor: app.accentColor }}
          aria-hidden="true"
        />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span
            className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium ${app.accentBgClass} ${app.accentTextClass} ${app.accentBorderClass}`}
          >
            Privacy Policy
          </span>

          <Link
            href={app.landingPath}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to {app.name}</span>
          </Link>
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {app.name} — Privacy Policy
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            {privacy.summary}
          </p>
        </div>

        <dl className="grid gap-4 border-t border-slate-200 pt-5 text-sm sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <dt className="text-xs font-medium uppercase tracking-wider text-slate-500">
              Application
            </dt>
            <dd className="mt-1 font-semibold text-slate-900">{app.name}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wider text-slate-500">
              Developer / Controller
            </dt>
            <dd className="mt-1 font-semibold text-slate-900">
              {PUBLISHER_NAME}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wider text-slate-500">
              Effective Date
            </dt>
            <dd className="mt-1 font-mono text-xs font-medium text-slate-800">
              {privacy.effectiveDate}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wider text-slate-500">
              Contact Email
            </dt>
            <dd className="mt-1 font-mono text-xs font-medium text-slate-800 break-all">
              {privacy.contactEmail}
            </dd>
          </div>
        </dl>
      </header>

      {/* Table of Contents */}
      <nav
        aria-label="Privacy policy table of contents"
        className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
      >
        <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">
          Contents
        </h2>
        <ul className="grid gap-2 text-sm sm:grid-cols-2">
          {privacy.sections.map((section) => (
            <li key={section.id}>
              <a
                href={`#${section.id}`}
                className="text-slate-700 hover:text-slate-900 hover:underline underline-offset-4"
              >
                {section.title}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      {/* Policy Sections */}
      <article className="space-y-6">
        {privacy.sections.map((section) => (
          <section
            key={section.id}
            id={section.id}
            className="scroll-mt-24 rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-3"
          >
            <h2 className="text-lg font-semibold text-slate-900">
              {section.title}
            </h2>

            {section.paragraphs.map((paragraph, idx) => (
              <p
                key={idx}
                className="text-sm text-slate-600 leading-relaxed"
              >
                {paragraph}
              </p>
            ))}

            {section.bullets && section.bullets.length > 0 ? (
              <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-600 leading-relaxed">
                {section.bullets.map((bullet, idx) => (
                  <li key={idx}>{bullet}</li>
                ))}
              </ul>
            ) : null}

            {section.note ? (
              <div className="mt-3 flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50/70 p-3.5 text-xs text-amber-900 leading-relaxed">
                <Info
                  className="mt-0.5 h-4 w-4 shrink-0 text-amber-700"
                  aria-hidden="true"
                />
                <span>{section.note}</span>
              </div>
            ) : null}
          </section>
        ))}
      </article>
    </div>
  );
}
