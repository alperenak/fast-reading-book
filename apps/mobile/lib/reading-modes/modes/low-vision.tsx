import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import {
  ReadingMode,
  ReadingModeCategory,
  ConfigFieldType,
  TokenRenderContext,
} from '../types';

export const LowVision: ReadingMode = {
  metadata: {
    id: 'low_vision',
    name: 'Düşük Görüş',
    description: 'Düşük görme yeteneğine sahip kullanıcılar için yüksek kontrastlı mod',
    category: ReadingModeCategory.ACCESSIBILITY,
    icon: 'contrast-outline',
    isPremium: false,
    isExperimental: false,
    version: '1.0.0',
    tags: ['accessibility', 'low-vision', 'high-contrast'],
  },

  configSchema: {
    fields: [
      {
        key: 'fontSize',
        label: 'Font Boyutu',
        type: ConfigFieldType.SLIDER,
        min: 32,
        max: 96,
        step: 4,
        defaultValue: 56,
        unit: 'px',
      },
      {
        key: 'contrastTheme',
        label: 'Kontrast Teması',
        type: ConfigFieldType.SELECT,
        options: [
          { value: 'white-on-black', label: 'Beyaz/Siyah' },
          { value: 'yellow-on-black', label: 'Sarı/Siyah' },
          { value: 'black-on-white', label: 'Siyah/Beyaz' },
          { value: 'black-on-yellow', label: 'Siyah/Sarı' },
          { value: 'green-on-black', label: 'Yeşil/Siyah' },
        ],
        defaultValue: 'white-on-black',
      },
      {
        key: 'boldText',
        label: 'Kalın Metin',
        type: ConfigFieldType.BOOLEAN,
        defaultValue: true,
      },
      {
        key: 'lineHeight',
        label: 'Satır Yüksekliği',
        type: ConfigFieldType.SLIDER,
        min: 2.0,
        max: 4.0,
        step: 0.1,
        defaultValue: 2.5,
      },
      {
        key: 'showWordBorder',
        label: 'Kelime Çerçevesi Göster',
        type: ConfigFieldType.BOOLEAN,
        defaultValue: false,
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

  hooks: {},

  render: (context: TokenRenderContext) => {
    const { token, config } = context;

    const fontSize = config.fontSize || 56;
    const contrastTheme = config.contrastTheme || 'white-on-black';
    const boldText = config.boldText !== false;
    const lineHeight = config.lineHeight || 2.5;
    const showWordBorder = config.showWordBorder || false;

    // Theme color mapping
    const themes: Record<string, { bg: string; text: string; accent: string }> = {
      'white-on-black': { bg: '#000000', text: '#FFFFFF', accent: '#FFD700' },
      'yellow-on-black': { bg: '#000000', text: '#FFFF00', accent: '#FFD700' },
      'black-on-white': { bg: '#FFFFFF', text: '#000000', accent: '#FF0000' },
      'black-on-yellow': { bg: '#FFFF00', text: '#000000', accent: '#FF0000' },
      'green-on-black': { bg: '#000000', text: '#00FF00', accent: '#00FF99' },
    };

    const theme = themes[contrastTheme] || themes['white-on-black'];

    return (
      <View style={[styles.container, { backgroundColor: theme.bg }]}>
        <View style={styles.contentContainer}>
          <View
            style={[
              styles.wordWrapper,
              showWordBorder && {
                borderWidth: 3,
                borderColor: theme.accent,
                borderRadius: 8,
                padding: 16,
              },
            ]}
          >
            <Text
              style={[
                styles.word,
                {
                  fontSize,
                  color: theme.text,
                  fontWeight: boldText ? 'bold' : 'normal',
                  lineHeight: fontSize * lineHeight,
                },
              ]}
            >
              {token.cleaned_text}
            </Text>
          </View>
        </View>
      </View>
    );
  },
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  contentContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  wordWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  word: {
    textAlign: 'center',
    fontFamily: 'System',
  },
});
