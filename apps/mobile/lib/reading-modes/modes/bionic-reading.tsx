import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import {
  ReadingMode,
  ReadingModeCategory,
  ConfigFieldType,
  TokenRenderContext,
} from '../types';

/**
 * Bionic Reading Mode
 *
 * Emphasizes the first part of each word to guide the eye
 * and facilitate faster reading through artificial fixation points.
 */
export const BionicReadingMode: ReadingMode = {
  metadata: {
    id: 'bionic_reading',
    name: 'Bionic Reading',
    description: 'Bold the first letters of words to create fixation points',
    category: ReadingModeCategory.TYPOGRAPHY,
    icon: 'eye',
    isPremium: true,
    isExperimental: false,
    version: '1.0.0',
    tags: ['typography', 'fixation', 'modern'],
  },

  configSchema: {
    fields: [
      {
        key: 'fixationStrength',
        label: 'Fixation Strength',
        type: ConfigFieldType.SELECT,
        defaultValue: 'medium',
        options: [
          { label: 'Light (30%)', value: 'light' },
          { label: 'Medium (50%)', value: 'medium' },
          { label: 'Strong (70%)', value: 'strong' },
        ],
        description: 'How much of each word to emphasize',
      },
      {
        key: 'fontSize',
        label: 'Font Size',
        type: ConfigFieldType.SLIDER,
        defaultValue: 24,
        min: 16,
        max: 40,
        step: 2,
        unit: 'pt',
      },
      {
        key: 'lineHeight',
        label: 'Line Height',
        type: ConfigFieldType.SLIDER,
        defaultValue: 1.6,
        min: 1.2,
        max: 2.5,
        step: 0.1,
        unit: 'em',
      },
      {
        key: 'textColor',
        label: 'Text Color',
        type: ConfigFieldType.COLOR,
        defaultValue: '#333333',
      },
      {
        key: 'backgroundColor',
        label: 'Background Color',
        type: ConfigFieldType.COLOR,
        defaultValue: '#F5F5F5',
      },
      {
        key: 'boldColor',
        label: 'Bold Text Color',
        type: ConfigFieldType.COLOR,
        defaultValue: '#000000',
      },
      {
        key: 'smoothScroll',
        label: 'Smooth Scroll',
        type: ConfigFieldType.BOOLEAN,
        defaultValue: true,
        description: 'Enable smooth scrolling animation',
      },
      {
        key: 'wordsPerLine',
        label: 'Words Per Line',
        type: ConfigFieldType.SLIDER,
        defaultValue: 8,
        min: 4,
        max: 15,
        step: 1,
        unit: 'words',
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
      console.log('[BionicReading] Starting with', tokens.length, 'tokens');
    },
  },

  render: (context: TokenRenderContext) => {
    const { token, config } = context;
    const word = token.cleaned_text;

    // Calculate fixation point based on strength
    const fixationRatio = getFixationRatio(config.fixationStrength);
    const fixationIndex = Math.max(1, Math.floor(word.length * fixationRatio));

    const boldPart = word.slice(0, fixationIndex);
    const normalPart = word.slice(fixationIndex);

    return (
      <View
        style={[
          styles.container,
          { backgroundColor: config.backgroundColor || '#F5F5F5' },
        ]}
      >
        <View style={styles.wordContainer}>
          <Text
            style={[
              styles.word,
              {
                fontSize: config.fontSize || 24,
                lineHeight: (config.fontSize || 24) * (config.lineHeight || 1.6),
              },
            ]}
          >
            <Text
              style={[
                styles.boldPart,
                {
                  color: config.boldColor || '#000000',
                },
              ]}
            >
              {boldPart}
            </Text>
            <Text
              style={[
                styles.normalPart,
                {
                  color: config.textColor || '#333333',
                },
              ]}
            >
              {normalPart}
            </Text>
          </Text>
        </View>
      </View>
    );
  },

  preprocessTokens: (tokens, config) => {
    // Could group tokens into lines based on wordsPerLine config
    return tokens;
  },

  validateConfig: (config) => {
    const errors: string[] = [];

    if (config.lineHeight < 1 || config.lineHeight > 3) {
      errors.push('Line height must be between 1 and 3');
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

function getFixationRatio(strength?: string): number {
  switch (strength) {
    case 'light':
      return 0.3;
    case 'strong':
      return 0.7;
    case 'medium':
    default:
      return 0.5;
  }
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
  wordContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  word: {
    marginHorizontal: 4,
    marginVertical: 2,
  },
  boldPart: {
    fontWeight: 'bold',
  },
  normalPart: {
    fontWeight: 'normal',
  },
});
