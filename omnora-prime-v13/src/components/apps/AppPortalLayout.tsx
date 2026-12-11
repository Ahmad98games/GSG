import React from 'react';
import Link from 'next/link';
import { OmnoraBrandLogo } from '@/components/apps/OmnoraBrandLogo';
import {
  PUBLISHER_NAME,
  SUPPORT_CONTACT_EMAIL,
  type AppCatalogEntry,
} from '@/data/appsCatalog';

interface AppPortalLayoutProps {
  children: React.ReactNode;
  app?: AppCatalogEntry;
  activeTab?: 'landing' | 'privacy' | 'directory';
}

export function AppPortalLayout({
  children,
  app,
  activeTab = 'directory',
}: AppPortalLayoutProps) {
  return (
    <div className="min-h-screen w-full flex flex-col bg-[#090A0F] text-slate-100 selection:bg-white selection:text-slate-950">
      <header className="sticky top-0 z-30 border-b border-white/[0.08] bg-[#090A0F]/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/apps"
              className="inline-flex items-center hover:opacity-90 transition-opacity"
            >
              <OmnoraBrandLogo size="sm" />
            </Link>

            {app ? (
              <>
                <span className="text-slate-600" aria-hidden="true">
                  /
                </span>
                <span className="truncate text-sm font-medium text-slate-300">
                  {app.name}
                </span>
              </>
            ) : null}
          </div>

          <nav
            aria-label="App navigation"
            className="flex items-center gap-1.5 sm:gap-2"
          >
            <Link
              href="/apps"
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                activeTab === 'directory'
                  ? 'bg-white/10 text-white ring-1 ring-white/15'
                  : 'text-slate-400 hover:bg-white/[0.05] hover:text-white'
              }`}
            >
              Apps
            </Link>

            {app ? (
              <>
                <Link
                  href={app.landingPath}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                    activeTab === 'landing'
                      ? 'bg-white/10 text-white ring-1 ring-white/15'
                      : 'text-slate-400 hover:bg-white/[0.05] hover:text-white'
                  }`}
                >
                  Overview
                </Link>
                <Link
                  href={app.privacyPath}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                    activeTab === 'privacy'
                      ? 'bg-white/10 text-white ring-1 ring-white/15'
                      : 'text-slate-400 hover:bg-white/[0.05] hover:text-white'
                  }`}
                >
                  Privacy Policy
                </Link>
              </>
            ) : null}
          </nav>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-white/[0.08] bg-[#0B0D13]">
        <div className="mx-auto flex max-w-6xl flex-col gap-5 px-4 py-8 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="space-y-2">
            <OmnoraBrandLogo size="sm" />
            <p className="text-slate-400">
              Published by <span className="text-slate-200">{PUBLISHER_NAME}</span>{' '}
              &middot; Support:{' '}
              <a
                href={`mailto:${SUPPORT_CONTACT_EMAIL}`}
                className="text-slate-200 underline decoration-white/20 underline-offset-4 hover:text-white transition-colors"
              >
                {SUPPORT_CONTACT_EMAIL}
              </a>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs">
            <Link
              href="/apps"
              className="text-slate-400 hover:text-white transition-colors"
            >
              All Apps
            </Link>
            {app ? (
              <>
                <Link
                  href={app.landingPath}
                  className="text-slate-400 hover:text-white transition-colors"
                >
                  {app.name}
                </Link>
                <Link
                  href={app.privacyPath}
                  className="text-slate-400 hover:text-white transition-colors"
                >
                  Privacy Policy
                </Link>
              </>
            ) : (
              <>
                <Link
                  href="/apps/pokivines"
                  className="text-slate-400 hover:text-white transition-colors"
                >
                  PokiVines
                </Link>
                <Link
                  href="/apps/katfit"
                  className="text-slate-400 hover:text-white transition-colors"
                >
                  KatFit
                </Link>
              </>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
}
