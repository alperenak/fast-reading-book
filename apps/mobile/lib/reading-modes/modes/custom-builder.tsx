import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { ReadingMode, ReadingModeCategory, ConfigFieldType, TokenRenderContext } from '../types';

export const CustomBuilder: ReadingMode = {
  metadata: {
    id: 'custom_builder',
    name: 'Özel Mod',
    description: 'User can customize everything to build their perfect reading mode',
    category: ReadingModeCategory.ADVANCED,
    icon: '🔧',
    isPremium: true,
    isExperimental: false,
    version: '1.0.0',
    tags: ['customizable', 'flexible', 'advanced'],
  },

  configSchema: {
    fields: [
      {
        key: 'fontSize',
        label: 'Font Boyutu',
        type: ConfigFieldType.SLIDER,
        defaultValue: 32,
        min: 14,
        max: 72,
        step: 2,
      },
      {
        key: 'textColor',
        label: 'Metin Rengi',
        type: ConfigFieldType.COLOR,
        defaultValue: '#000000',
      },
      {
        key: 'backgroundColor',
        label: 'Arka Plan Rengi',
        type: ConfigFieldType.COLOR,
        defaultValue: '#FFFFFF',
      },
      {
        key: 'orpEnabled',
        label: 'ORP Göster',
        type: ConfigFieldType.BOOLEAN,
        defaultValue: true,
      },
      {
        key: 'orpColor',
        label: 'ORP Rengi',
        type: ConfigFieldType.COLOR,
        defaultValue: '#FF0000',
      },
      {
        key: 'bionicEnabled',
        label: 'Bionik Okuma',
        type: ConfigFieldType.BOOLEAN,
        defaultValue: false,
      },
      {
        key: 'bionicStrength',
        label: 'Bionik Gücü',
        type: ConfigFieldType.SELECT,
        defaultValue: 'medium',
        options: [
          { label: 'Hafif', value: 'light' },
          { label: 'Orta', value: 'medium' },
          { label: 'Güçlü', value: 'strong' },
        ],
      },
      {
        key: 'showGuideLines',
        label: 'Kılavuz Çizgileri',
        type: ConfigFieldType.BOOLEAN,
        defaultValue: false,
      },
      {
        key: 'guideColor',
        label: 'Kılavuz Rengi',
        type: ConfigFieldType.COLOR,
        defaultValue: '#E0E0E0',
      },
      {
        key: 'letterSpacing',
        label: 'Harf Aralığı',
        type: ConfigFieldType.SLIDER,
        defaultValue: 0,
        min: 0,
        max: 4,
        step: 0.5,
      },
      {
        key: 'boldText',
        label: 'Kalın Yazı',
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
    const { token: currentToken, config } = context;
    const fontSize = config.fontSize || 32;
    const textColor = config.textColor || '#000000';
    const backgroundColor = config.backgroundColor || '#FFFFFF';
    const orpEnabled = config.orpEnabled !== false;
    const orpColor = config.orpColor || '#FF0000';
    const bionicEnabled = config.bionicEnabled === true;
    const bionicStrength = config.bionicStrength || 'medium';
    const showGuideLines = config.showGuideLines === true;
    const guideColor = config.guideColor || '#E0E0E0';
    const letterSpacing = config.letterSpacing || 0;
    const boldText = config.boldText === true;

    const word = currentToken?.cleaned_text || '';

    // Calculate ORP position
    const calculateORP = (text: string) => {
      const length = text.length;
      if (length <= 1) return 0;
      if (length <= 5) return Math.floor(length / 3);
      if (length <= 9) return Math.floor(length / 3) + 1;
      return Math.floor(length / 3) + 2;
    };

    // Calculate bionic split
    const calculateBionicSplit = (text: string) => {
      const length = text.length;
      const strengthMap = { light: 0.3, medium: 0.5, strong: 0.7 };
      const ratio = strengthMap[bionicStrength as keyof typeof strengthMap] || 0.5;
      return Math.ceil(length * ratio);
    };

    const orpIndex = calculateORP(word);
    const bionicSplitIndex = calculateBionicSplit(word);

    // Render word with features
    const renderWord = () => {
      if (bionicEnabled) {
        const boldPart = word.slice(0, bionicSplitIndex);
        const normalPart = word.slice(bionicSplitIndex);

        return (
          <Text style={styles.word}>
            <Text style={{ fontWeight: '700' }}>{boldPart}</Text>
            <Text style={{ fontWeight: '400' }}>{normalPart}</Text>
          </Text>
        );
      }

      if (orpEnabled && orpIndex < word.length) {
        const before = word.slice(0, orpIndex);
        const orp = word[orpIndex];
        const after = word.slice(orpIndex + 1);

        return (
          <Text style={styles.word}>
            {before}
            <Text style={{ color: orpColor, fontWeight: '700' }}>{orp}</Text>
            {after}
          </Text>
        );
      }

      return <Text style={styles.word}>{word}</Text>;
    };

    const styles = StyleSheet.create({
      container: {
        flex: 1,
        backgroundColor,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
      },
      guideLineTop: {
        position: 'absolute',
        top: '45%',
        left: 0,
        right: 0,
        height: 1,
        backgroundColor: guideColor,
      },
      guideLineBottom: {
        position: 'absolute',
        top: '55%',
        left: 0,
        right: 0,
        height: 1,
        backgroundColor: guideColor,
      },
      wordContainer: {
        alignItems: 'center',
        justifyContent: 'center',
      },
      word: {
        fontSize,
        color: textColor,
        letterSpacing,
        fontWeight: boldText ? '700' : '500',
        textAlign: 'center',
      },
    });

    return (
      <View style={styles.container}>
        {showGuideLines && (
          <>
            <View style={styles.guideLineTop} />
            <View style={styles.guideLineBottom} />
          </>
        )}

        <View style={styles.wordContainer}>
          {renderWord()}
        </View>
      </View>
    );
  },
};
