import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import {
  ReadingMode,
  ReadingModeCategory,
  ConfigFieldType,
  TokenRenderContext,
} from '../types';

/**
 * Spritz Style RSVP Mode
 *
 * Premium mode that displays words with a fixed ORP (Optimal Recognition Point)
 * position with red pivot letter and horizontal guide lines above and below
 * for enhanced reading focus and alignment.
 */
export const SpritzStyleMode: ReadingMode = {
  metadata: {
    id: 'spritz_style',
    name: 'Spritz Tarzı',
    description: 'Sabit ORP konumu ile kırmızı pivot harf ve rehber çizgiler',
    category: ReadingModeCategory.RSVP_VARIANTS,
    icon: 'eye',
    isPremium: true,
    isExperimental: false,
    version: '1.0.0',
    author: 'FastRead',
    tags: ['rsvp', 'spritz', 'premium', 'fixed-position'],
  },

  configSchema: {
    fields: [
      {
        key: 'fontSize',
        label: 'Font Size',
        type: ConfigFieldType.SLIDER,
        defaultValue: 36,
        min: 20,
        max: 72,
        step: 2,
        unit: 'pt',
        description: 'Size of the displayed word',
      },
      {
        key: 'orpColor',
        label: 'ORP Pivot Color',
        type: ConfigFieldType.COLOR,
        defaultValue: '#FF0000',
        description: 'Color of the pivot letter',
      },
      {
        key: 'textColor',
        label: 'Text Color',
        type: ConfigFieldType.COLOR,
        defaultValue: '#000000',
        description: 'Color of the word',
      },
      {
        key: 'backgroundColor',
        label: 'Background Color',
        type: ConfigFieldType.COLOR,
        defaultValue: '#FFFFFF',
        description: 'Background color',
      },
      {
        key: 'showGuideLines',
        label: 'Show Guide Lines',
        type: ConfigFieldType.BOOLEAN,
        defaultValue: true,
        description: 'Display horizontal guide lines',
      },
      {
        key: 'guideLineColor',
        label: 'Guide Line Color',
        type: ConfigFieldType.COLOR,
        defaultValue: '#E0E0E0',
        description: 'Color of the guide lines',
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
    supportsHaptics: true,
  },

  hooks: {
    onStart: async (tokens, config) => {
      console.log('[SpritzStyle] Starting with', tokens.length, 'tokens');
    },

    onPause: async (state) => {
      console.log('[SpritzStyle] Paused at', state.currentIndex);
    },

    onResume: async (state) => {
      console.log('[SpritzStyle] Resumed from', state.currentIndex);
    },

    onStop: async (state) => {
      console.log('[SpritzStyle] Stopped at', state.currentIndex);
    },

    onTokenChange: async (context) => {
      // Optional: Could trigger haptic feedback here
    },

    onSpeedChange: async (wpm, config) => {
      console.log('[SpritzStyle] Speed changed to', wpm, 'WPM');
    },

    onConfigChange: async (newConfig, oldConfig) => {
      console.log('[SpritzStyle] Config changed');
    },
  },

  render: (context: TokenRenderContext) => {
    const { token, config } = context;
    const cleanedText = token.cleaned_text;

    // Calculate ORP position
    const orpIndex = calculateORPPosition(cleanedText);

    // Split word into before/pivot/after parts
    const beforePivot = cleanedText.slice(0, orpIndex);
    const pivot = cleanedText[orpIndex];
    const afterPivot = cleanedText.slice(orpIndex + 1);

    return (
      <View
        style={[
          styles.container,
          { backgroundColor: config.backgroundColor || '#FFFFFF' },
        ]}
      >
        {/* Guide Lines */}
        {config.showGuideLines && (
          <>
            <View
              style={[
                styles.guideLineTop,
                { backgroundColor: config.guideLineColor || '#E0E0E0' },
              ]}
            />
            <View
              style={[
                styles.guideLineBottom,
                { backgroundColor: config.guideLineColor || '#E0E0E0' },
              ]}
            />
          </>
        )}

        {/* Word Display with Fixed ORP Position */}
        <View style={styles.wordContainer}>
          <View style={styles.wordRow}>
            <Text
              style={[
                styles.textPart,
                styles.beforePivot,
                {
                  fontSize: config.fontSize || 36,
                  color: config.textColor || '#000000',
                },
              ]}
            >
              {beforePivot}
            </Text>
            <Text
              style={[
                styles.textPart,
                styles.pivotChar,
                {
                  fontSize: config.fontSize || 36,
                  color: config.orpColor || '#FF0000',
                },
              ]}
            >
              {pivot}
            </Text>
            <Text
              style={[
                styles.textPart,
                styles.afterPivot,
                {
                  fontSize: config.fontSize || 36,
                  color: config.textColor || '#000000',
                },
              ]}
            >
              {afterPivot}
            </Text>
          </View>
        </View>
      </View>
    );
  },

  validateConfig: (config) => {
    const errors: string[] = [];

    if (config.fontSize < 20 || config.fontSize > 72) {
      errors.push('Font size must be between 20 and 72');
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  },
};

// ============================================================================
// HELPERS
// ============================================================================

/**
 * Calculate Optimal Recognition Point position
 * For English text, ORP is typically slightly left of center
 */
function calculateORPPosition(word: string): number {
  const length = word.length;

  if (length === 1) return 0;
  if (length === 2) return 0;
  if (length === 3) return 1;
  if (length <= 5) return Math.floor(length / 2) - 1;
  if (length <= 9) return Math.floor(length / 2);
  if (length <= 13) return Math.floor(length / 2) + 1;

  return Math.floor(length / 2);
}

// ============================================================================
// STYLES
// ============================================================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  guideLineTop: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: '45%',
    height: 1,
  },
  guideLineBottom: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: '45%',
    height: 1,
  },
  wordContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  wordRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  textPart: {
    fontWeight: '500',
  },
  beforePivot: {
    textAlign: 'right',
  },
  pivotChar: {
    fontWeight: 'bold',
    textAlign: 'center',
  },
  afterPivot: {
    textAlign: 'left',
  },
});
