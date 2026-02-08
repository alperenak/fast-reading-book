import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import {
  ReadingMode,
  ReadingModeCategory,
  ConfigFieldType,
  TokenRenderContext,
} from '../types';
import { RSVPToken, PunctuationType } from '@fastread/shared';

/**
 * Chunked RSVP Mode
 *
 * Groups words into meaningful phrases/chunks for better comprehension.
 * Instead of single words, displays 2-5 word phrases based on
 * punctuation boundaries and semantic grouping.
 */
export const ChunkedRSVPMode: ReadingMode = {
  metadata: {
    id: 'chunked_rsvp',
    name: 'Parçalı RSVP',
    description: 'Kelimeleri anlamlı cümle parçaları halinde gösterir',
    category: ReadingModeCategory.RSVP_VARIANTS,
    icon: 'layers',
    isPremium: false,
    isExperimental: false,
    version: '1.0.0',
    tags: ['rsvp', 'chunks', 'comprehension', 'intermediate'],
  },

  configSchema: {
    fields: [
      {
        key: 'chunkSize',
        label: 'Parça Boyutu',
        type: ConfigFieldType.SELECT,
        defaultValue: 'medium',
        options: [
          { label: 'Küçük (2-3)', value: 'small' },
          { label: 'Orta (3-5)', value: 'medium' },
          { label: 'Büyük (5-7)', value: 'large' },
        ],
        description: 'Her seferde gösterilecek kelime sayısı',
      },
      {
        key: 'fontSize',
        label: 'Yazı Boyutu',
        type: ConfigFieldType.SLIDER,
        defaultValue: 26,
        min: 16,
        max: 44,
        step: 2,
        unit: 'pt',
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
      {
        key: 'highlightCenter',
        label: 'Orta Kelimeyi Vurgula',
        type: ConfigFieldType.BOOLEAN,
        defaultValue: true,
        description: 'Parçanın ortasındaki kelimeyi vurgula',
      },
      {
        key: 'highlightColor',
        label: 'Vurgu Rengi',
        type: ConfigFieldType.COLOR,
        defaultValue: '#FF6B35',
      },
      {
        key: 'showChunkBrackets',
        label: 'Parantez Göster',
        type: ConfigFieldType.BOOLEAN,
        defaultValue: false,
        description: 'Parça etrafında ince parantez göster',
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
      console.log('[ChunkedRSVP] Starting with', tokens.length, 'tokens');
    },
  },

  render: (context: TokenRenderContext) => {
    const { token, index, tokens, config } = context;
    const chunkSizeRange = getChunkRange(config.chunkSize);

    // Build chunk around current index
    const chunk = buildChunkAroundIndex(tokens, index, chunkSizeRange);

    return (
      <View
        style={[
          styles.container,
          { backgroundColor: config.backgroundColor || '#FFFFFF' },
        ]}
      >
        {/* Optional brackets */}
        {config.showChunkBrackets && (
          <Text style={[styles.bracket, { color: config.highlightColor || '#FF6B35' }]}>
            {'['}
          </Text>
        )}

        <View style={styles.chunkContainer}>
          {chunk.map((t, idx) => {
            const isCenter =
              config.highlightCenter && idx === Math.floor(chunk.length / 2);

            return (
              <Text
                key={`${index}-${idx}`}
                style={[
                  styles.word,
                  {
                    fontSize: config.fontSize || 26,
                    color: isCenter
                      ? config.highlightColor || '#FF6B35'
                      : config.textColor || '#000000',
                    fontWeight: isCenter ? 'bold' : 'normal',
                  },
                ]}
              >
                {t.cleaned_text}
                {idx < chunk.length - 1 ? ' ' : ''}
              </Text>
            );
          })}
        </View>

        {config.showChunkBrackets && (
          <Text style={[styles.bracket, { color: config.highlightColor || '#FF6B35' }]}>
            {']'}
          </Text>
        )}
      </View>
    );
  },

  calculateTokenDuration: (token, wpm, config) => {
    const chunkRange = getChunkRange(config.chunkSize);
    const avgChunkSize = (chunkRange[0] + chunkRange[1]) / 2;
    const baseDuration = 60000 / wpm;
    // Show chunk for longer proportional to words shown
    return baseDuration * avgChunkSize * 0.75;
  },
};

// ============================================================================
// HELPERS
// ============================================================================

function getChunkRange(size?: string): [number, number] {
  switch (size) {
    case 'small':
      return [2, 3];
    case 'large':
      return [5, 7];
    case 'medium':
    default:
      return [3, 5];
  }
}

const BREAK_PUNCTUATION = new Set([
  PunctuationType.PERIOD,
  PunctuationType.QUESTION,
  PunctuationType.EXCLAMATION,
  PunctuationType.COMMA,
  PunctuationType.SEMICOLON,
  PunctuationType.COLON,
  PunctuationType.PARAGRAPH_BREAK,
]);

function buildChunkAroundIndex(
  tokens: RSVPToken[],
  currentIndex: number,
  range: [number, number]
): RSVPToken[] {
  const [minSize, maxSize] = range;

  // Start from current index, try to grab a natural phrase
  const start = Math.max(0, currentIndex - Math.floor(minSize / 2));
  const chunk: RSVPToken[] = [];

  for (let i = start; i < tokens.length && chunk.length < maxSize; i++) {
    chunk.push(tokens[i]);

    // If we hit punctuation and have minimum words, break here
    if (
      chunk.length >= minSize &&
      BREAK_PUNCTUATION.has(tokens[i].punctuation_after)
    ) {
      break;
    }
  }

  // Ensure we have at least minSize tokens
  if (chunk.length < minSize && start > 0) {
    const needed = minSize - chunk.length;
    for (let i = start - 1; i >= Math.max(0, start - needed); i--) {
      chunk.unshift(tokens[i]);
    }
  }

  return chunk;
}

// ============================================================================
// STYLES
// ============================================================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  chunkContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'baseline',
  },
  word: {
    textAlign: 'center',
  },
  bracket: {
    fontSize: 32,
    fontWeight: '200',
    marginHorizontal: 8,
    opacity: 0.5,
  },
});
