import { useEffect, useState, useRef, useCallback } from 'react';
import * as Notifications from 'expo-notifications';
import { useRouter } from 'expo-router';
import {
  requestPermissions,
  getExpoPushToken,
  scheduleDailyReminder,
  scheduleStreakWarning,
  cancelDailyReminders,
  cancelStreakWarnings,
  setupAndroidChannel,
} from '../lib/notifications/notification-service';
import { useSettingsStore } from '../stores/settings-store';

export function useNotifications() {
  const router = useRouter();
  const notifications = useSettingsStore((s) => s.notifications);
  const [hasPermission, setHasPermission] = useState(false);
  const [pushToken, setPushToken] = useState<string | null>(null);
  const responseListener = useRef<Notifications.Subscription | null>(null);

  // Setup Android channel
  useEffect(() => {
    setupAndroidChannel().catch(() => {});
  }, []);

  // Listen for notification taps
  useEffect(() => {
    responseListener.current = Notifications.addNotificationResponseReceivedListener(
      (response) => {
        const data = response.notification.request.content.data;
        // Navigate to home when tapping any notification
        if (data?.type === 'daily_reminder' || data?.type === 'streak_warning') {
          router.push('/(tabs)');
        }
      }
    );

    return () => {
      if (responseListener.current) {
        responseListener.current.remove();
      }
    };
  }, []);

  // Schedule/cancel based on settings
  useEffect(() => {
    if (notifications.enabled && hasPermission) {
      scheduleDailyReminder(notifications.dailyReminderHour, notifications.dailyReminderMinute);
      if (notifications.streakWarning) {
        scheduleStreakWarning();
      } else {
        cancelStreakWarnings();
      }
    } else {
      cancelDailyReminders();
      cancelStreakWarnings();
    }
  }, [
    notifications.enabled,
    notifications.dailyReminderHour,
    notifications.dailyReminderMinute,
    notifications.streakWarning,
    hasPermission,
  ]);

  const requestNotificationPermission = useCallback(async () => {
    const granted = await requestPermissions();
    setHasPermission(granted);
    if (granted) {
      const token = await getExpoPushToken();
      setPushToken(token);
    }
    return granted;
  }, []);

  return {
    hasPermission,
    pushToken,
    requestNotificationPermission,
  };
}
