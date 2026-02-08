import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import {
  ReadingMode,
  ReadingModeCategory,
  ConfigFieldType,
  TokenRenderContext,
} from '../types';

/**
 * Peripheral Vision Mode
 *
 * Trains peripheral vision by displaying the center word clearly
 * with surrounding words progressively blurred/dimmed based on distance.
 * This helps expand the visual span and improve reading efficiency.
 */
export const PeripheralVisionMode: ReadingMode = {
  metadata: {
    id: 'peripheral_vision',
    name: 'Çevresel Görüş',
    description: 'Merkez kelime net, çevredeki kelimeler kademeli olarak soluyor - çevresel görüş antrenmanı',
    category: ReadingModeCategory.EYE_TRAINING,
    icon: 'eye-outline',
    isPremium: true,
    isExperimental: true,
    version: '1.0.0',
    author: 'FastRead',
    tags: ['eye-training', 'peripheral-vision', 'advanced'],
  },

  configSchema: {
    fields: [
      {
        key: 'fontSize',
        label: 'Yazı Boyutu',
        type: ConfigFieldType.SLIDER,
        defaultValue: 28,
        min: 20,
        max: 48,
        step: 2,
        unit: 'pt',
        description: 'Kelimelerin boyutu',
      },
      {
        key: 'visibleRange',
        label: 'Görünür Aralık',
        type: ConfigFieldType.SLIDER,
        defaultValue: 3,
        min: 1,
        max: 7,
        step: 1,
        description: 'Her iki yönde gösterilecek kelime sayısı',
      },
      {
        key: 'dimStrength',
        label: 'Solma Gücü',
        type: ConfigFieldType.SLIDER,
        defaultValue: 0.4,
        min: 0.1,
        max: 0.8,
        step: 0.1,
        description: 'Çevredeki kelimelerin ne kadar solgun olacağı',
      },
      {
        key: 'textColor',
        label: 'Metin Rengi',
        type: ConfigFieldType.COLOR,
        defaultValue: '#000000',
        description: 'Çevredeki kelimelerin rengi',
      },
      {
        key: 'centerColor',
        label: 'Merkez Rengi',
        type: ConfigFieldType.COLOR,
        defaultValue: '#FF6B35',
        description: 'Merkez kelimenin rengi',
      },
      {
        key: 'backgroundColor',
        label: 'Arka Plan Rengi',
        type: ConfigFieldType.COLOR,
        defaultValue: '#FFFFFF',
        description: 'Arka plan rengi',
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
      console.log('[PeripheralVision] Starting with', tokens.length, 'tokens');
      console.log('[PeripheralVision] Visible range:', config.visibleRange);
    },

    onPause: async (state) => {
      console.log('[PeripheralVision] Paused at', state.currentIndex);
    },

    onResume: async (state) => {
      console.log('[PeripheralVision] Resumed from', state.currentIndex);
    },

    onStop: async (state) => {
      console.log('[PeripheralVision] Stopped at', state.currentIndex);
    },

    onTokenChange: async (context) => {
      // Could trigger haptic feedback for peripheral vision training
    },

    onSpeedChange: async (wpm, config) => {
      console.log('[PeripheralVision] Speed changed to', wpm, 'WPM');
    },

    onConfigChange: async (newConfig, oldConfig) => {
      console.log('[PeripheralVision] Config changed');
    },
  },

  render: (context: TokenRenderContext) => {
    const { token, index, tokens, config } = context;
    const visibleRange = config.visibleRange || 3;
    const dimStrength = config.dimStrength || 0.4;

    // Calculate which tokens to show
    const startIndex = Math.max(0, index - visibleRange);
    const endIndex = Math.min(tokens.length - 1, index + visibleRange);

    // Build the visible tokens array
    const visibleTokens = [];
    for (let i = startIndex; i <= endIndex; i++) {
      const distance = Math.abs(i - index);
      const opacity = distance === 0 ? 1.0 : Math.max(0.2, 1.0 - (distance * dimStrength));

      visibleTokens.push({
        text: tokens[i].cleaned_text,
        isCurrent: i === index,
        opacity,
        distance,
      });
    }

    return (
      <View
        style={[
          styles.container,
          { backgroundColor: config.backgroundColor || '#FFFFFF' },
        ]}
      >
        <View style={styles.wordsContainer}>
          {visibleTokens.map((tokenData, idx) => (
            <Text
              key={`${startIndex + idx}-${tokenData.text}`}
              style={[
                styles.word,
                {
                  fontSize: config.fontSize || 28,
                  color: tokenData.isCurrent
                    ? config.centerColor || '#FF6B35'
                    : config.textColor || '#000000',
                  opacity: tokenData.opacity,
                  fontWeight: tokenData.isCurrent ? 'bold' : 'normal',
                },
              ]}
            >
              {tokenData.text}
            </Text>
          ))}
        </View>

        {/* Training indicator */}
        <View style={styles.indicatorContainer}>
          <Text style={styles.indicatorText}>
            Çevresel görüşünü kullan
          </Text>
        </View>
      </View>
    );
  },

  validateConfig: (config) => {
    const errors: string[] = [];

    if (config.fontSize < 20 || config.fontSize > 48) {
      errors.push('Yazı boyutu 20 ile 48 arasında olmalıdır');
    }

    if (config.visibleRange < 1 || config.visibleRange > 7) {
      errors.push('Görünür aralık 1 ile 7 arasında olmalıdır');
    }

    if (config.dimStrength < 0.1 || config.dimStrength > 0.8) {
      errors.push('Solma gücü 0.1 ile 0.8 arasında olmalıdır');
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
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  wordsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'center',
    maxWidth: '90%',
  },
  word: {
    marginHorizontal: 6,
    marginVertical: 4,
    textAlign: 'center',
  },
  indicatorContainer: {
    position: 'absolute',
    bottom: 40,
    paddingHorizontal: 20,
    paddingVertical: 8,
    backgroundColor: 'rgba(0,0,0,0.05)',
    borderRadius: 20,
  },
  indicatorText: {
    fontSize: 12,
    color: '#666666',
    fontStyle: 'italic',
  },
});
