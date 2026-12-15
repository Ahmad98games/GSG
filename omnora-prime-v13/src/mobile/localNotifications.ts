import { Capacitor, registerPlugin } from '@capacitor/core';

export type NotificationCategory = 'task' | 'expense' | 'stock' | 'general';

export interface NotificationPreferences {
  enabled: boolean;
  taskReminders: boolean;
  expenseAlerts: boolean;
  lowStockAlerts: boolean;
}

export interface LocalNotificationPayload {
  id?: number;
  title: string;
  body: string;
  category?: NotificationCategory;
  route?: string;
  scheduleAt?: Date;
  extra?: Record<string, unknown>;
}

interface LocalNotificationsPlugin {
  checkPermissions(): Promise<{ display: string }>;
  requestPermissions(): Promise<{ display: string }>;
  createChannel(channel: {
    id: string;
    name: string;
    description?: string;
    importance?: number;
    visibility?: number;
    vibration?: boolean;
    sound?: string;
  }): Promise<void>;
  schedule(options: {
    notifications: Array<{
      id: number;
      title: string;
      body: string;
      channelId?: string;
      extra?: Record<string, unknown>;
      schedule?: { at: Date; allowWhileIdle?: boolean };
    }>;
  }): Promise<void>;
  getPending(): Promise<{ notifications: Array<{ id: number }> }>;
  cancel(options: { notifications: Array<{ id: number }> }): Promise<void>;
  addListener(
    eventName: 'localNotificationActionPerformed',
    listenerFunc: (action: { notification?: { extra?: Record<string, unknown> } }) => void
  ): Promise<{ remove: () => Promise<void> }>;
}

const LocalNotifications = registerPlugin<LocalNotificationsPlugin>('LocalNotifications');

const PREFS_STORAGE_KEY = 'noxis_mobile_notification_prefs_v1';

const DEFAULT_PREFS: NotificationPreferences = {
  enabled: true,
  taskReminders: true,
  expenseAlerts: true,
  lowStockAlerts: true,
};

const CHANNELS = [
  {
    id: 'noxis_alerts',
    name: 'Operational & Expense Alerts',
    description: 'High-priority alerts for expenses, payments, and low stock',
    importance: 4,
    visibility: 1,
    vibration: true,
    sound: 'default',
  },
  {
    id: 'noxis_tasks',
    name: 'Task & Shift Reminders',
    description: 'Scheduled reminders for production tasks and follow-ups',
    importance: 3,
    visibility: 1,
    vibration: true,
    sound: 'default',
  },
  {
    id: 'noxis_updates',
    name: 'App Updates',
    description: 'Notifications when a new Noxis Management Hub update is ready',
    importance: 3,
    visibility: 1,
    vibration: false,
  },
];

let initialized = false;
let actionListenerHandle: { remove: () => Promise<void> } | null = null;
let routeNavigator: ((route: string) => void) | null = null;

function generateSafeId(): number {
  return Math.floor(100000 + (Date.now() % 899999));
}

export function getNotificationPreferences(): NotificationPreferences {
  if (typeof window === 'undefined') return DEFAULT_PREFS;
  try {
    const raw = window.localStorage.getItem(PREFS_STORAGE_KEY);
    if (!raw) return DEFAULT_PREFS;
    return { ...DEFAULT_PREFS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_PREFS;
  }
}

export function setNotificationPreferences(
  partial: Partial<NotificationPreferences>
): NotificationPreferences {
  const next = { ...getNotificationPreferences(), ...partial };
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
  }
  return next;
}

function isCategoryAllowed(category: NotificationCategory, prefs: NotificationPreferences): boolean {
  if (!prefs.enabled) return false;
  if (category === 'task') return prefs.taskReminders;
  if (category === 'expense') return prefs.expenseAlerts;
  if (category === 'stock') return prefs.lowStockAlerts;
  return true;
}

/**
 * Check and request Android 13+ (API 33+) POST_NOTIFICATIONS runtime permission.
 */
export async function ensureNotificationPermission(): Promise<'granted' | 'denied' | 'unsupported'> {
  if (!Capacitor.isNativePlatform()) return 'unsupported';
  try {
    const current = await LocalNotifications.checkPermissions();
    if (current.display === 'granted') return 'granted';
    const requested = await LocalNotifications.requestPermissions();
    return requested.display === 'granted' ? 'granted' : 'denied';
  } catch (err) {
    console.warn('[LocalNotifications] Permission check failed:', err);
    return 'denied';
  }
}

/**
 * Initialize Android notification channels and tap deep-link listener.
 */
export async function initLocalNotifications(
  onNavigate?: (route: string) => void
): Promise<() => Promise<void>> {
  if (onNavigate) {
    routeNavigator = onNavigate;
  }

  if (!Capacitor.isNativePlatform() || initialized) {
    return async () => {};
  }

  initialized = true;

  try {
    if (Capacitor.getPlatform() === 'android') {
      await Promise.all(
        CHANNELS.map((ch) => LocalNotifications.createChannel(ch).catch(() => {}))
      );
    }

    actionListenerHandle = await LocalNotifications.addListener(
      'localNotificationActionPerformed',
      (action) => {
        const route = action.notification?.extra?.route;
        if (typeof route === 'string' && route.startsWith('/') && routeNavigator) {
          routeNavigator(route);
        }
      }
    );
  } catch (err) {
    console.warn('[LocalNotifications] Init failed:', err);
  }

  return async () => {
    try {
      await actionListenerHandle?.remove();
    } catch {}
    actionListenerHandle = null;
    initialized = false;
  };
}

/**
 * Schedule or immediately display a local notification respecting user preferences.
 */
export async function sendLocalNotification(
  payload: LocalNotificationPayload
): Promise<{ scheduled: boolean; id?: number; reason?: string }> {
  const category = payload.category ?? 'general';
  const prefs = getNotificationPreferences();

  if (!isCategoryAllowed(category, prefs)) {
    return { scheduled: false, reason: 'disabled_by_user_preferences' };
  }

  if (!Capacitor.isNativePlatform()) {
    return { scheduled: false, reason: 'non_native_platform' };
  }

  const perm = await ensureNotificationPermission();
  if (perm !== 'granted') {
    return { scheduled: false, reason: 'permission_denied' };
  }

  const id = payload.id ?? generateSafeId();
  const channelId = category === 'task' ? 'noxis_tasks' : 'noxis_alerts';

  try {
    await LocalNotifications.schedule({
      notifications: [
        {
          id,
          title: payload.title,
          body: payload.body,
          channelId,
          extra: {
            category,
            route: payload.route ?? '/dashboard',
            ...(payload.extra ?? {}),
          },
          ...(payload.scheduleAt
            ? { schedule: { at: payload.scheduleAt, allowWhileIdle: true } }
            : {}),
        },
      ],
    });
    return { scheduled: true, id };
  } catch (err) {
    console.warn('[LocalNotifications] Schedule failed:', err);
    return { scheduled: false, reason: 'schedule_error' };
  }
}

export function scheduleTaskReminder(
  title: string,
  body: string,
  scheduleAt: Date,
  route = '/production'
) {
  return sendLocalNotification({ title, body, category: 'task', scheduleAt, route });
}

export function sendExpenseAlert(title: string, body: string, route = '/khata') {
  return sendLocalNotification({ title, body, category: 'expense', route });
}

export function sendLowStockAlert(title: string, body: string, route = '/inventory') {
  return sendLocalNotification({ title, body, category: 'stock', route });
}

export async function cancelLocalNotification(id: number): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;
  await LocalNotifications.cancel({ notifications: [{ id }] }).catch(() => {});
}

export async function cancelAllLocalNotifications(): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;
  const pending = await LocalNotifications.getPending().catch(() => ({ notifications: [] }));
  if (pending.notifications.length > 0) {
    await LocalNotifications.cancel({ notifications: pending.notifications }).catch(() => {});
  }
}
