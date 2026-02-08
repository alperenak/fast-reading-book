import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import {
  ReadingMode,
  ReadingModeCategory,
  ConfigFieldType,
  TokenRenderContext,
} from '../types';

/**
 * Meta Guide Mode
 *
 * Displays a visual guide (dot, underline, or highlight) that directs
 * eye focus to the current word. Helps train visual tracking and focus.
 */
export const MetaGuideMode: ReadingMode = {
  metadata: {
    id: 'meta_guide',
    name: 'Meta Rehber',
    description: 'Hareketli rehber ile gözünü metinde yönlendir - odaklanma antrenmanı',
    category: ReadingModeCategory.EYE_TRAINING,
    icon: 'locate-outline',
    isPremium: true,
    isExperimental: false,
    version: '1.0.0',
    author: 'FastRead',
    tags: ['eye-training', 'guide', 'focus', 'visual-tracking'],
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
        description: 'Kelime boyutu',
      },
      {
        key: 'guideType',
        label: 'Rehber Tipi',
        type: ConfigFieldType.SELECT,
        defaultValue: 'underline',
        options: [
          { label: 'Nokta', value: 'dot' },
          { label: 'Alt Çizgi', value: 'underline' },
          { label: 'Vurgulama', value: 'highlight' },
        ],
        description: 'Rehber görsel tipi',
      },
      {
        key: 'guideColor',
        label: 'Rehber Rengi',
        type: ConfigFieldType.COLOR,
        defaultValue: '#FF6B35',
        description: 'Rehberin rengi',
      },
      {
        key: 'textColor',
        label: 'Metin Rengi',
        type: ConfigFieldType.COLOR,
        defaultValue: '#000000',
        description: 'Kelime rengi',
      },
      {
        key: 'backgroundColor',
        label: 'Arka Plan Rengi',
        type: ConfigFieldType.COLOR,
        defaultValue: '#FFFFFF',
        description: 'Arka plan rengi',
      },
      {
        key: 'guideSize',
        label: 'Rehber Boyutu',
        type: ConfigFieldType.SLIDER,
        defaultValue: 4,
        min: 2,
        max: 8,
        step: 1,
        description: 'Rehber görselinin boyutu',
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

  hooks: {
    onStart: async (tokens, config) => {
      console.log('[MetaGuide] Starting with', tokens.length, 'tokens');
      console.log('[MetaGuide] Guide type:', config.guideType);
    },

    onPause: async (state) => {
      console.log('[MetaGuide] Paused at', state.currentIndex);
    },

    onResume: async (state) => {
      console.log('[MetaGuide] Resumed from', state.currentIndex);
    },

    onStop: async (state) => {
      console.log('[MetaGuide] Stopped at', state.currentIndex);
    },

    onTokenChange: async (context) => {
      // Could trigger haptic feedback for guide movement
    },

    onSpeedChange: async (wpm, config) => {
      console.log('[MetaGuide] Speed changed to', wpm, 'WPM');
    },

    onConfigChange: async (newConfig, oldConfig) => {
      console.log('[MetaGuide] Config changed');
    },
  },

  render: (context: TokenRenderContext) => {
    const { token, config } = context;
    const guideType = config.guideType || 'underline';
    const guideColor = config.guideColor || '#FF6B35';
    const guideSize = config.guideSize || 4;

    return (
      <View
        style={[
          styles.container,
          { backgroundColor: config.backgroundColor || '#FFFFFF' },
        ]}
      >
        {/* Word Container */}
        <View style={styles.wordWrapper}>
          {/* Highlight background (if guide type is highlight) */}
          {guideType === 'highlight' && (
            <View
              style={[
                styles.highlightBackground,
                {
                  backgroundColor: guideColor,
                  opacity: 0.25,
                  borderRadius: guideSize,
                },
              ]}
            />
          )}

          {/* The word */}
          <Text
            style={[
              styles.word,
              {
                fontSize: config.fontSize || 28,
                color: config.textColor || '#000000',
                fontWeight: '600',
              },
            ]}
          >
            {token.cleaned_text}
          </Text>

          {/* Underline guide */}
          {guideType === 'underline' && (
            <View
              style={[
                styles.underline,
                {
                  backgroundColor: guideColor,
                  height: guideSize,
                  borderRadius: guideSize / 2,
                },
              ]}
            />
          )}

          {/* Dot guide */}
          {guideType === 'dot' && (
            <View
              style={[
                styles.dot,
                {
                  backgroundColor: guideColor,
                  width: guideSize * 3,
                  height: guideSize * 3,
                  borderRadius: (guideSize * 3) / 2,
                },
              ]}
            />
          )}
        </View>

        {/* Training indicator */}
        <View style={styles.indicatorContainer}>
          <Text style={styles.indicatorText}>
            {guideType === 'dot' && 'Noktayı takip et'}
            {guideType === 'underline' && 'Çizgiyi takip et'}
            {guideType === 'highlight' && 'Vurguyu takip et'}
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

    if (!['dot', 'underline', 'highlight'].includes(config.guideType)) {
      errors.push('Rehber tipi geçerli değil');
    }

    if (config.guideSize < 2 || config.guideSize > 8) {
      errors.push('Rehber boyutu 2 ile 8 arasında olmalıdır');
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
    paddingHorizontal: 40,
  },
  wordWrapper: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
    paddingHorizontal: 30,
  },
  highlightBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  word: {
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  underline: {
    position: 'absolute',
    bottom: 8,
    left: 10,
    right: 10,
  },
  dot: {
    position: 'absolute',
    bottom: 0,
    alignSelf: 'center',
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
