import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { RSVPToken } from '@fastread/shared';
import {
  ReadingMode,
  ReadingModeCategory,
  ConfigFieldType,
  TokenRenderContext,
  ModeConfig,
} from '../types';

/**
 * Adaptive RSVP Mode
 *
 * Experimental premium mode that automatically adjusts display duration
 * based on word complexity (length, frequency, punctuation). Longer
 * and less common words get more display time for optimal comprehension.
 */
export const AdaptiveRSVPMode: ReadingMode = {
  metadata: {
    id: 'adaptive_rsvp',
    name: 'Adaptif RSVP',
    description: 'Kelime karmaşıklığına göre otomatik olarak gösterim süresini ayarlar',
    category: ReadingModeCategory.RSVP_VARIANTS,
    icon: 'analytics',
    isPremium: true,
    isExperimental: true,
    version: '1.0.0',
    author: 'FastRead',
    tags: ['rsvp', 'adaptive', 'premium', 'experimental', 'ai'],
  },

  configSchema: {
    fields: [
      {
        key: 'fontSize',
        label: 'Font Size',
        type: ConfigFieldType.SLIDER,
        defaultValue: 34,
        min: 20,
        max: 72,
        step: 2,
        unit: 'pt',
        description: 'Size of the displayed word',
      },
      {
        key: 'baseWpm',
        label: 'Base WPM',
        type: ConfigFieldType.SLIDER,
        defaultValue: 250,
        min: 100,
        max: 600,
        step: 10,
        unit: 'wpm',
        description: 'Base words per minute for normal words',
      },
      {
        key: 'complexityWeight',
        label: 'Complexity Weight',
        type: ConfigFieldType.SLIDER,
        defaultValue: 0.5,
        min: 0.1,
        max: 1.0,
        step: 0.1,
        description: 'How much to adjust timing based on complexity (0.1=minimal, 1.0=maximum)',
      },
      {
        key: 'textColor',
        label: 'Text Color',
        type: ConfigFieldType.COLOR,
        defaultValue: '#000000',
        description: 'Color of the word',
      },
      {
        key: 'orpColor',
        label: 'ORP Highlight Color',
        type: ConfigFieldType.COLOR,
        defaultValue: '#FF6B35',
        description: 'Color for the Optimal Recognition Point',
      },
      {
        key: 'backgroundColor',
        label: 'Background Color',
        type: ConfigFieldType.COLOR,
        defaultValue: '#FFFFFF',
        description: 'Background color',
      },
      {
        key: 'showComplexityIndicator',
        label: 'Show Complexity Indicator',
        type: ConfigFieldType.BOOLEAN,
        defaultValue: true,
        description: 'Display a visual indicator of word complexity',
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
      console.log('[AdaptiveRSVP] Starting with', tokens.length, 'tokens');
      console.log('[AdaptiveRSVP] Base WPM:', config.baseWpm);
    },

    onPause: async (state) => {
      console.log('[AdaptiveRSVP] Paused at', state.currentIndex);
    },

    onResume: async (state) => {
      console.log('[AdaptiveRSVP] Resumed from', state.currentIndex);
    },

    onStop: async (state) => {
      console.log('[AdaptiveRSVP] Stopped at', state.currentIndex);
    },

    onTokenChange: async (context) => {
      const complexity = calculateComplexity(context.token);
      console.log('[AdaptiveRSVP] Token complexity:', complexity.toFixed(2));
    },

    onSpeedChange: async (wpm, config) => {
      console.log('[AdaptiveRSVP] Base speed changed to', wpm, 'WPM');
    },

    onConfigChange: async (newConfig, oldConfig) => {
      console.log('[AdaptiveRSVP] Config changed');
    },
  },

  render: (context: TokenRenderContext) => {
    const { token, config } = context;
    const cleanedText = token.cleaned_text;

    // Calculate ORP position
    const orpIndex = calculateORPPosition(cleanedText);

    // Calculate complexity for indicator
    const complexity = calculateComplexity(token);
    const complexityColor = getComplexityColor(complexity);

    return (
      <View
        style={[
          styles.container,
          { backgroundColor: config.backgroundColor || '#FFFFFF' },
        ]}
      >
        {/* Word Display with ORP Highlight */}
        <View style={styles.wordContainer}>
          <Text
            style={[
              styles.word,
              {
                fontSize: config.fontSize || 34,
                color: config.textColor || '#000000',
              },
            ]}
          >
            {cleanedText.split('').map((char, index) => (
              <Text
                key={index}
                style={[
                  index === orpIndex && {
                    color: config.orpColor || '#FF6B35',
                    fontWeight: 'bold',
                  },
                ]}
              >
                {char}
              </Text>
            ))}
          </Text>
        </View>

        {/* Complexity Indicator */}
        {config.showComplexityIndicator && (
          <View style={styles.indicatorContainer}>
            <View style={styles.indicatorTrack}>
              <View
                style={[
                  styles.indicatorBar,
                  {
                    width: `${complexity * 100}%`,
                    backgroundColor: complexityColor,
                  },
                ]}
              />
            </View>
          </View>
        )}
      </View>
    );
  },

  validateConfig: (config) => {
    const errors: string[] = [];

    if (config.fontSize < 20 || config.fontSize > 72) {
      errors.push('Font size must be between 20 and 72');
    }

    if (config.baseWpm < 100 || config.baseWpm > 600) {
      errors.push('Base WPM must be between 100 and 600');
    }

    if (config.complexityWeight < 0.1 || config.complexityWeight > 1.0) {
      errors.push('Complexity weight must be between 0.1 and 1.0');
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  },

  calculateTokenDuration: (token: RSVPToken, wpm: number, config: ModeConfig): number => {
    const complexity = calculateComplexity(token);
    const complexityWeight = config.complexityWeight || 0.5;

    // Base duration in milliseconds
    const baseDuration = (60000 / wpm);

    // Adjust duration based on complexity
    // complexity ranges from 0 (easy) to 1 (hard)
    // complexityWeight determines how much we adjust
    const multiplier = 1 + (complexity * complexityWeight);

    return baseDuration * multiplier;
  },
};

// ============================================================================
// HELPERS
// ============================================================================

/**
 * Calculate Optimal Recognition Point position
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
 * Calculate word complexity (0 = easy, 1 = hard)
 * Based on:
 * - Word length (longer = harder)
 * - Punctuation (punctuation = harder)
 * - Simple frequency heuristic (less common = harder)
 */
function calculateComplexity(token: RSVPToken): number {
  const word = token.cleaned_text.toLowerCase();
  const charCount = token.metadata.char_count || word.length;

  // Length factor (0-1): normalized by max expected length
  const maxLength = 15;
  const lengthFactor = Math.min(charCount / maxLength, 1);

  // Punctuation factor: has punctuation = +0.2 complexity
  const punctuationFactor = hasPunctuation(token.raw_text) ? 0.2 : 0;

  // Simple frequency heuristic based on word length and common patterns
  const frequencyFactor = estimateWordFrequency(word);

  // Combine factors (weighted average)
  const complexity = lengthFactor * 0.5 + frequencyFactor * 0.3 + punctuationFactor * 0.2;

  return Math.min(complexity, 1);
}

/**
 * Check if text has punctuation
 */
function hasPunctuation(text: string): boolean {
  return /[.,!?;:—–-]/.test(text);
}

/**
 * Estimate word frequency (0 = common, 1 = rare)
 * Simple heuristic based on word characteristics
 */
function estimateWordFrequency(word: string): number {
  // Very short common words
  const veryCommonWords = ['a', 'i', 'to', 'is', 'it', 'in', 'of', 'on', 'at', 'an', 'as', 'be', 'by', 'do', 'go', 'he', 'if', 'me', 'my', 'no', 'or', 'so', 'up', 'we'];
  if (veryCommonWords.includes(word)) return 0.0;

  // Common short words
  const commonWords = ['the', 'and', 'for', 'are', 'but', 'not', 'you', 'all', 'can', 'had', 'her', 'was', 'one', 'our', 'out', 'day', 'get', 'has', 'him', 'his', 'how', 'man', 'new', 'now', 'old', 'see', 'two', 'way', 'who', 'boy', 'did', 'its', 'let', 'put', 'say', 'she', 'too', 'use'];
  if (commonWords.includes(word)) return 0.1;

  // Medium length words likely to be common
  if (word.length <= 4) return 0.2;
  if (word.length <= 6) return 0.3;
  if (word.length <= 8) return 0.5;

  // Longer words are generally less common
  if (word.length <= 10) return 0.7;
  return 0.9;
}

/**
 * Get color for complexity indicator
 * Green = easy, Yellow = medium, Red = hard
 */
function getComplexityColor(complexity: number): string {
  if (complexity < 0.33) return '#4CAF50'; // Green
  if (complexity < 0.66) return '#FFC107'; // Yellow
  return '#F44336'; // Red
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
  wordContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
    marginBottom: 40,
  },
  word: {
    textAlign: 'center',
    fontWeight: '500',
  },
  indicatorContainer: {
    position: 'absolute',
    bottom: '30%',
    left: '25%',
    right: '25%',
  },
  indicatorTrack: {
    height: 4,
    backgroundColor: '#E0E0E0',
    borderRadius: 2,
    overflow: 'hidden',
  },
  indicatorBar: {
    height: '100%',
    borderRadius: 2,
  },
});
