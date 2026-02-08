import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import {
  ReadingMode,
  ReadingModeCategory,
  ConfigFieldType,
  TokenRenderContext,
} from '../types';

/**
 * BeeLine Reading Mode
 *
 * Uses color gradients across lines to guide eyes from the end of one line
 * to the start of the next, creating a visual "beeline" effect for smoother
 * reading flow.
 */
export const BeeLineReaderMode: ReadingMode = {
  metadata: {
    id: 'beeline_reader',
    name: 'BeeLine Okuma',
    description: 'Renkli gradyanlarla satır geçişlerini kolaylaştırır',
    category: ReadingModeCategory.TYPOGRAPHY,
    icon: 'color-wand',
    isPremium: true,
    isExperimental: false,
    version: '1.0.0',
    tags: ['typography', 'gradient', 'eye-guidance', 'flow'],
  },

  configSchema: {
    fields: [
      {
        key: 'fontSize',
        label: 'Font Boyutu',
        type: ConfigFieldType.SLIDER,
        defaultValue: 20,
        min: 14,
        max: 32,
        step: 2,
        unit: 'pt',
      },
      {
        key: 'colorScheme',
        label: 'Renk Şeması',
        type: ConfigFieldType.SELECT,
        defaultValue: 'blue-red',
        options: [
          { label: 'Mavi-Kırmızı', value: 'blue-red' },
          { label: 'Yeşil-Mor', value: 'green-purple' },
          { label: 'Turuncu-Mavi', value: 'orange-blue' },
          { label: 'Özel', value: 'custom' },
        ],
        description: 'Gradyan için renk çifti seçin',
      },
      {
        key: 'gradientStrength',
        label: 'Gradyan Gücü',
        type: ConfigFieldType.SLIDER,
        defaultValue: 0.7,
        min: 0.3,
        max: 1.0,
        step: 0.1,
        description: 'Renk geçişinin yoğunluğu',
      },
      {
        key: 'textColor',
        label: 'Metin Rengi (Özel)',
        type: ConfigFieldType.COLOR,
        defaultValue: '#333333',
        description: 'Özel şema için başlangıç rengi',
      },
      {
        key: 'backgroundColor',
        label: 'Arkaplan Rengi',
        type: ConfigFieldType.COLOR,
        defaultValue: '#FFFFFF',
      },
      {
        key: 'lineHeight',
        label: 'Satır Yüksekliği',
        type: ConfigFieldType.SLIDER,
        defaultValue: 1.8,
        min: 1.4,
        max: 2.4,
        step: 0.1,
        unit: 'em',
      },
      {
        key: 'wordsPerLine',
        label: 'Satır Başına Kelime',
        type: ConfigFieldType.SLIDER,
        defaultValue: 10,
        min: 6,
        max: 15,
        step: 1,
        unit: 'kelime',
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
    supportsHaptics: false,
  },

  hooks: {
    onStart: async (tokens, config) => {
      console.log('[BeeLineReader] Starting with', tokens.length, 'tokens');
    },
    onTokenChange: async (context) => {
      // Optional: Could trigger subtle animations on line changes
    },
  },

  render: (context: TokenRenderContext) => {
    const { token, index, tokens, config } = context;
    const wordsPerLine = config.wordsPerLine || 10;

    // Get color scheme
    const colorScheme = getColorScheme(config.colorScheme, config.textColor);

    // Calculate which line we're on
    const currentLine = Math.floor(index / wordsPerLine);

    // Get tokens for 5 lines around current position (2 before, current, 2 after)
    const startLine = Math.max(0, currentLine - 2);
    const endLine = Math.min(
      Math.floor(tokens.length / wordsPerLine),
      currentLine + 3
    );

    const lines: Array<{
      tokens: typeof tokens;
      lineIndex: number;
    }> = [];

    for (let lineIdx = startLine; lineIdx < endLine; lineIdx++) {
      const lineStart = lineIdx * wordsPerLine;
      const lineEnd = Math.min(lineStart + wordsPerLine, tokens.length);
      const lineTokens = tokens.slice(lineStart, lineEnd);

      if (lineTokens.length > 0) {
        lines.push({ tokens: lineTokens, lineIndex: lineIdx });
      }
    }

    return (
      <View
        style={[
          styles.container,
          { backgroundColor: config.backgroundColor || '#FFFFFF' },
        ]}
      >
        <View style={styles.linesContainer}>
          {lines.map((line, idx) => (
            <View key={`line-${line.lineIndex}`} style={styles.line}>
              {line.tokens.map((t, wordIdx) => {
                const globalIdx = line.lineIndex * wordsPerLine + wordIdx;
                const isCurrent = globalIdx === index;

                // Calculate gradient color for this word
                const wordColor = getGradientColor(
                  colorScheme,
                  wordIdx,
                  line.tokens.length,
                  line.lineIndex,
                  config.gradientStrength || 0.7
                );

                return (
                  <Text
                    key={`word-${globalIdx}`}
                    style={[
                      styles.word,
                      {
                        fontSize: config.fontSize || 20,
                        lineHeight: (config.fontSize || 20) * (config.lineHeight || 1.8),
                        color: wordColor,
                        fontWeight: isCurrent ? '600' : 'normal',
                        opacity: isCurrent ? 1 : 0.85,
                      },
                    ]}
                  >
                    {t.cleaned_text}{' '}
                  </Text>
                );
              })}
            </View>
          ))}
        </View>
      </View>
    );
  },

  validateConfig: (config) => {
    const errors: string[] = [];

    if (config.gradientStrength < 0.3 || config.gradientStrength > 1.0) {
      errors.push('Gradient strength must be between 0.3 and 1.0');
    }

    if (config.wordsPerLine < 6 || config.wordsPerLine > 15) {
      errors.push('Words per line must be between 6 and 15');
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

interface ColorScheme {
  start: string;
  end: string;
}

function getColorScheme(scheme: string, customColor?: string): ColorScheme {
  switch (scheme) {
    case 'blue-red':
      return { start: '#1565C0', end: '#C62828' };
    case 'green-purple':
      return { start: '#2E7D32', end: '#6A1B9A' };
    case 'orange-blue':
      return { start: '#E65100', end: '#0D47A1' };
    case 'custom':
      return { start: customColor || '#333333', end: '#666666' };
    default:
      return { start: '#1565C0', end: '#C62828' };
  }
}

function getGradientColor(
  colorScheme: ColorScheme,
  wordIndex: number,
  wordsInLine: number,
  lineIndex: number,
  strength: number
): string {
  // Calculate position in the gradient (0 to 1)
  const position = wordIndex / Math.max(1, wordsInLine - 1);

  // Lines alternate direction - even lines go start->end, odd go end->start
  // This creates the "beeline" effect where the end of one line flows into the start of the next
  const effectivePosition = lineIndex % 2 === 0 ? position : 1 - position;

  // Interpolate between start and end colors
  const startColor = hexToRgb(colorScheme.start);
  const endColor = hexToRgb(colorScheme.end);

  const r = Math.round(startColor.r + (endColor.r - startColor.r) * effectivePosition * strength);
  const g = Math.round(startColor.g + (endColor.g - startColor.g) * effectivePosition * strength);
  const b = Math.round(startColor.b + (endColor.b - startColor.b) * effectivePosition * strength);

  return `rgb(${r}, ${g}, ${b})`;
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16),
      }
    : { r: 0, g: 0, b: 0 };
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
  linesContainer: {
    width: '100%',
    alignItems: 'center',
  },
  line: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginVertical: 4,
    width: '100%',
  },
  word: {
    marginHorizontal: 3,
  },
});
