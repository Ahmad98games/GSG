import { Capacitor } from '@capacitor/core';
import { App } from '@capacitor/app';
import {
  AppUpdate,
  AppUpdateAvailability,
  FlexibleUpdateInstallStatus,
  type AppUpdateInfo,
} from '@capawesome/capacitor-app-update';

export type UpdateFlowStatus =
  | 'idle'
  | 'checking'
  | 'available_flexible'
  | 'downloading'
  | 'downloaded'
  | 'up_to_date'
  | 'unsupported'
  | 'error';

export interface PlayUpdateState {
  status: UpdateFlowStatus;
  availableVersionCode?: string | number;
  downloadProgress?: number; // 0..100
  message?: string;
}

type UpdateListener = (state: PlayUpdateState) => void;

const listeners = new Set<UpdateListener>();
let currentState: PlayUpdateState = { status: 'idle' };
let lastCheckAt = 0;
let initialized = false;
let appStateHandle: { remove: () => Promise<void> } | null = null;
let flexibleStateHandle: { remove: () => Promise<void> } | null = null;

const CHECK_COOLDOWN_MS = 15 * 60 * 1000; // 15 minutes between foreground auto-checks
const URGENT_PRIORITY_THRESHOLD = 4;      // Play Console priority 4-5 triggers IMMEDIATE
const URGENT_STALENESS_DAYS = 7;          // >= 7 days stale triggers IMMEDIATE

function emit(next: PlayUpdateState) {
  currentState = next;
  listeners.forEach((cb) => {
    try {
      cb(next);
    } catch {}
  });
}

export function subscribeToPlayUpdates(listener: UpdateListener): () => void {
  listeners.add(listener);
  listener(currentState);
  return () => {
    listeners.delete(listener);
  };
}

/**
 * Check Google Play In-App Updates API.
 * Safe no-op on Web, iOS, emulators, or sideloaded non-Play installs.
 */
export async function checkForPlayUpdate(options?: {
  forceImmediate?: boolean;
  bypassCooldown?: boolean;
}): Promise<PlayUpdateState> {
  if (!Capacitor.isNativePlatform() || Capacitor.getPlatform() !== 'android') {
    const unsupported: PlayUpdateState = {
      status: 'unsupported',
      message: 'Play In-App Updates are only available on Android Play Store builds.',
    };
    emit(unsupported);
    return unsupported;
  }

  const now = Date.now();
  if (!options?.bypassCooldown && now - lastCheckAt < CHECK_COOLDOWN_MS) {
    return currentState;
  }
  lastCheckAt = now;

  emit({ status: 'checking' });

  try {
    const info: AppUpdateInfo = await AppUpdate.getAppUpdateInfo();

    if (info.updateAvailability !== AppUpdateAvailability.UPDATE_AVAILABLE) {
      const upToDate: PlayUpdateState = { status: 'up_to_date' };
      emit(upToDate);
      return upToDate;
    }

    const isUrgent =
      Boolean(options?.forceImmediate) ||
      (typeof info.updatePriority === 'number' && info.updatePriority >= URGENT_PRIORITY_THRESHOLD) ||
      (typeof info.clientVersionStalenessDays === 'number' &&
        info.clientVersionStalenessDays >= URGENT_STALENESS_DAYS);

    // 1. IMMEDIATE flow for critical bug fixes / high-priority releases
    if (isUrgent && info.immediateUpdateAllowed) {
      await AppUpdate.performImmediateUpdate();
      return currentState;
    }

    // 2. FLEXIBLE flow for standard releases (background download + restart prompt)
    if (info.flexibleUpdateAllowed) {
      const available: PlayUpdateState = {
        status: 'available_flexible',
        availableVersionCode: info.availableVersionCode,
        message: 'A new version of Noxis Management Hub is available on Google Play.',
      };
      emit(available);
      return available;
    }

    const fallback: PlayUpdateState = { status: 'up_to_date' };
    emit(fallback);
    return fallback;
  } catch (err: any) {
    // Non-Play installs or emulators without Play Store throw here; fail gracefully
    const errState: PlayUpdateState = {
      status: 'error',
      message: err?.message || 'Play Store update check unavailable on this device.',
    };
    emit(errState);
    return errState;
  }
}

export async function startFlexiblePlayUpdate(): Promise<void> {
  if (!Capacitor.isNativePlatform() || Capacitor.getPlatform() !== 'android') return;
  try {
    emit({ ...currentState, status: 'downloading', downloadProgress: 0 });
    await AppUpdate.startFlexibleUpdate();
  } catch (err: any) {
    emit({ status: 'error', message: err?.message || 'Failed to start update download.' });
  }
}

export async function completeFlexiblePlayUpdate(): Promise<void> {
  if (!Capacitor.isNativePlatform() || Capacitor.getPlatform() !== 'android') return;
  try {
    await AppUpdate.completeFlexibleUpdate();
  } catch (err: any) {
    emit({ status: 'error', message: err?.message || 'Failed to restart and apply update.' });
  }
}

/**
 * Initialize foreground/resume listener and flexible download progress listener.
 */
export async function initPlayInAppUpdates(): Promise<() => Promise<void>> {
  if (!Capacitor.isNativePlatform() || Capacitor.getPlatform() !== 'android' || initialized) {
    return async () => {};
  }
  initialized = true;

  try {
    flexibleStateHandle = await AppUpdate.addListener('onFlexibleUpdateStateChange', (state) => {
      if (state.installStatus === FlexibleUpdateInstallStatus.DOWNLOADING) {
        const total = state.totalBytesToDownload || 0;
        const downloaded = state.bytesDownloaded || 0;
        const pct = total > 0 ? Math.round((downloaded / total) * 100) : 0;
        emit({ status: 'downloading', downloadProgress: pct });
      } else if (state.installStatus === FlexibleUpdateInstallStatus.DOWNLOADED) {
        emit({
          status: 'downloaded',
          downloadProgress: 100,
          message: 'Update downloaded. Restart Noxis Management Hub to finish installing.',
        });
      } else if (state.installStatus === FlexibleUpdateInstallStatus.FAILED) {
        emit({ status: 'error', message: 'Update download failed. Please try again.' });
      }
    });

    appStateHandle = await App.addListener('appStateChange', ({ isActive }) => {
      if (isActive) {
        checkForPlayUpdate().catch(() => {});
      }
    });

    // Initial check on boot
    checkForPlayUpdate().catch(() => {});
  } catch (err) {
    console.warn('[PlayInAppUpdates] Init warning:', err);
  }

  return async () => {
    try {
      await flexibleStateHandle?.remove();
      await appStateHandle?.remove();
    } catch {}
    flexibleStateHandle = null;
    appStateHandle = null;
    initialized = false;
  };
}
