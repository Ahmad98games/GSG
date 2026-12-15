'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Download, RefreshCw, X } from 'lucide-react';
import { initLocalNotifications } from '@/mobile/localNotifications';
import {
  initPlayInAppUpdates,
  subscribeToPlayUpdates,
  startFlexiblePlayUpdate,
  completeFlexiblePlayUpdate,
  type PlayUpdateState,
} from '@/mobile/playInAppUpdates';
import { initCapacitorAdMob, showAdMobBanner, removeAdMobBanner } from '@/mobile/admobManager';

export function CapacitorBridgeProvider() {
  const router = useRouter();
  const [updateState, setUpdateState] = useState<PlayUpdateState>({ status: 'idle' });
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    let cleanupNotifications: (() => Promise<void>) | null = null;
    let cleanupUpdates: (() => Promise<void>) | null = null;
    let cleanupAdMob: (() => Promise<void>) | null = null;
    let unsubUpdateState: (() => void) | null = null;

    (async () => {
      cleanupNotifications = await initLocalNotifications((route) => {
        router.push(route);
      });

      unsubUpdateState = subscribeToPlayUpdates((st) => {
        setUpdateState(st);
        if (st.status === 'downloaded') {
          setDismissed(false);
        }
      });
      cleanupUpdates = await initPlayInAppUpdates();

      cleanupAdMob = await initCapacitorAdMob();
      await showAdMobBanner();
    })();

    return () => {
      unsubUpdateState?.();
      cleanupNotifications?.().catch(() => {});
      cleanupUpdates?.().catch(() => {});
      cleanupAdMob?.().catch(() => {});
      removeAdMobBanner().catch(() => {});
    };
  }, [router]);

  if (
    dismissed ||
    (updateState.status !== 'available_flexible' &&
      updateState.status !== 'downloading' &&
      updateState.status !== 'downloaded')
  ) {
    return null;
  }

  return (
    <div className="fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-md rounded-xl border border-slate-200 bg-white p-3.5 shadow-lg">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <div className="mt-0.5 rounded-lg bg-blue-50 p-2 text-blue-600">
            {updateState.status === 'downloaded' ? (
              <RefreshCw className="h-4 w-4" />
            ) : (
              <Download className="h-4 w-4" />
            )}
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900">
              {updateState.status === 'downloaded'
                ? 'Update ready to install'
                : updateState.status === 'downloading'
                ? `Downloading update (${updateState.downloadProgress ?? 0}%)...`
                : 'New update available'}
            </p>
            <p className="text-xs text-slate-500">
              {updateState.message || 'Noxis Management Hub update via Google Play.'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setDismissed(true)}
          className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          aria-label="Dismiss update banner"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {updateState.status !== 'downloading' && (
        <div className="mt-3 flex justify-end gap-2">
          <button
            type="button"
            onClick={() => setDismissed(true)}
            className="rounded-lg px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100"
          >
            Later
          </button>
          {updateState.status === 'available_flexible' ? (
            <button
              type="button"
              onClick={() => startFlexiblePlayUpdate()}
              className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
            >
              Download Update
            </button>
          ) : (
            <button
              type="button"
              onClick={() => completeFlexiblePlayUpdate()}
              className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
            >
              Restart & Install
            </button>
          )}
        </div>
      )}
    </div>
  );
}
