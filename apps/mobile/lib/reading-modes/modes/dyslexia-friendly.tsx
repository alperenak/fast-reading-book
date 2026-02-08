import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import {
  ReadingMode,
  ReadingModeCategory,
  ConfigFieldType,
  TokenRenderContext,
} from '../types';

export const DyslexiaFriendly: ReadingMode = {
  metadata: {
    id: 'dyslexia_friendly',
    name: 'Disleksi Dostu',
    description: 'Disleksi ve okuma güçlüğü olan kullanıcılar için optimize edilmiş mod',
    category: ReadingModeCategory.ACCESSIBILITY,
    icon: 'eye-outline',
    isPremium: false,
    isExperimental: false,
    version: '1.0.0',
    tags: ['accessibility', 'dyslexia', 'reading-support'],
  },

  configSchema: {
    fields: [
      {
        key: 'fontSize',
        label: 'Font Boyutu',
        type: ConfigFieldType.SLIDER,
        min: 18,
        max: 48,
        step: 2,
        defaultValue: 24,
        unit: 'px',
      },
      {
        key: 'letterSpacing',
        label: 'Harf Aralığı',
        type: ConfigFieldType.SLIDER,
        min: 0,
        max: 6,
        step: 0.5,
        defaultValue: 2,
        unit: 'px',
      },
      {
        key: 'wordSpacing',
        label: 'Kelime Aralığı',
        type: ConfigFieldType.SLIDER,
        min: 4,
        max: 20,
        step: 2,
        defaultValue: 10,
        unit: 'px',
      },
      {
        key: 'lineHeight',
        label: 'Satır Yüksekliği',
        type: ConfigFieldType.SLIDER,
        min: 1.5,
        max: 3.0,
        step: 0.1,
        defaultValue: 2.0,
      },
      {
        key: 'overlayColor',
        label: 'Kaplama Rengi',
        type: ConfigFieldType.SELECT,
        options: [
          { value: 'none', label: 'Yok' },
          { value: 'blue', label: 'Mavi' },
          { value: 'yellow', label: 'Sarı' },
          { value: 'pink', label: 'Pembe' },
          { value: 'green', label: 'Yeşil' },
        ],
        defaultValue: 'none',
      },
      {
        key: 'textColor',
        label: 'Metin Rengi',
        type: ConfigFieldType.COLOR,
        defaultValue: '#333333',
      },
      {
        key: 'backgroundColor',
        label: 'Arka Plan Rengi',
        type: ConfigFieldType.COLOR,
        defaultValue: '#FFF8E7',
      },
      {
        key: 'boldFirstLetter',
        label: 'İlk Harfleri Kalınlaştır',
        type: ConfigFieldType.BOOLEAN,
        defaultValue: true,
      },
      {
        key: 'syllableHighlight',
        label: 'Hece Vurgulama',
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

    const fontSize = config.fontSize || 24;
    const letterSpacing = config.letterSpacing || 2;
    const wordSpacing = config.wordSpacing || 10;
    const lineHeight = config.lineHeight || 2.0;
    const overlayColor = config.overlayColor || 'none';
    const textColor = config.textColor || '#333333';
    const backgroundColor = config.backgroundColor || '#FFF8E7';
    const boldFirstLetter = config.boldFirstLetter !== false;
    const syllableHighlight = config.syllableHighlight || false;

    // Overlay color mapping
    const overlayColors: Record<string, string> = {
      blue: '#E3F2FD40',
      yellow: '#FFFDE740',
      pink: '#FCE4EC40',
      green: '#E8F5E940',
    };

    // Split word for bionic reading effect
    const renderWord = () => {
      if (!token.cleaned_text) return null;

      if (boldFirstLetter) {
        const text = token.cleaned_text;
        const splitPoint = Math.ceil(text.length * 0.4);
        const boldPart = text.slice(0, splitPoint);
        const normalPart = text.slice(splitPoint);

        return (
          <Text style={styles.wordContainer}>
            <Text style={[styles.boldText, { fontSize, color: textColor, letterSpacing }]}>
              {boldPart}
            </Text>
            <Text style={[styles.normalText, { fontSize, color: textColor, letterSpacing }]}>
              {normalPart}
            </Text>
          </Text>
        );
      }

      return (
        <Text style={[styles.normalText, { fontSize, color: textColor, letterSpacing }]}>
          {token.cleaned_text}
        </Text>
      );
    };

    return (
      <View style={[styles.container, { backgroundColor }]}>
        {/* Overlay if selected */}
        {overlayColor !== 'none' && overlayColors[overlayColor] && (
          <View
            style={[
              styles.overlay,
              { backgroundColor: overlayColors[overlayColor] }
            ]}
          />
        )}

        {/* Main content */}
        <View style={[styles.contentContainer, { paddingHorizontal: wordSpacing }]}>
          <View>
            {renderWord()}
          </View>

          {/* Ruler guide line */}
          <View style={styles.rulerLine} />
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
    position: 'relative',
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 1,
  },
  contentContainer: {
    zIndex: 2,
    alignItems: 'center',
  },
  wordContainer: {
    flexDirection: 'row',
  },
  boldText: {
    fontWeight: 'bold',
    fontFamily: 'System',
  },
  normalText: {
    fontWeight: 'normal',
    fontFamily: 'System',
  },
  rulerLine: {
    marginTop: 8,
    width: '100%',
    height: 2,
    backgroundColor: '#00000020',
    borderRadius: 1,
  },
});
