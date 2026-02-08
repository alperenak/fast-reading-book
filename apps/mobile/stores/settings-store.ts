import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ThemeMode, ThemeColors, getTheme } from '../constants/theme';

export type FontFamily = 'system' | 'serif' | 'sans-serif' | 'monospace';

export interface RSVPParams {
  orpColor: string;
  commaDelay: number; // multiplier 0.5-3.0
  periodDelay: number; // multiplier 0.5-3.0
  paragraphDelay: number; // multiplier 0.5-4.0
  longWordThreshold: number; // chars 6-20
  longWordExtraMs: number; // 0-200ms
}

export const DEFAULT_RSVP_PARAMS: RSVPParams = {
  orpColor: '#FF6B35',
  commaDelay: 1.3,
  periodDelay: 2.0,
  paragraphDelay: 2.5,
  longWordThreshold: 10,
  longWordExtraMs: 50,
};

export interface NotificationPrefs {
  enabled: boolean;
  dailyReminderHour: number; // 0-23
  dailyReminderMinute: number; // 0 or 30
  streakWarning: boolean;
}

export const DEFAULT_NOTIFICATION_PREFS: NotificationPrefs = {
  enabled: false,
  dailyReminderHour: 20,
  dailyReminderMinute: 0,
  streakWarning: true,
};

interface SettingsState {
  themeMode: ThemeMode;
  fontFamily: FontFamily;
  fontSize: number; // 16-64
  dailyGoal: number; // words per day
  colors: ThemeColors;
  rsvpParams: RSVPParams;
  notifications: NotificationPrefs;

  setThemeMode: (mode: ThemeMode) => void;
  setFontFamily: (family: FontFamily) => void;
  setFontSize: (size: number) => void;
  setDailyGoal: (goal: number) => void;
  setRSVPParams: (params: Partial<RSVPParams>) => void;
  resetRSVPParams: () => void;
  setNotifications: (prefs: Partial<NotificationPrefs>) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      themeMode: 'light',
      fontFamily: 'system',
      fontSize: 32,
      dailyGoal: 1000,
      colors: getTheme('light'),
      rsvpParams: { ...DEFAULT_RSVP_PARAMS },
      notifications: { ...DEFAULT_NOTIFICATION_PREFS },

      setThemeMode: (themeMode) =>
        set({ themeMode, colors: getTheme(themeMode) }),

      setFontFamily: (fontFamily) => set({ fontFamily }),

      setFontSize: (fontSize) =>
        set({ fontSize: Math.max(16, Math.min(64, fontSize)) }),

      setDailyGoal: (dailyGoal) => set({ dailyGoal }),

      setRSVPParams: (params) =>
        set((state) => ({ rsvpParams: { ...state.rsvpParams, ...params } })),

      resetRSVPParams: () => set({ rsvpParams: { ...DEFAULT_RSVP_PARAMS } }),

      setNotifications: (prefs) =>
        set((state) => ({ notifications: { ...state.notifications, ...prefs } })),
    }),
    {
      name: 'fastread-settings',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        themeMode: state.themeMode,
        fontFamily: state.fontFamily,
        fontSize: state.fontSize,
        dailyGoal: state.dailyGoal,
        rsvpParams: state.rsvpParams,
        notifications: state.notifications,
      }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          // Recompute colors from persisted themeMode
          state.colors = getTheme(state.themeMode);
        }
      },
    }
  )
);
