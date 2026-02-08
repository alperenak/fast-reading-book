import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import {
  ReadingMode,
  ReadingModeCategory,
  ConfigFieldType,
  TokenRenderContext,
} from '../types';

export const ADHDFocus: ReadingMode = {
  metadata: {
    id: 'adhd_focus',
    name: 'DEHB Odak',
    description: 'Dikkat eksikliği olan kullanıcılar için minimal dikkat dağıtıcılı mod',
    category: ReadingModeCategory.ACCESSIBILITY,
    icon: 'radio-button-on-outline',
    isPremium: false,
    isExperimental: false,
    version: '1.0.0',
    tags: ['accessibility', 'adhd', 'focus', 'minimal'],
  },

  configSchema: {
    fields: [
      {
        key: 'fontSize',
        label: 'Font Boyutu',
        type: ConfigFieldType.SLIDER,
        min: 20,
        max: 48,
        step: 2,
        defaultValue: 32,
        unit: 'px',
      },
      {
        key: 'pomodoroMinutes',
        label: 'Pomodoro Süresi (Dakika)',
        type: ConfigFieldType.SLIDER,
        min: 5,
        max: 45,
        step: 5,
        defaultValue: 25,
      },
      {
        key: 'chunkSize',
        label: 'Parça Boyutu (Kelime)',
        type: ConfigFieldType.SLIDER,
        min: 25,
        max: 200,
        step: 25,
        defaultValue: 50,
      },
      {
        key: 'hideUI',
        label: 'Arayüzü Gizle',
        type: ConfigFieldType.BOOLEAN,
        defaultValue: true,
      },
      {
        key: 'textColor',
        label: 'Metin Rengi',
        type: ConfigFieldType.COLOR,
        defaultValue: '#000000',
      },
      {
        key: 'backgroundColor',
        label: 'Arka Plan Rengi',
        type: ConfigFieldType.COLOR,
        defaultValue: '#FFFFFF',
      },
      {
        key: 'accentColor',
        label: 'Vurgu Rengi',
        type: ConfigFieldType.COLOR,
        defaultValue: '#FF6B35',
      },
      {
        key: 'showChunkProgress',
        label: 'Parça İlerlemesini Göster',
        type: ConfigFieldType.BOOLEAN,
        defaultValue: true,
      },
    ],
  },

  capabilities: {
    supportsVariableSpeed: true,
    supportsSeek: true,
    supportsTokenNavigation: true,
    requiresGestures: false,
    requiresScrollView: false,
    supportsMultipleTokens: false,
    supportsCustomFonts: true,
    supportsTheming: true,
    supportsHaptics: false,
  },

  hooks: {},

  render: (context: TokenRenderContext) => {
    const { token, config, index = 0 } = context;

    const fontSize = config.fontSize || 32;
    const chunkSize = config.chunkSize || 50;
    const textColor = config.textColor || '#000000';
    const backgroundColor = config.backgroundColor || '#FFFFFF';
    const accentColor = config.accentColor || '#FF6B35';
    const showChunkProgress = config.showChunkProgress !== false;

    // Calculate chunk progress
    const chunkPosition = index % chunkSize;
    const chunkPercentage = (chunkPosition / chunkSize) * 100;

    return (
      <View style={[styles.container, { backgroundColor }]}>
        {/* Ultra-clean word display */}
        <View style={styles.wordContainer}>
          <Text
            style={[
              styles.word,
              {
                fontSize,
                color: textColor,
              },
            ]}
          >
            {token.cleaned_text}
          </Text>
        </View>

        {/* Minimal chunk progress bar at bottom */}
        {showChunkProgress && (
          <View style={styles.progressContainer}>
            <View style={styles.progressBarBackground}>
              <View
                style={[
                  styles.progressBarFill,
                  {
                    width: `${chunkPercentage}%`,
                    backgroundColor: accentColor,
                  },
                ]}
              />
            </View>
            <Text style={[styles.progressText, { color: textColor }]}>
              {chunkPosition + 1} / {chunkSize}
            </Text>
          </View>
        )}
      </View>
    );
  },
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  wordContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  word: {
    textAlign: 'center',
    fontWeight: '600',
    fontFamily: 'System',
  },
  progressContainer: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
    alignItems: 'center',
  },
  progressBarBackground: {
    width: '100%',
    height: 4,
    backgroundColor: '#00000010',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 2,
  },
  progressText: {
    marginTop: 4,
    fontSize: 10,
    opacity: 0.6,
  },
});
