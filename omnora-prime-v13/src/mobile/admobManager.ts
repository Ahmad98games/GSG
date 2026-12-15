import { Capacitor, registerPlugin } from '@capacitor/core';

interface AppPlugin {
  addListener(
    eventName: 'appStateChange',
    listenerFunc: (state: { isActive: boolean }) => void
  ): Promise<{ remove: () => Promise<void> }>;
}

const App = registerPlugin<AppPlugin>('App');

export interface AdMobIds {
  appId: string;
  banner: string;
  interstitial: string;
  appOpen: string;
}

interface NativeAdMobPlugin {
  initialize(options?: { initializeForTesting?: boolean }): Promise<void>;
  showBanner(options: {
    adId: string;
    adSize?: string;
    position?: string;
    margin?: number;
    isTesting?: boolean;
  }): Promise<void>;
  removeBanner(): Promise<void>;
  prepareInterstitial(options: { adId: string; isTesting?: boolean }): Promise<void>;
  showInterstitial(): Promise<void>;
  prepareAppOpen?(options: { adId: string; isTesting?: boolean }): Promise<void>;
  showAppOpen?(): Promise<void>;
}

const AdMob = registerPlugin<NativeAdMobPlugin>('AdMob');

const PROD_IDS: AdMobIds = {
  appId: 'ca-app-pub-8531123967455923~4582478800',
  banner: 'ca-app-pub-8531123967455923/3520678570',
  interstitial: 'ca-app-pub-8531123967455923/6965099564',
  appOpen: 'ca-app-pub-8531123967455923/7535945201',
};

// Official Google AdMob Android Test Ad Unit IDs (safe for debug/dev)
const TEST_IDS: AdMobIds = {
  appId: 'ca-app-pub-3940256099942544~3347511713',
  banner: 'ca-app-pub-3940256099942544/6300978111',
  interstitial: 'ca-app-pub-3940256099942544/1033173712',
  appOpen: 'ca-app-pub-3940256099942544/9257395921',
};

const IS_TEST_MODE =
  process.env.NODE_ENV !== 'production' ||
  process.env.NEXT_PUBLIC_ADMOB_TEST_MODE === 'true';

export function getAdMobIds(): AdMobIds {
  return IS_TEST_MODE ? TEST_IDS : PROD_IDS;
}

const APP_OPEN_COOLDOWN_MS = 4 * 60 * 1000;  // 4 minutes
const INTERSTITIAL_COOLDOWN_MS = 90 * 1000;  // 90 seconds

let initialized = false;
let lastAppOpenAt = 0;
let lastInterstitialAt = 0;
let appStateHandle: { remove: () => Promise<void> } | null = null;

/**
 * Initialize Google AdMob SDK safely. Never throws or blocks UI.
 */
export async function initCapacitorAdMob(): Promise<() => Promise<void>> {
  if (!Capacitor.isNativePlatform() || initialized) {
    return async () => {};
  }
  initialized = true;

  try {
    await AdMob.initialize({
      initializeForTesting: IS_TEST_MODE,
    });

    preloadInterstitial().catch(() => {});

    appStateHandle = await App.addListener('appStateChange', ({ isActive }) => {
      if (isActive) {
        maybeShowAppOpenAd().catch(() => {});
      }
    });
  } catch (err) {
    console.warn('[AdMob] Initialization failed (non-blocking):', err);
  }

  return async () => {
    try {
      await appStateHandle?.remove();
    } catch {}
    appStateHandle = null;
    initialized = false;
  };
}

export async function showAdMobBanner(): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;
  try {
    const ids = getAdMobIds();
    await AdMob.showBanner({
      adId: ids.banner,
      adSize: 'ADAPTIVE_BANNER',
      position: 'BOTTOM_CENTER',
      margin: 0,
      isTesting: IS_TEST_MODE,
    });
  } catch (err) {
    console.warn('[AdMob] Banner load failed (non-blocking):', err);
  }
}

export async function removeAdMobBanner(): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;
  await AdMob.removeBanner().catch(() => {});
}

export async function preloadInterstitial(): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;
  try {
    const ids = getAdMobIds();
    await AdMob.prepareInterstitial({
      adId: ids.interstitial,
      isTesting: IS_TEST_MODE,
    });
  } catch {
    // Non-blocking
  }
}

export async function showInterstitialIfReady(): Promise<boolean> {
  if (!Capacitor.isNativePlatform()) return false;
  const now = Date.now();
  if (now - lastInterstitialAt < INTERSTITIAL_COOLDOWN_MS) return false;

  try {
    lastInterstitialAt = now;
    await AdMob.showInterstitial();
    preloadInterstitial().catch(() => {});
    return true;
  } catch {
    preloadInterstitial().catch(() => {});
    return false;
  }
}

/**
 * App Open Ad with 4-minute foreground cooldown.
 */
export async function maybeShowAppOpenAd(): Promise<boolean> {
  if (!Capacitor.isNativePlatform()) return false;
  const now = Date.now();
  if (now - lastAppOpenAt < APP_OPEN_COOLDOWN_MS) return false;

  try {
    const ids = getAdMobIds();
    lastAppOpenAt = now;
    if (typeof AdMob.prepareAppOpen === 'function' && typeof AdMob.showAppOpen === 'function') {
      await AdMob.prepareAppOpen({ adId: ids.appOpen, isTesting: IS_TEST_MODE });
      await AdMob.showAppOpen();
      return true;
    }
    return false;
  } catch {
    return false;
  }
}
