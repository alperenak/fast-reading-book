import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import {
  ReadingMode,
  ReadingModeCategory,
  ConfigFieldType,
  TokenRenderContext,
} from '../types';

/**
 * Single Word RSVP Mode
 *
 * The classic RSVP mode that displays one word at a time
 * with Optimal Recognition Point (ORP) highlighting.
 */
export const SingleWordRSVPMode: ReadingMode = {
  metadata: {
    id: 'single_word_rsvp',
    name: 'Single Word RSVP',
    description: 'Classic RSVP mode displaying one word at a time with ORP alignment',
    category: ReadingModeCategory.RSVP_VARIANTS,
    icon: 'flash',
    isPremium: false,
    isExperimental: false,
    version: '1.0.0',
    author: 'FastRead',
    tags: ['rsvp', 'classic', 'beginner-friendly'],
  },

  configSchema: {
    fields: [
      {
        key: 'fontSize',
        label: 'Font Size',
        type: ConfigFieldType.SLIDER,
        defaultValue: 32,
        min: 20,
        max: 72,
        step: 2,
        unit: 'pt',
        description: 'Size of the displayed word',
      },
      {
        key: 'fontFamily',
        label: 'Font Family',
        type: ConfigFieldType.SELECT,
        defaultValue: 'System',
        options: [
          { label: 'System', value: 'System' },
          { label: 'Serif', value: 'serif' },
          { label: 'Monospace', value: 'monospace' },
        ],
        description: 'Font family for the word',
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
        key: 'orpColor',
        label: 'ORP Highlight Color',
        type: ConfigFieldType.COLOR,
        defaultValue: '#FF0000',
        description: 'Color for the Optimal Recognition Point',
      },
      {
        key: 'showORPHighlight',
        label: 'Show ORP Highlight',
        type: ConfigFieldType.BOOLEAN,
        defaultValue: true,
        description: 'Highlight the optimal recognition point',
      },
      {
        key: 'showGuideLines',
        label: 'Show Guide Lines',
        type: ConfigFieldType.BOOLEAN,
        defaultValue: false,
        description: 'Display vertical guide lines',
      },
      {
        key: 'boldText',
        label: 'Bold Text',
        type: ConfigFieldType.BOOLEAN,
        defaultValue: false,
        description: 'Display text in bold',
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
      console.log('[SingleWordRSVP] Starting with', tokens.length, 'tokens');
    },

    onPause: async (state) => {
      console.log('[SingleWordRSVP] Paused at', state.currentIndex);
    },

    onResume: async (state) => {
      console.log('[SingleWordRSVP] Resumed from', state.currentIndex);
    },

    onStop: async (state) => {
      console.log('[SingleWordRSVP] Stopped at', state.currentIndex);
    },

    onTokenChange: async (context) => {
      // Optional: Could trigger haptic feedback here
    },

    onSpeedChange: async (wpm, config) => {
      console.log('[SingleWordRSVP] Speed changed to', wpm, 'WPM');
    },

    onConfigChange: async (newConfig, oldConfig) => {
      console.log('[SingleWordRSVP] Config changed');
    },
  },

  render: (context: TokenRenderContext) => {
    const { token, config } = context;
    const cleanedText = token.cleaned_text;

    // Calculate ORP position (Optimal Recognition Point)
    const orpIndex = calculateORPPosition(cleanedText);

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
            <View style={styles.guideLineLeft} />
            <View style={styles.guideLineCenter} />
            <View style={styles.guideLineRight} />
          </>
        )}

        {/* Word Display */}
        <View style={styles.wordContainer}>
          <Text
            style={[
              styles.word,
              {
                fontSize: config.fontSize || 32,
                fontFamily: getFontFamily(config.fontFamily),
                color: config.textColor || '#000000',
                fontWeight: config.boldText ? 'bold' : 'normal',
              },
            ]}
          >
            {cleanedText.split('').map((char, index) => (
              <Text
                key={index}
                style={[
                  index === orpIndex &&
                    config.showORPHighlight && {
                      color: config.orpColor || '#FF0000',
                      fontWeight: 'bold',
                    },
                ]}
              >
                {char}
              </Text>
            ))}
          </Text>
        </View>
      </View>
    );
  },

  validateConfig: (config) => {
    const errors: string[] = [];

    if (config.fontSize < 12 || config.fontSize > 100) {
      errors.push('Font size must be between 12 and 100');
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

/**
 * Get font family name for React Native
 */
function getFontFamily(family?: string): string | undefined {
  switch (family) {
    case 'serif':
      return 'serif';
    case 'monospace':
      return 'monospace';
    default:
      return undefined; // Use system default
  }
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
  guideLineLeft: {
    position: 'absolute',
    left: '25%',
    top: 0,
    bottom: 0,
    width: 1,
    backgroundColor: '#e0e0e0',
  },
  guideLineCenter: {
    position: 'absolute',
    left: '50%',
    top: 0,
    bottom: 0,
    width: 2,
    backgroundColor: '#d0d0d0',
  },
  guideLineRight: {
    position: 'absolute',
    left: '75%',
    top: 0,
    bottom: 0,
    width: 1,
    backgroundColor: '#e0e0e0',
  },
  wordContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  word: {
    textAlign: 'center',
  },
});
