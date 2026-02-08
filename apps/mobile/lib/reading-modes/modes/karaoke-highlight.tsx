import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import {
  ReadingMode,
  ReadingModeCategory,
  ConfigFieldType,
  TokenRenderContext,
} from '../types';

/**
 * Karaoke Highlight Mode
 *
 * Shows flowing text with word-by-word highlighting like karaoke.
 * Past words are shown in normal color, current word is highlighted,
 * and future words are slightly dimmed.
 */
export const KaraokeHighlightMode: ReadingMode = {
  metadata: {
    id: 'karaoke_highlight',
    name: 'Karaoke Vurgulama',
    description: 'Karaoke gibi kelime kelime vurgulama ile akıcı okuma',
    category: ReadingModeCategory.SCROLL_BASED,
    icon: 'musical-notes',
    isPremium: true,
    isExperimental: false,
    version: '1.0.0',
    author: 'FastRead',
    tags: ['karaoke', 'flowing', 'premium', 'highlight'],
  },

  configSchema: {
    fields: [
      {
        key: 'fontSize',
        label: 'Yazı Boyutu',
        type: ConfigFieldType.SLIDER,
        defaultValue: 20,
        min: 14,
        max: 32,
        step: 2,
        unit: 'pt',
        description: 'Metin boyutu',
      },
      {
        key: 'highlightColor',
        label: 'Vurgulama Rengi',
        type: ConfigFieldType.COLOR,
        defaultValue: '#FF6B35',
        description: 'Mevcut kelimenin metin rengi',
      },
      {
        key: 'highlightBgColor',
        label: 'Vurgulama Arka Plan Rengi',
        type: ConfigFieldType.COLOR,
        defaultValue: '#FF6B3520',
        description: 'Mevcut kelimenin arka plan rengi',
      },
      {
        key: 'textColor',
        label: 'Metin Rengi',
        type: ConfigFieldType.COLOR,
        defaultValue: '#333333',
        description: 'Normal metin rengi',
      },
      {
        key: 'backgroundColor',
        label: 'Arka Plan Rengi',
        type: ConfigFieldType.COLOR,
        defaultValue: '#FFFFFF',
        description: 'Arka plan rengi',
      },
      {
        key: 'lineHeight',
        label: 'Satır Yüksekliği',
        type: ConfigFieldType.SLIDER,
        defaultValue: 2.0,
        min: 1.4,
        max: 2.8,
        step: 0.1,
        description: 'Satırlar arası boşluk',
      },
      {
        key: 'wordsVisible',
        label: 'Görünür Kelime Sayısı',
        type: ConfigFieldType.SLIDER,
        defaultValue: 50,
        min: 30,
        max: 100,
        step: 5,
        description: 'Ekranda gösterilen toplam kelime sayısı',
      },
    ],
  },

  capabilities: {
    supportsVariableSpeed: true,
    supportsSeek: true,
    supportsTokenNavigation: true,
    requiresGestures: false,
    requiresScrollView: true,
    supportsMultipleTokens: true,
    supportsCustomFonts: true,
    supportsTheming: true,
    supportsHaptics: true,
  },

  hooks: {
    onStart: async (tokens, config) => {
      console.log('[KaraokeHighlight] Starting with', tokens.length, 'tokens');
    },

    onPause: async (state) => {
      console.log('[KaraokeHighlight] Paused at', state.currentIndex);
    },

    onResume: async (state) => {
      console.log('[KaraokeHighlight] Resumed from', state.currentIndex);
    },

    onStop: async (state) => {
      console.log('[KaraokeHighlight] Stopped at', state.currentIndex);
    },

    onTokenChange: async (context) => {
      // Could trigger subtle haptic feedback on word change
    },

    onConfigChange: async (newConfig, oldConfig) => {
      console.log('[KaraokeHighlight] Config changed');
    },
  },

  render: (context: TokenRenderContext) => {
    const { index, tokens, config } = context;
    const wordsVisible = config.wordsVisible || 50;

    // Calculate window of tokens to display (centered around current)
    const halfWindow = Math.floor(wordsVisible / 2);
    const startIndex = Math.max(0, index - halfWindow);
    const endIndex = Math.min(tokens.length, startIndex + wordsVisible);

    // Adjust start if we're near the end
    const adjustedStart = Math.max(0, Math.min(startIndex, tokens.length - wordsVisible));
    const windowTokens = tokens.slice(adjustedStart, endIndex);

    // Build text segments with appropriate styling
    const textSegments: React.ReactElement[] = [];

    windowTokens.forEach((token, i) => {
      const globalIndex = adjustedStart + i;
      const word = token.cleaned_text;

      // Determine word state
      const isPast = globalIndex < index;
      const isCurrent = globalIndex === index;
      const isFuture = globalIndex > index;

      // Add space before word (except first word)
      if (i > 0) {
        textSegments.push(
          <Text key={`space-${i}`} style={styles.space}>
            {' '}
          </Text>
        );
      }

      // Determine word styling
      let wordStyle: any = {
        fontSize: config.fontSize || 20,
      };

      if (isCurrent) {
        // Current word: highlighted with bold and background
        wordStyle = {
          ...wordStyle,
          color: config.highlightColor || '#FF6B35',
          backgroundColor: config.highlightBgColor || '#FF6B3520',
          fontWeight: 'bold',
          borderRadius: 4,
          paddingHorizontal: 4,
          paddingVertical: 2,
        };
      } else if (isPast) {
        // Past words: normal color
        wordStyle = {
          ...wordStyle,
          color: config.textColor || '#333333',
          opacity: 0.7,
        };
      } else if (isFuture) {
        // Future words: dimmed
        wordStyle = {
          ...wordStyle,
          color: config.textColor || '#333333',
          opacity: 0.4,
        };
      }

      textSegments.push(
        <Text key={`word-${i}`} style={wordStyle}>
          {word}
        </Text>
      );
    });

    return (
      <View
        style={[
          styles.container,
          { backgroundColor: config.backgroundColor || '#FFFFFF' },
        ]}
      >
        <View style={styles.textContainer}>
          <Text
            style={[
              styles.flowingText,
              {
                fontSize: config.fontSize || 20,
                lineHeight: (config.fontSize || 20) * (config.lineHeight || 2.0),
              },
            ]}
          >
            {textSegments}
          </Text>
        </View>

        {/* Progress indicator */}
        <View style={styles.progressContainer}>
          <View style={styles.progressBar}>
            <View
              style={[
                styles.progressFill,
                {
                  width: `${((index + 1) / tokens.length) * 100}%`,
                  backgroundColor: config.highlightColor || '#FF6B35',
                },
              ]}
            />
          </View>
          <Text style={[styles.progressText, { color: config.textColor || '#333333' }]}>
            {index + 1} / {tokens.length}
          </Text>
        </View>
      </View>
    );
  },

  validateConfig: (config) => {
    const errors: string[] = [];

    if (config.fontSize < 12 || config.fontSize > 40) {
      errors.push('Font size must be between 12 and 40');
    }

    if (config.wordsVisible < 10 || config.wordsVisible > 200) {
      errors.push('Words visible must be between 10 and 200');
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  },
};

// ============================================================================
// STYLES
// ============================================================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 40,
  },
  textContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  flowingText: {
    textAlign: 'center',
    flexWrap: 'wrap',
  },
  space: {
    // Space between words
  },
  progressContainer: {
    paddingTop: 24,
    alignItems: 'center',
  },
  progressBar: {
    width: '100%',
    height: 4,
    backgroundColor: '#E0E0E0',
    borderRadius: 2,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
  },
  progressText: {
    fontSize: 12,
    opacity: 0.6,
  },
});
