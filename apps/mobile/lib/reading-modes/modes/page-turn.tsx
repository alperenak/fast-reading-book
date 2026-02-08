import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import {
  ReadingMode,
  ReadingModeCategory,
  ConfigFieldType,
  TokenRenderContext,
} from '../types';

/**
 * Page Turn Mode
 *
 * Displays text as pages with N words per page.
 * Current token is highlighted within the page text.
 */
export const PageTurnMode: ReadingMode = {
  metadata: {
    id: 'page_turn',
    name: 'Sayfa Çevirme',
    description: 'Metni sayfa sayfa gösterir, mevcut kelime vurgulanır',
    category: ReadingModeCategory.SCROLL_BASED,
    icon: 'book',
    isPremium: false,
    isExperimental: false,
    version: '1.0.0',
    author: 'FastRead',
    tags: ['page', 'traditional', 'beginner-friendly'],
  },

  configSchema: {
    fields: [
      {
        key: 'fontSize',
        label: 'Yazı Boyutu',
        type: ConfigFieldType.SLIDER,
        defaultValue: 18,
        min: 14,
        max: 32,
        step: 2,
        unit: 'pt',
        description: 'Metin boyutu',
      },
      {
        key: 'wordsPerPage',
        label: 'Sayfa Başına Kelime',
        type: ConfigFieldType.SLIDER,
        defaultValue: 100,
        min: 50,
        max: 200,
        step: 10,
        description: 'Her sayfada gösterilecek kelime sayısı',
      },
      {
        key: 'textColor',
        label: 'Metin Rengi',
        type: ConfigFieldType.COLOR,
        defaultValue: '#333333',
        description: 'Metin rengi',
      },
      {
        key: 'backgroundColor',
        label: 'Arka Plan Rengi',
        type: ConfigFieldType.COLOR,
        defaultValue: '#FFFEF5',
        description: 'Arka plan rengi',
      },
      {
        key: 'highlightColor',
        label: 'Vurgulama Rengi',
        type: ConfigFieldType.COLOR,
        defaultValue: '#FFE082',
        description: 'Mevcut kelimenin vurgu rengi',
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
      {
        key: 'fontFamily',
        label: 'Yazı Tipi',
        type: ConfigFieldType.SELECT,
        defaultValue: 'System',
        options: [
          { label: 'System', value: 'System' },
          { label: 'Serif', value: 'serif' },
          { label: 'Monospace', value: 'monospace' },
        ],
        description: 'Yazı tipi ailesi',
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
      console.log('[PageTurn] Starting with', tokens.length, 'tokens');
    },

    onPause: async (state) => {
      console.log('[PageTurn] Paused at', state.currentIndex);
    },

    onResume: async (state) => {
      console.log('[PageTurn] Resumed from', state.currentIndex);
    },

    onStop: async (state) => {
      console.log('[PageTurn] Stopped at', state.currentIndex);
    },

    onTokenChange: async (context) => {
      // Optional: Could scroll to current page
    },

    onConfigChange: async (newConfig, oldConfig) => {
      console.log('[PageTurn] Config changed');
    },
  },

  render: (context: TokenRenderContext) => {
    const { index, tokens, config } = context;
    const wordsPerPage = config.wordsPerPage || 100;

    // Calculate which page we're on
    const currentPage = Math.floor(index / wordsPerPage);
    const startIndex = currentPage * wordsPerPage;
    const endIndex = Math.min(startIndex + wordsPerPage, tokens.length);
    const totalPages = Math.ceil(tokens.length / wordsPerPage);

    // Get tokens for current page
    const pageTokens = tokens.slice(startIndex, endIndex);

    // Build the text with highlighted current word
    const textSegments: React.ReactElement[] = [];
    pageTokens.forEach((token, i) => {
      const globalIndex = startIndex + i;
      const isCurrentWord = globalIndex === index;
      const word = token.cleaned_text;

      // Add space before word (except first word)
      if (i > 0) {
        textSegments.push(
          <Text key={`space-${i}`} style={styles.space}>
            {' '}
          </Text>
        );
      }

      // Add word (highlighted if current)
      textSegments.push(
        <Text
          key={`word-${i}`}
          style={[
            {
              fontSize: config.fontSize || 18,
              color: config.textColor || '#333333',
              fontFamily: getFontFamily(config.fontFamily),
            },
            isCurrentWord && {
              backgroundColor: config.highlightColor || '#FFE082',
              fontWeight: 'bold',
              borderRadius: 3,
              paddingHorizontal: 2,
            },
          ]}
        >
          {word}
        </Text>
      );
    });

    return (
      <View
        style={[
          styles.container,
          { backgroundColor: config.backgroundColor || '#FFFEF5' },
        ]}
      >
        <View style={styles.pageContent}>
          <Text
            style={[
              styles.pageText,
              {
                fontSize: config.fontSize || 18,
                lineHeight: (config.fontSize || 18) * (config.lineHeight || 1.8),
                color: config.textColor || '#333333',
                fontFamily: getFontFamily(config.fontFamily),
              },
            ]}
          >
            {textSegments}
          </Text>
        </View>

        {/* Page number footer */}
        <View style={styles.footer}>
          <Text style={[styles.pageNumber, { color: config.textColor || '#333333' }]}>
            Sayfa {currentPage + 1} / {totalPages}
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

    if (config.wordsPerPage < 20 || config.wordsPerPage > 300) {
      errors.push('Words per page must be between 20 and 300');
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
    paddingHorizontal: 20,
    paddingTop: 40,
    paddingBottom: 20,
  },
  pageContent: {
    flex: 1,
  },
  pageText: {
    textAlign: 'left',
    flexWrap: 'wrap',
  },
  space: {
    // Empty space style
  },
  footer: {
    paddingVertical: 16,
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
    marginTop: 20,
  },
  pageNumber: {
    fontSize: 14,
    opacity: 0.6,
  },
});
