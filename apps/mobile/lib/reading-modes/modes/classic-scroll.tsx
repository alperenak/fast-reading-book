import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import {
  ReadingMode,
  ReadingModeCategory,
  ConfigFieldType,
  TokenRenderContext,
} from '../types';

/**
 * Classic Scroll Mode
 *
 * Traditional scrolling text view with auto-scroll and
 * current word highlighting within flowing text.
 */
export const ClassicScrollMode: ReadingMode = {
  metadata: {
    id: 'classic_scroll',
    name: 'Klasik Kaydırma',
    description: 'Otomatik kaydırmalı geleneksel metin görünümü',
    category: ReadingModeCategory.SCROLL_BASED,
    icon: 'reader',
    isPremium: false,
    isExperimental: false,
    version: '1.0.0',
    tags: ['scroll', 'traditional', 'familiar', 'beginner-friendly'],
  },

  configSchema: {
    fields: [
      {
        key: 'fontSize',
        label: 'Yazı Boyutu',
        type: ConfigFieldType.SLIDER,
        defaultValue: 18,
        min: 12,
        max: 32,
        step: 2,
        unit: 'pt',
      },
      {
        key: 'lineHeight',
        label: 'Satır Aralığı',
        type: ConfigFieldType.SLIDER,
        defaultValue: 1.8,
        min: 1.4,
        max: 2.8,
        step: 0.1,
      },
      {
        key: 'textColor',
        label: 'Metin Rengi',
        type: ConfigFieldType.COLOR,
        defaultValue: '#333333',
      },
      {
        key: 'backgroundColor',
        label: 'Arkaplan Rengi',
        type: ConfigFieldType.COLOR,
        defaultValue: '#FFFFFF',
      },
      {
        key: 'highlightColor',
        label: 'Vurgu Rengi',
        type: ConfigFieldType.COLOR,
        defaultValue: '#FF6B3530',
      },
      {
        key: 'autoScroll',
        label: 'Otomatik Kaydırma',
        type: ConfigFieldType.BOOLEAN,
        defaultValue: true,
      },
      {
        key: 'wordsVisible',
        label: 'Görünen Kelime Sayısı',
        type: ConfigFieldType.SLIDER,
        defaultValue: 60,
        min: 30,
        max: 150,
        step: 10,
        unit: 'kelime',
      },
    ],
  },

  capabilities: {
    supportsVariableSpeed: true,
    supportsSeek: true,
    supportsTokenNavigation: false,
    requiresGestures: true,
    requiresScrollView: true,
    supportsMultipleTokens: true,
    supportsCustomFonts: true,
    supportsTheming: true,
    supportsHaptics: false,
  },

  hooks: {
    onStart: async (tokens, config) => {
      console.log('[ClassicScroll] Starting with', tokens.length, 'tokens');
    },
  },

  render: (context: TokenRenderContext) => {
    const { token, index, tokens, config } = context;
    const wordsVisible = config.wordsVisible || 60;
    const halfWindow = Math.floor(wordsVisible / 2);

    const start = Math.max(0, index - halfWindow);
    const end = Math.min(tokens.length, index + halfWindow);
    const visibleTokens = tokens.slice(start, end);

    return (
      <View
        style={[
          styles.container,
          { backgroundColor: config.backgroundColor || '#FFFFFF' },
        ]}
      >
        <View style={styles.textBlock}>
          <Text
            style={[
              styles.text,
              {
                fontSize: config.fontSize || 18,
                lineHeight: (config.fontSize || 18) * (config.lineHeight || 1.8),
                color: config.textColor || '#333333',
              },
            ]}
          >
            {visibleTokens.map((t, idx) => {
              const absoluteIndex = start + idx;
              const isCurrent = absoluteIndex === index;

              return (
                <Text
                  key={absoluteIndex}
                  style={[
                    isCurrent && {
                      backgroundColor: config.highlightColor || '#FF6B3530',
                      fontWeight: 'bold',
                      borderRadius: 3,
                    },
                  ]}
                >
                  {t.cleaned_text}
                  {idx < visibleTokens.length - 1 ? ' ' : ''}
                </Text>
              );
            })}
          </Text>
        </View>
      </View>
    );
  },
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  textBlock: {
    paddingVertical: 16,
  },
  text: {
    textAlign: 'left',
  },
});
