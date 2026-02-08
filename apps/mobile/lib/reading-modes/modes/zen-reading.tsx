import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { RSVPToken } from '@fastread/shared';
import { ReadingMode, ReadingModeCategory, ConfigFieldType, TokenRenderContext } from '../types';

export const ZenReading: ReadingMode = {
  metadata: {
    id: 'zen_reading',
    name: 'Zen Okuma',
    description: 'Ultra minimalist, meditative reading experience',
    category: ReadingModeCategory.ADVANCED,
    icon: '🧘',
    isPremium: true,
    isExperimental: false,
    version: '1.0.0',
    tags: ['minimalist', 'meditative', 'calm'],
  },

  configSchema: {
    fields: [
      {
        key: 'fontSize',
        label: 'Font Boyutu',
        type: ConfigFieldType.SLIDER,
        defaultValue: 36,
        min: 24,
        max: 56,
        step: 2,
      },
      {
        key: 'textColor',
        label: 'Metin Rengi',
        type: ConfigFieldType.COLOR,
        defaultValue: '#555555',
      },
      {
        key: 'backgroundColor',
        label: 'Arka Plan Rengi',
        type: ConfigFieldType.COLOR,
        defaultValue: '#FAFAFA',
      },
      {
        key: 'sentenceMode',
        label: 'Cümle Modu',
        type: ConfigFieldType.BOOLEAN,
        defaultValue: true,
      },
      {
        key: 'showBreathingGuide',
        label: 'Nefes Rehberi',
        type: ConfigFieldType.BOOLEAN,
        defaultValue: false,
      },
      {
        key: 'transitionStyle',
        label: 'Geçiş Stili',
        type: ConfigFieldType.SELECT,
        defaultValue: 'fade',
        options: [
          { label: 'Solma', value: 'fade' },
          { label: 'Kayma', value: 'slide' },
          { label: 'Yok', value: 'none' },
        ],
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

  hooks: {},

  render: (context: TokenRenderContext) => {
    const { token: currentToken, tokens: allTokens, config } = context;
    const fontSize = config.fontSize || 36;
    const textColor = config.textColor || '#555555';
    const backgroundColor = config.backgroundColor || '#FAFAFA';
    const sentenceMode = config.sentenceMode !== false;
    const showBreathingGuide = config.showBreathingGuide === true;

    // Breathing guide animation
    const breathOpacity = useRef(new Animated.Value(0.3)).current;

    useEffect(() => {
      if (showBreathingGuide) {
        Animated.loop(
          Animated.sequence([
            Animated.timing(breathOpacity, {
              toValue: 0.8,
              duration: 3000,
              useNativeDriver: true,
            }),
            Animated.timing(breathOpacity, {
              toValue: 0.3,
              duration: 3000,
              useNativeDriver: true,
            }),
          ])
        ).start();
      }
    }, [showBreathingGuide]);

    // Get sentence if in sentence mode
    let displayText = currentToken?.cleaned_text || '';

    if (sentenceMode && currentToken && allTokens) {
      const currentIdx = allTokens.findIndex((t: RSVPToken) => t.index === currentToken.index);
      if (currentIdx !== -1) {
        // Find sentence boundaries
        let startIdx = currentIdx;
        let endIdx = currentIdx;

        // Look backwards for sentence start
        while (startIdx > 0) {
          const prevToken = allTokens[startIdx - 1];
          if (prevToken?.cleaned_text?.match(/[.!?]$/)) break;
          startIdx--;
        }

        // Look forwards for sentence end
        while (endIdx < allTokens.length - 1) {
          const tkn = allTokens[endIdx];
          if (tkn?.cleaned_text?.match(/[.!?]$/)) break;
          endIdx++;
        }

        // Build sentence
        const sentenceTokens = allTokens.slice(startIdx, endIdx + 1);
        displayText = sentenceTokens.map((t: RSVPToken) => t.cleaned_text).join(' ');
      }
    }

    const styles = StyleSheet.create({
      container: {
        flex: 1,
        backgroundColor,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 60,
        paddingVertical: 100,
      },
      textContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        maxWidth: '100%',
      },
      text: {
        fontSize,
        color: textColor,
        textAlign: 'center',
        lineHeight: fontSize * 1.5,
        fontWeight: sentenceMode ? '300' : '400',
      },
      word: {
        fontSize,
        color: textColor,
        textAlign: 'center',
        fontWeight: '500',
      },
      breathingGuide: {
        position: 'absolute',
        bottom: 80,
        width: 12,
        height: 12,
        borderRadius: 6,
        backgroundColor: textColor,
      },
    });

    return (
      <View style={styles.container}>
        <View style={styles.textContainer}>
          {sentenceMode ? (
            <Text style={styles.text}>{displayText}</Text>
          ) : (
            <Text style={styles.word}>{displayText}</Text>
          )}
        </View>

        {showBreathingGuide && (
          <Animated.View
            style={[
              styles.breathingGuide,
              { opacity: breathOpacity },
            ]}
          />
        )}
      </View>
    );
  },
};
