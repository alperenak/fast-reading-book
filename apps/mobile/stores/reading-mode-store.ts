import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ModeConfig } from '../lib/reading-modes/types';

// ============================================================================
// STORE STATE INTERFACE
// ============================================================================

export interface ReadingModeState {
  // Active mode
  activeModeId: string | null;

  // Per-mode configurations (persisted)
  modeConfigs: Record<string, ModeConfig>;

  // Favorites
  favoriteModes: string[];

  // Recently used modes (ordered by most recent first)
  recentlyUsed: string[];

  // Quick access presets
  quickPresets: Array<{
    id: string;
    name: string;
    modeId: string;
    config: ModeConfig;
    icon: string;
  }>;

  // User preferences
  preferences: {
    defaultModeId: string | null;
    autoSwitchEnabled: boolean;
    showExperimentalModes: boolean;
    categoryOrder: string[];
  };

  // Usage stats (for analytics and recommendations)
  usageStats: Record<
    string,
    {
      totalTimeUsed: number; // milliseconds
      timesUsed: number;
      lastUsed: number; // timestamp
      averageWPM: number;
      completionRate: number;
    }
  >;

  // Actions
  setActiveMode: (modeId: string) => void;
  updateModeConfig: (modeId: string, config: Partial<ModeConfig>) => void;
  resetModeConfig: (modeId: string) => void;
  getModeConfig: (modeId: string) => ModeConfig | undefined;

  // Favorites
  toggleFavorite: (modeId: string) => void;
  isFavorite: (modeId: string) => boolean;
  getFavorites: () => string[];

  // Recently used
  markAsUsed: (modeId: string) => void;
  getRecentlyUsed: (limit?: number) => string[];
  clearRecentlyUsed: () => void;

  // Quick presets
  addQuickPreset: (preset: {
    name: string;
    modeId: string;
    config: ModeConfig;
    icon: string;
  }) => void;
  removeQuickPreset: (presetId: string) => void;
  updateQuickPreset: (
    presetId: string,
    updates: Partial<{
      name: string;
      config: ModeConfig;
      icon: string;
    }>
  ) => void;

  // Preferences
  updatePreferences: (
    updates: Partial<ReadingModeState['preferences']>
  ) => void;
  setDefaultMode: (modeId: string | null) => void;

  // Usage stats
  recordUsage: (
    modeId: string,
    stats: {
      duration: number;
      wpm: number;
      completed: boolean;
    }
  ) => void;
  getUsageStats: (modeId: string) => ReadingModeState['usageStats'][string] | undefined;
  getMostUsedModes: (limit?: number) => string[];

  // Utility
  reset: () => void;
  clearAllConfigs: () => void;
}

// ============================================================================
// INITIAL STATE
// ============================================================================

const initialState = {
  activeModeId: null,
  modeConfigs: {},
  favoriteModes: [],
  recentlyUsed: [],
  quickPresets: [],
  preferences: {
    defaultModeId: null,
    autoSwitchEnabled: false,
    showExperimentalModes: false,
    categoryOrder: [],
  },
  usageStats: {},
};

// ============================================================================
// STORE IMPLEMENTATION
// ============================================================================

export const useReadingModeStore = create<ReadingModeState>()(
  persist(
    (set, get) => ({
      ...initialState,

      // ========================================================================
      // MODE MANAGEMENT
      // ========================================================================

      setActiveMode: (modeId: string) => {
        set({ activeModeId: modeId });
        get().markAsUsed(modeId);
      },

      updateModeConfig: (modeId: string, config: Partial<ModeConfig>) => {
        set((state) => ({
          modeConfigs: {
            ...state.modeConfigs,
            [modeId]: {
              ...state.modeConfigs[modeId],
              ...config,
            },
          },
        }));
      },

      resetModeConfig: (modeId: string) => {
        set((state) => {
          const { [modeId]: _, ...rest } = state.modeConfigs;
          return { modeConfigs: rest };
        });
      },

      getModeConfig: (modeId: string) => {
        return get().modeConfigs[modeId];
      },

      // ========================================================================
      // FAVORITES
      // ========================================================================

      toggleFavorite: (modeId: string) => {
        set((state) => {
          const isFav = state.favoriteModes.includes(modeId);
          return {
            favoriteModes: isFav
              ? state.favoriteModes.filter((id) => id !== modeId)
              : [...state.favoriteModes, modeId],
          };
        });
      },

      isFavorite: (modeId: string) => {
        return get().favoriteModes.includes(modeId);
      },

      getFavorites: () => {
        return get().favoriteModes;
      },

      // ========================================================================
      // RECENTLY USED
      // ========================================================================

      markAsUsed: (modeId: string) => {
        set((state) => {
          const filtered = state.recentlyUsed.filter((id) => id !== modeId);
          return {
            recentlyUsed: [modeId, ...filtered].slice(0, 10), // Keep last 10
          };
        });
      },

      getRecentlyUsed: (limit = 5) => {
        return get().recentlyUsed.slice(0, limit);
      },

      clearRecentlyUsed: () => {
        set({ recentlyUsed: [] });
      },

      // ========================================================================
      // QUICK PRESETS
      // ========================================================================

      addQuickPreset: (preset) => {
        set((state) => ({
          quickPresets: [
            ...state.quickPresets,
            {
              id: `preset_${Date.now()}`,
              ...preset,
            },
          ],
        }));
      },

      removeQuickPreset: (presetId: string) => {
        set((state) => ({
          quickPresets: state.quickPresets.filter((p) => p.id !== presetId),
        }));
      },

      updateQuickPreset: (presetId, updates) => {
        set((state) => ({
          quickPresets: state.quickPresets.map((p) =>
            p.id === presetId ? { ...p, ...updates } : p
          ),
        }));
      },

      // ========================================================================
      // PREFERENCES
      // ========================================================================

      updatePreferences: (updates) => {
        set((state) => ({
          preferences: {
            ...state.preferences,
            ...updates,
          },
        }));
      },

      setDefaultMode: (modeId) => {
        set((state) => ({
          preferences: {
            ...state.preferences,
            defaultModeId: modeId,
          },
        }));
      },

      // ========================================================================
      // USAGE STATS
      // ========================================================================

      recordUsage: (modeId, stats) => {
        set((state) => {
          const currentStats = state.usageStats[modeId] || {
            totalTimeUsed: 0,
            timesUsed: 0,
            lastUsed: 0,
            averageWPM: 0,
            completionRate: 0,
          };

          const newTimesUsed = currentStats.timesUsed + 1;
          const newTotalTime = currentStats.totalTimeUsed + stats.duration;
          const newAvgWPM =
            (currentStats.averageWPM * currentStats.timesUsed + stats.wpm) /
            newTimesUsed;
          const completedCount =
            currentStats.completionRate * currentStats.timesUsed +
            (stats.completed ? 1 : 0);
          const newCompletionRate = completedCount / newTimesUsed;

          return {
            usageStats: {
              ...state.usageStats,
              [modeId]: {
                totalTimeUsed: newTotalTime,
                timesUsed: newTimesUsed,
                lastUsed: Date.now(),
                averageWPM: newAvgWPM,
                completionRate: newCompletionRate,
              },
            },
          };
        });
      },

      getUsageStats: (modeId) => {
        return get().usageStats[modeId];
      },

      getMostUsedModes: (limit = 5) => {
        const stats = get().usageStats;
        return Object.entries(stats)
          .sort(([, a], [, b]) => b.timesUsed - a.timesUsed)
          .slice(0, limit)
          .map(([modeId]) => modeId);
      },

      // ========================================================================
      // UTILITY
      // ========================================================================

      reset: () => {
        set(initialState);
      },

      clearAllConfigs: () => {
        set({ modeConfigs: {} });
      },
    }),
    {
      name: 'reading-mode-store',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        // Only persist these fields
        modeConfigs: state.modeConfigs,
        favoriteModes: state.favoriteModes,
        recentlyUsed: state.recentlyUsed,
        quickPresets: state.quickPresets,
        preferences: state.preferences,
        usageStats: state.usageStats,
      }),
    }
  )
);

// ============================================================================
// SELECTORS
// ============================================================================

export const readingModeSelectors = {
  // Get active mode ID
  getActiveModeId: (state: ReadingModeState) => state.activeModeId,

  // Get config for active mode
  getActiveConfig: (state: ReadingModeState) => {
    if (!state.activeModeId) return undefined;
    return state.modeConfigs[state.activeModeId];
  },

  // Check if mode is favorited
  isFavorite: (state: ReadingModeState, modeId: string) =>
    state.favoriteModes.includes(modeId),

  // Get recently used modes
  getRecentModes: (state: ReadingModeState, limit = 5) =>
    state.recentlyUsed.slice(0, limit),

  // Get most used modes
  getMostUsed: (state: ReadingModeState, limit = 5) => {
    return Object.entries(state.usageStats)
      .sort(([, a], [, b]) => b.timesUsed - a.timesUsed)
      .slice(0, limit)
      .map(([modeId]) => modeId);
  },

  // Get recommended modes (combination of favorites, recent, and most used)
  getRecommendedModes: (state: ReadingModeState, limit = 5) => {
    const favorites = state.favoriteModes;
    const recent = state.recentlyUsed;
    const mostUsed = Object.entries(state.usageStats)
      .sort(([, a], [, b]) => b.timesUsed - a.timesUsed)
      .map(([modeId]) => modeId);

    // Combine and deduplicate
    const combined = [...new Set([...favorites, ...recent, ...mostUsed])];
    return combined.slice(0, limit);
  },
};
