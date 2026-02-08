import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import {
  ReadingMode,
  ReadingModeCategory,
  ConfigFieldType,
  TokenRenderContext,
} from '../types';

/**
 * Line Focus Mode
 *
 * Shows multiple lines of text but dims all lines except the current one.
 * Current line is highlighted with full opacity and a subtle left border.
 */
export const LineFocusMode: ReadingMode = {
  metadata: {
    id: 'line_focus',
    name: 'Satır Odak',
    description: 'Mevcut satırı vurgular, diğer satırları karartır',
    category: ReadingModeCategory.SCROLL_BASED,
    icon: 'reorder-three',
    isPremium: true,
    isExperimental: false,
    version: '1.0.0',
    author: 'FastRead',
    tags: ['focus', 'line', 'concentration', 'premium'],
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
        key: 'focusLines',
        label: 'Odak Satır Sayısı',
        type: ConfigFieldType.SELECT,
        defaultValue: 1,
        options: [
          { label: '1 Satır', value: 1 },
          { label: '2 Satır', value: 2 },
          { label: '3 Satır', value: 3 },
        ],
        description: 'Aynı anda vurgulanan satır sayısı',
      },
      {
        key: 'dimOpacity',
        label: 'Karartma Oranı',
        type: ConfigFieldType.SLIDER,
        defaultValue: 0.2,
        min: 0.1,
        max: 0.5,
        step: 0.05,
        description: 'Diğer satırların görünürlük oranı',
      },
      {
        key: 'highlightColor',
        label: 'Vurgulama Rengi',
        type: ConfigFieldType.COLOR,
        defaultValue: '#FFFFFF',
        description: 'Vurgulanan satırın rengi',
      },
      {
        key: 'backgroundColor',
        label: 'Arka Plan Rengi',
        type: ConfigFieldType.COLOR,
        defaultValue: '#1A1A2E',
        description: 'Arka plan rengi',
      },
      {
        key: 'textColor',
        label: 'Metin Rengi',
        type: ConfigFieldType.COLOR,
        defaultValue: '#E0E0E0',
        description: 'Metin rengi',
      },
      {
        key: 'lineHeight',
        label: 'Satır Yüksekliği',
        type: ConfigFieldType.SLIDER,
        defaultValue: 1.8,
        min: 1.4,
        max: 2.4,
        step: 0.1,
        description: 'Satırlar arası boşluk',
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
      console.log('[LineFocus] Starting with', tokens.length, 'tokens');
    },

    onPause: async (state) => {
      console.log('[LineFocus] Paused at', state.currentIndex);
    },

    onResume: async (state) => {
      console.log('[LineFocus] Resumed from', state.currentIndex);
    },

    onStop: async (state) => {
      console.log('[LineFocus] Stopped at', state.currentIndex);
    },

    onTokenChange: async (context) => {
      // Could implement auto-scroll to focused line
    },

    onConfigChange: async (newConfig, oldConfig) => {
      console.log('[LineFocus] Config changed');
    },
  },

  render: (context: TokenRenderContext) => {
    const { index, tokens, config } = context;
    const wordsPerLine = 8; // Approximate words per line
    const totalLinesToShow = 7; // Show 7 lines total
    const focusLines = config.focusLines || 1;

    // Group tokens into lines
    const lines: Array<{ tokens: typeof tokens; startIndex: number }> = [];
    for (let i = 0; i < tokens.length; i += wordsPerLine) {
      lines.push({
        tokens: tokens.slice(i, Math.min(i + wordsPerLine, tokens.length)),
        startIndex: i,
      });
    }

    // Find which line contains the current token
    const currentLineIndex = Math.floor(index / wordsPerLine);

    // Calculate which lines to display (centered around current line)
    const startLineIndex = Math.max(0, currentLineIndex - Math.floor(totalLinesToShow / 2));
    const visibleLines = lines.slice(startLineIndex, startLineIndex + totalLinesToShow);

    return (
      <View
        style={[
          styles.container,
          { backgroundColor: config.backgroundColor || '#1A1A2E' },
        ]}
      >
        <View style={styles.linesContainer}>
          {visibleLines.map((line, lineIdx) => {
            const actualLineIndex = startLineIndex + lineIdx;
            const isFocusedLine = Math.abs(actualLineIndex - currentLineIndex) < focusLines;
            const isCurrentLine = actualLineIndex === currentLineIndex;

            // Build line text
            const lineText = line.tokens.map((t) => t.cleaned_text).join(' ');

            return (
              <View
                key={`line-${actualLineIndex}`}
                style={[
                  styles.lineWrapper,
                  isCurrentLine && styles.currentLineWrapper,
                ]}
              >
                {/* Left border highlight for current line */}
                {isCurrentLine && (
                  <View
                    style={[
                      styles.lineBorder,
                      { backgroundColor: config.highlightColor || '#FFFFFF' },
                    ]}
                  />
                )}

                <Text
                  style={[
                    styles.lineText,
                    {
                      fontSize: config.fontSize || 20,
                      lineHeight: (config.fontSize || 20) * (config.lineHeight || 1.8),
                      color: isFocusedLine
                        ? config.highlightColor || '#FFFFFF'
                        : config.textColor || '#E0E0E0',
                      opacity: isFocusedLine ? 1.0 : config.dimOpacity || 0.2,
                    },
                  ]}
                >
                  {lineText}
                </Text>
              </View>
            );
          })}
        </View>
      </View>
    );
  },

  validateConfig: (config) => {
    const errors: string[] = [];

    if (config.fontSize < 12 || config.fontSize > 40) {
      errors.push('Font size must be between 12 and 40');
    }

    if (config.dimOpacity < 0 || config.dimOpacity > 1) {
      errors.push('Dim opacity must be between 0 and 1');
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
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  linesContainer: {
    alignItems: 'flex-start',
  },
  lineWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 4,
    paddingLeft: 8,
  },
  currentLineWrapper: {
    // Extra styling for current line wrapper
  },
  lineBorder: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
    borderRadius: 2,
  },
  lineText: {
    textAlign: 'left',
  },
});
