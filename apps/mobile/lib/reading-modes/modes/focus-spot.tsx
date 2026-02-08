import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import {
  ReadingMode,
  ReadingModeCategory,
  ConfigFieldType,
  TokenRenderContext,
} from '../types';

/**
 * Focus Spot Reading Mode
 *
 * Creates a spotlight effect where the current word and nearby words are bright
 * and clearly visible, while everything else is dimmed. This helps reduce
 * visual distractions and improve focus.
 */
export const FocusSpotMode: ReadingMode = {
  metadata: {
    id: 'focus_spot',
    name: 'Odak Noktası',
    description: 'Mevcut kelimeye odaklanmak için ışıldayan spot efekti',
    category: ReadingModeCategory.TYPOGRAPHY,
    icon: 'flashlight',
    isPremium: true,
    isExperimental: false,
    version: '1.0.0',
    tags: ['focus', 'spotlight', 'attention', 'distraction-free'],
  },

  configSchema: {
    fields: [
      {
        key: 'fontSize',
        label: 'Font Boyutu',
        type: ConfigFieldType.SLIDER,
        defaultValue: 28,
        min: 20,
        max: 48,
        step: 2,
        unit: 'pt',
      },
      {
        key: 'spotSize',
        label: 'Spot Boyutu',
        type: ConfigFieldType.SELECT,
        defaultValue: 'medium',
        options: [
          { label: 'Küçük (1 kelime)', value: 'small' },
          { label: 'Orta (3 kelime)', value: 'medium' },
          { label: 'Büyük (5 kelime)', value: 'large' },
        ],
        description: 'Görünür alan boyutu',
      },
      {
        key: 'dimAmount',
        label: 'Karartma Miktarı',
        type: ConfigFieldType.SLIDER,
        defaultValue: 0.7,
        min: 0.3,
        max: 0.9,
        step: 0.1,
        description: 'Spot dışındaki kelimelerin karartma seviyesi',
      },
      {
        key: 'spotColor',
        label: 'Spot Arkaplan Rengi',
        type: ConfigFieldType.COLOR,
        defaultValue: '#FFFFFF',
      },
      {
        key: 'dimColor',
        label: 'Karartma Rengi',
        type: ConfigFieldType.COLOR,
        defaultValue: '#00000080',
        description: 'Spot dışı alanın rengi',
      },
      {
        key: 'textColor',
        label: 'Metin Rengi',
        type: ConfigFieldType.COLOR,
        defaultValue: '#000000',
      },
      {
        key: 'backgroundColor',
        label: 'Arkaplan Rengi',
        type: ConfigFieldType.COLOR,
        defaultValue: '#FFFFFF',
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
    supportsHaptics: true,
  },

  hooks: {
    onStart: async (tokens, config) => {
      console.log('[FocusSpot] Starting with', tokens.length, 'tokens');
    },
    onTokenChange: async (context) => {
      // Could trigger haptic feedback when token changes
      // if (context.playbackState.isPlaying && context.config.supportsHaptics) {
      //   // Haptic.selectionAsync();
      // }
    },
  },

  render: (context: TokenRenderContext) => {
    const { token, index, tokens, config } = context;

    // Determine spot size (how many words are visible)
    const spotRadius = getSpotRadius(config.spotSize);

    // Calculate range of visible tokens
    const startIndex = Math.max(0, index - spotRadius - 2);
    const endIndex = Math.min(tokens.length - 1, index + spotRadius + 2);

    // Get visible tokens
    const visibleTokens = tokens.slice(startIndex, endIndex + 1);

    // Calculate opacity for each word based on distance from current
    const getWordOpacity = (wordIndex: number): number => {
      const distance = Math.abs(wordIndex - index);

      // Words within spot radius are fully visible
      if (distance <= spotRadius) {
        return 1;
      }

      // Words outside spot are dimmed
      return 1 - (config.dimAmount || 0.7);
    };

    // Check if word is in the spotlight
    const isInSpot = (wordIndex: number): boolean => {
      return Math.abs(wordIndex - index) <= spotRadius;
    };

    return (
      <View
        style={[
          styles.container,
          { backgroundColor: config.backgroundColor || '#FFFFFF' },
        ]}
      >
        <View style={styles.wordsContainer}>
          {visibleTokens.map((t, localIdx) => {
            const globalIdx = startIndex + localIdx;
            const isCurrent = globalIdx === index;
            const inSpot = isInSpot(globalIdx);
            const opacity = getWordOpacity(globalIdx);

            return (
              <View
                key={`word-wrapper-${globalIdx}`}
                style={[
                  styles.wordWrapper,
                  inSpot && {
                    backgroundColor: config.spotColor || '#FFFFFF',
                    borderRadius: 8,
                    paddingHorizontal: 12,
                    paddingVertical: 8,
                    marginHorizontal: 4,
                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: 2 },
                    shadowOpacity: 0.1,
                    shadowRadius: 4,
                    elevation: 3,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.word,
                    {
                      fontSize: config.fontSize || 28,
                      color: config.textColor || '#000000',
                      opacity,
                      fontWeight: isCurrent ? 'bold' : 'normal',
                      transform: isCurrent ? [{ scale: 1.1 }] : [{ scale: 1 }],
                    },
                  ]}
                >
                  {t.cleaned_text}
                </Text>
              </View>
            );
          })}
        </View>

        {/* Dim overlay for edges */}
        <View
          style={[
            styles.dimOverlayLeft,
            {
              backgroundColor: config.dimColor || '#00000080',
            },
          ]}
          pointerEvents="none"
        />
        <View
          style={[
            styles.dimOverlayRight,
            {
              backgroundColor: config.dimColor || '#00000080',
            },
          ]}
          pointerEvents="none"
        />
      </View>
    );
  },

  validateConfig: (config) => {
    const errors: string[] = [];

    if (config.dimAmount < 0.3 || config.dimAmount > 0.9) {
      errors.push('Dim amount must be between 0.3 and 0.9');
    }

    if (config.fontSize < 20 || config.fontSize > 48) {
      errors.push('Font size must be between 20 and 48');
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

function getSpotRadius(spotSize?: string): number {
  switch (spotSize) {
    case 'small':
      return 0; // Only current word
    case 'large':
      return 2; // Current + 2 neighbors on each side
    case 'medium':
    default:
      return 1; // Current + 1 neighbor on each side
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
    paddingHorizontal: 20,
  },
  wordsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'nowrap',
    zIndex: 1,
  },
  wordWrapper: {
    marginHorizontal: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  word: {
    textAlign: 'center',
  },
  dimOverlayLeft: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: '25%',
    zIndex: 0,
    pointerEvents: 'none',
  },
  dimOverlayRight: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    width: '25%',
    zIndex: 0,
    pointerEvents: 'none',
  },
});
