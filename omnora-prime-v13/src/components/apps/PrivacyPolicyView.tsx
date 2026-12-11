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
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14 space-y-10">
      {/* Header & Metadata Card */}
      <header className="rounded-2xl border border-white/[0.08] bg-[#0D1017] p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span
            className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium ${app.badgeClass}`}
          >
            Privacy Policy
          </span>

          <Link
            href={app.landingPath}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to {app.name}</span>
          </Link>
        </div>

        <div className="space-y-2 max-w-3xl">
          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            {app.name} — Privacy Policy
          </h1>
          <p className="text-sm text-slate-300 leading-relaxed">
            {privacy.summary}
          </p>
        </div>

        <dl className="grid gap-4 border-t border-white/[0.08] pt-5 text-sm sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <dt className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
              Application
            </dt>
            <dd className="mt-1 font-semibold text-white">{app.name}</dd>
          </div>
          <div>
            <dt className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
              Developer / Controller
            </dt>
            <dd className="mt-1 font-semibold text-white">{PUBLISHER_NAME}</dd>
          </div>
          <div>
            <dt className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
              Effective Date
            </dt>
            <dd className="mt-1 font-mono text-xs font-medium text-slate-300">
              {privacy.effectiveDate}
            </dd>
          </div>
          <div>
            <dt className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
              Contact Email
            </dt>
            <dd className="mt-1 font-mono text-xs font-medium text-slate-200 break-all">
              <a
                href={`mailto:${privacy.contactEmail}`}
                className="underline decoration-white/20 underline-offset-4 hover:text-white transition-colors"
              >
                {privacy.contactEmail}
              </a>
            </dd>
          </div>
        </dl>
      </header>

      {/* Two-Column Reading Experience */}
      <div className="grid gap-8 lg:grid-cols-[240px_1fr] lg:items-start">
        <aside className="lg:sticky lg:top-20 rounded-2xl border border-white/[0.08] bg-[#0D1017] p-5">
          <h2 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-3">
            On this page
          </h2>
          <nav aria-label="Privacy policy table of contents">
            <ul className="space-y-2 text-xs">
              {privacy.sections.map((section) => (
                <li key={section.id}>
                  <a
                    href={`#${section.id}`}
                    className="block rounded-md px-2 py-1 text-slate-400 hover:bg-white/[0.05] hover:text-white transition-colors"
                  >
                    {section.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </aside>

        <article className="space-y-5">
          {privacy.sections.map((section) => (
            <section
              key={section.id}
              id={section.id}
              className="scroll-mt-24 rounded-2xl border border-white/[0.08] bg-[#0D1017] p-6 space-y-3"
            >
              <h2 className="text-lg font-semibold text-white">
                {section.title}
              </h2>

              {section.paragraphs.map((paragraph, idx) => (
                <p
                  key={idx}
                  className="text-sm text-slate-300 leading-relaxed"
                >
                  {paragraph}
                </p>
              ))}

              {section.bullets && section.bullets.length > 0 ? (
                <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-300 leading-relaxed">
                  {section.bullets.map((bullet, idx) => (
                    <li key={idx}>{bullet}</li>
                  ))}
                </ul>
              ) : null}

              {section.note ? (
                <div className="mt-3 flex items-start gap-2.5 rounded-xl border border-amber-500/25 bg-amber-500/10 p-3.5 text-xs text-amber-200 leading-relaxed">
                  <Info
                    className="mt-0.5 h-4 w-4 shrink-0 text-amber-400"
                    aria-hidden="true"
                  />
                  <span>{section.note}</span>
                </div>
              ) : null}
            </section>
          ))}
        </article>
      </div>
    </div>
  );
}
