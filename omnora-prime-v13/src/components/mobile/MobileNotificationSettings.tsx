'use client';

import React, { useState, useEffect } from 'react';
import { Bell, RefreshCw, CheckCircle2 } from 'lucide-react';
import {
  getNotificationPreferences,
  setNotificationPreferences,
  sendLocalNotification,
  type NotificationPreferences,
} from '@/mobile/localNotifications';
import {
  checkForPlayUpdate,
  subscribeToPlayUpdates,
  type PlayUpdateState,
} from '@/mobile/playInAppUpdates';

export function MobileNotificationSettings() {
  const [prefs, setPrefs] = useState<NotificationPreferences>({
    enabled: true,
    taskReminders: true,
    expenseAlerts: true,
    lowStockAlerts: true,
  });
  const [testResult, setTestResult] = useState<string | null>(null);
  const [updateState, setUpdateState] = useState<PlayUpdateState>({ status: 'idle' });

  useEffect(() => {
    setPrefs(getNotificationPreferences());
    return subscribeToPlayUpdates(setUpdateState);
  }, []);

  const togglePref = (key: keyof NotificationPreferences) => {
    const next = setNotificationPreferences({ [key]: !prefs[key] });
    setPrefs(next);
  };

  const handleTestNotification = async () => {
    const res = await sendLocalNotification({
      title: 'Noxis Management Hub',
      body: 'Local alerts are active and working on this device.',
      category: 'general',
      route: '/dashboard',
    });
    setTestResult(
      res.scheduled
        ? 'Test notification sent!'
        : res.reason === 'non_native_platform'
        ? 'Notifications are active on Android Capacitor builds.'
        : `Skipped: ${res.reason}`
    );
  };

  const handleCheckUpdate = async () => {
    await checkForPlayUpdate({ bypassCooldown: true });
  };

  return (
    <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <Bell className="h-5 w-5 text-blue-600" />
          <div>
            <h3 className="text-sm font-semibold text-slate-900">Mobile Alerts & Notifications</h3>
            <p className="text-xs text-slate-500">
              Built-in on-device reminders & operational alerts (no external push required)
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => togglePref('enabled')}
          className={`rounded-full px-3 py-1 text-xs font-semibold ${
            prefs.enabled ? 'bg-blue-600 text-white' : 'bg-slate-200 text-slate-600'
          }`}
        >
          {prefs.enabled ? 'Enabled' : 'Muted'}
        </button>
      </div>

      {prefs.enabled && (
        <div className="grid gap-2.5 border-t border-slate-100 pt-3 sm:grid-cols-3">
          {(
            [
              ['taskReminders', 'Task Reminders'],
              ['expenseAlerts', 'Expense & Khata Alerts'],
              ['lowStockAlerts', 'Low-Stock Alerts'],
            ] as const
          ).map(([key, label]) => (
            <label
              key={key}
              className="flex cursor-pointer items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700"
            >
              <span>{label}</span>
              <input
                type="checkbox"
                checked={prefs[key]}
                onChange={() => togglePref(key)}
                className="h-4 w-4 accent-blue-600"
              />
            </label>
          ))}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleTestNotification}
            className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Send Test Alert
          </button>
          {testResult && (
            <span className="flex items-center gap-1 text-xs text-emerald-600">
              <CheckCircle2 className="h-3.5 w-3.5" />
              {testResult}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={handleCheckUpdate}
          className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>
            {updateState.status === 'checking'
              ? 'Checking Play Store...'
              : updateState.status === 'up_to_date'
              ? 'Up to Date'
              : 'Check Play Store Update'}
          </span>
        </button>
      </div>
    </div>
  );
}
