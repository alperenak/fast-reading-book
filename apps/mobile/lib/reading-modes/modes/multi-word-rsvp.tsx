import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import {
  ReadingMode,
  ReadingModeCategory,
  ConfigFieldType,
  TokenRenderContext,
} from '../types';
import { RSVPToken } from '@fastread/shared';

/**
 * Multi-Word RSVP Mode
 *
 * Displays 2-3 words at a time in a horizontal layout,
 * allowing for contextual reading while maintaining RSVP speed.
 */
export const MultiWordRSVPMode: ReadingMode = {
  metadata: {
    id: 'multi_word_rsvp',
    name: 'Multi-Word RSVP',
    description: 'Display 2-3 words at once for better context while reading',
    category: ReadingModeCategory.RSVP_VARIANTS,
    icon: 'albums',
    isPremium: false,
    isExperimental: false,
    version: '1.0.0',
    tags: ['rsvp', 'context', 'intermediate'],
  },

  configSchema: {
    fields: [
      {
        key: 'wordsPerFrame',
        label: 'Words Per Frame',
        type: ConfigFieldType.SELECT,
        defaultValue: 2,
        options: [
          { label: '2 Words', value: 2 },
          { label: '3 Words', value: 3 },
          { label: '4 Words', value: 4 },
        ],
        description: 'Number of words to display simultaneously',
      },
      {
        key: 'fontSize',
        label: 'Font Size',
        type: ConfigFieldType.SLIDER,
        defaultValue: 28,
        min: 18,
        max: 48,
        step: 2,
        unit: 'pt',
      },
      {
        key: 'wordSpacing',
        label: 'Word Spacing',
        type: ConfigFieldType.SLIDER,
        defaultValue: 16,
        min: 8,
        max: 32,
        step: 2,
        unit: 'px',
        description: 'Space between words',
      },
      {
        key: 'highlightCurrentWord',
        label: 'Highlight Current Word',
        type: ConfigFieldType.BOOLEAN,
        defaultValue: true,
        description: 'Emphasize the current/central word',
      },
      {
        key: 'textColor',
        label: 'Text Color',
        type: ConfigFieldType.COLOR,
        defaultValue: '#000000',
      },
      {
        key: 'backgroundColor',
        label: 'Background Color',
        type: ConfigFieldType.COLOR,
        defaultValue: '#FFFFFF',
      },
      {
        key: 'highlightColor',
        label: 'Highlight Color',
        type: ConfigFieldType.COLOR,
        defaultValue: '#FF6B35',
      },
      {
        key: 'fadeEdgeWords',
        label: 'Fade Edge Words',
        type: ConfigFieldType.BOOLEAN,
        defaultValue: true,
        description: 'Reduce opacity of words at the edges',
      },
    ],
  },

  capabilities: {
    supportsVariableSpeed: true,
    supportsSeek: true,
    supportsTokenNavigation: true,
    requiresGestures: false,
    requiresScrollView: false,
    supportsMultipleTokens: true,
    supportsCustomFonts: true,
    supportsTheming: true,
    supportsHaptics: false,
  },

  hooks: {
    onStart: async (tokens, config) => {
      console.log('[MultiWordRSVP] Starting with', tokens.length, 'tokens');
      console.log('[MultiWordRSVP] Words per frame:', config.wordsPerFrame);
    },

    onTokenChange: async (context) => {
      // Could add smooth transitions or animations
    },
  },

  render: (context: TokenRenderContext) => {
    const { token, index, tokens, config } = context;
    const wordsPerFrame = config.wordsPerFrame || 2;

    // Get surrounding tokens
    const visibleTokens = getVisibleTokens(tokens, index, wordsPerFrame);

    return (
      <View
        style={[
          styles.container,
          { backgroundColor: config.backgroundColor || '#FFFFFF' },
        ]}
      >
        <View style={[styles.wordsContainer, { gap: config.wordSpacing || 16 }]}>
          {visibleTokens.map((tokenData, idx) => {
            const isCurrent = tokenData.index === index;
            const distance = Math.abs(idx - Math.floor(wordsPerFrame / 2));
            const opacity = config.fadeEdgeWords
              ? 1 - distance * 0.3
              : 1;

            return (
              <Text
                key={tokenData.index}
                style={[
                  styles.word,
                  {
                    fontSize: config.fontSize || 28,
                    color: config.textColor || '#000000',
                    opacity,
                  },
                  isCurrent &&
                    config.highlightCurrentWord && {
                      color: config.highlightColor || '#FF6B35',
                      fontWeight: 'bold',
                      transform: [{ scale: 1.1 }],
                    },
                ]}
              >
                {tokenData.token.cleaned_text}
              </Text>
            );
          })}
        </View>
      </View>
    );
  },

  calculateTokenDuration: (token, wpm, config) => {
    // Adjust duration based on words per frame
    const wordsPerFrame = config.wordsPerFrame || 2;
    const baseDuration = 60000 / wpm;

    // Show multiple words for slightly longer
    return baseDuration * (wordsPerFrame * 0.7);
  },
};

// ============================================================================
// HELPERS
// ============================================================================

interface TokenWithIndex {
  token: RSVPToken;
  index: number;
}

function getVisibleTokens(
  tokens: RSVPToken[],
  currentIndex: number,
  wordsPerFrame: number
): TokenWithIndex[] {
  const visible: TokenWithIndex[] = [];
  const halfFrame = Math.floor(wordsPerFrame / 2);

  // Calculate start and end indices
  const start = Math.max(0, currentIndex - halfFrame);
  const end = Math.min(tokens.length - 1, currentIndex + halfFrame);

  // Fill visible tokens
  for (let i = start; i <= end; i++) {
    visible.push({
      token: tokens[i],
      index: i,
    });
  }

  // Pad with empty tokens if at the edges
  while (visible.length < wordsPerFrame && visible.length < tokens.length) {
    if (start === 0 && visible.length < wordsPerFrame) {
      const nextIndex = end + 1;
      if (nextIndex < tokens.length) {
        visible.push({
          token: tokens[nextIndex],
          index: nextIndex,
        });
      }
    }
  }

  return visible.slice(0, wordsPerFrame);
}

// ============================================================================
// STYLES
// ============================================================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  wordsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  word: {
    textAlign: 'center',
  },
});
