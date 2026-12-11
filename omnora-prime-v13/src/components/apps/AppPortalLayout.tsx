import React from 'react';
import Link from 'next/link';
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
  const pageBg = app?.pageBgClass ?? 'bg-[#f8fafc]';

  return (
    <div
      className={`min-h-screen w-full flex flex-col ${pageBg} text-slate-900 selection:bg-slate-900 selection:text-white`}
    >
      <header className="sticky top-0 z-30 border-b border-slate-200/90 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/apps"
              className="inline-flex items-center gap-2.5 text-sm font-semibold tracking-tight text-slate-900 hover:text-slate-700 transition-colors"
            >
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-slate-900 text-xs font-bold text-white">
                OL
              </span>
              <span>{PUBLISHER_NAME}</span>
            </Link>

            {app ? (
              <>
                <span className="text-slate-300" aria-hidden="true">
                  /
                </span>
                <span className="truncate text-sm font-medium text-slate-600">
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
              className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                activeTab === 'directory'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              All Apps
            </Link>

            {app ? (
              <>
                <Link
                  href={app.landingPath}
                  className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                    activeTab === 'landing'
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  Overview
                </Link>
                <Link
                  href={app.privacyPath}
                  className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                    activeTab === 'privacy'
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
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

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl flex-col gap-4 px-4 py-8 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="space-y-1">
            <p className="font-semibold text-slate-800">
              {PUBLISHER_NAME}
            </p>
            <p>
              Support &amp; Publisher Contact:{' '}
              <span className="font-mono text-slate-700">
                {SUPPORT_CONTACT_EMAIL}
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <Link
              href="/apps"
              className="hover:text-slate-900 transition-colors"
            >
              Apps Directory
            </Link>
            {app ? (
              <>
                <Link
                  href={app.landingPath}
                  className="hover:text-slate-900 transition-colors"
                >
                  {app.name} Page
                </Link>
                <Link
                  href={app.privacyPath}
                  className="hover:text-slate-900 transition-colors"
                >
                  {app.name} Privacy Policy
                </Link>
              </>
            ) : null}
          </div>
        </div>
      </footer>
    </div>
  );
}
