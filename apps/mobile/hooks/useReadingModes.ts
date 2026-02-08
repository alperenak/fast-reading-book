/**
 * Hook for managing reading modes
 */

import { useState, useCallback } from 'react';
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CustomModePreset } from '../lib/reading-modes/custom-mode-builder';

export enum ReadingModeType {
  // Basic modes
  RSVP = 'rsvp',
  SCROLL = 'scroll',

  // Advanced modes
  SMART_AUTO_SWITCH = 'smart_auto_switch',
  CUSTOM_MODE = 'custom_mode',
  DUAL_COLUMN = 'dual_column',
  SPEED_LADDER = 'speed_ladder',
  ZEN_READING = 'zen_reading',

  // Previously designed modes
  BIONIC = 'bionic',
  BEELINE = 'beeline',
  PERIPHERAL = 'peripheral',
  SACCADE = 'saccade',
  TIMED_CHALLENGE = 'timed_challenge',
  DYSLEXIA_FRIENDLY = 'dyslexia_friendly',
}

interface ReadingModeState {
  currentMode: ReadingModeType;
  customPresets: CustomModePreset[];
  favoritePresets: string[];
  recentModes: ReadingModeType[];

  setMode: (mode: ReadingModeType) => void;
  addCustomPreset: (preset: CustomModePreset) => void;
  updateCustomPreset: (id: string, preset: Partial<CustomModePreset>) => void;
  deleteCustomPreset: (id: string) => void;
  toggleFavorite: (presetId: string) => void;
  addToRecent: (mode: ReadingModeType) => void;
}

export const useReadingModeStore = create<ReadingModeState>()(
  persist(
    (set, get) => ({
      currentMode: ReadingModeType.RSVP,
      customPresets: [],
      favoritePresets: [],
      recentModes: [],

      setMode: (mode) => {
        set({ currentMode: mode });
        get().addToRecent(mode);
      },

      addCustomPreset: (preset) => {
        set((state) => ({
          customPresets: [...state.customPresets, preset],
        }));
      },

      updateCustomPreset: (id, updates) => {
        set((state) => ({
          customPresets: state.customPresets.map((p) =>
            p.id === id ? { ...p, ...updates } : p
          ),
        }));
      },

      deleteCustomPreset: (id) => {
        set((state) => ({
          customPresets: state.customPresets.filter((p) => p.id !== id),
          favoritePresets: state.favoritePresets.filter((fid) => fid !== id),
        }));
      },

      toggleFavorite: (presetId) => {
        set((state) => {
          const isFavorite = state.favoritePresets.includes(presetId);
          return {
            favoritePresets: isFavorite
              ? state.favoritePresets.filter((id) => id !== presetId)
              : [...state.favoritePresets, presetId],
          };
        });
      },

      addToRecent: (mode) => {
        set((state) => {
          const filtered = state.recentModes.filter((m) => m !== mode);
          return {
            recentModes: [mode, ...filtered].slice(0, 5),
          };
        });
      },
    }),
    {
      name: 'fastread-reading-modes',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);

export function useReadingModes() {
  const {
    currentMode,
    customPresets,
    favoritePresets,
    recentModes,
    setMode,
    addCustomPreset,
    updateCustomPreset,
    deleteCustomPreset,
    toggleFavorite,
  } = useReadingModeStore();

  const getPresetById = useCallback(
    (id: string) => {
      return customPresets.find((p) => p.id === id);
    },
    [customPresets]
  );

  const getFavoritePresets = useCallback(() => {
    return customPresets.filter((p) => favoritePresets.includes(p.id));
  }, [customPresets, favoritePresets]);

  const isFavorite = useCallback(
    (presetId: string) => {
      return favoritePresets.includes(presetId);
    },
    [favoritePresets]
  );

  return {
    currentMode,
    customPresets,
    favoritePresets,
    recentModes,
    setMode,
    addCustomPreset,
    updateCustomPreset,
    deleteCustomPreset,
    toggleFavorite,
    getPresetById,
    getFavoritePresets,
    isFavorite,
  };
}
