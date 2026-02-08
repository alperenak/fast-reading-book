import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import {
  ReadingMode,
  ReadingModeCategory,
  ConfigFieldType,
  TokenRenderContext,
} from '../types';

/**
 * Gradient RSVP Mode
 *
 * Premium mode that applies a color gradient to each character in the word,
 * creating a visual flow from dark to light (or center-out) to guide
 * eye movement and enhance focus.
 */
export const GradientRSVPMode: ReadingMode = {
  metadata: {
    id: 'gradient_rsvp',
    name: 'Gradyan RSVP',
    description: 'Her karaktere soldan sağa veya merkezden dışa doğru renk gradyanı uygular',
    category: ReadingModeCategory.RSVP_VARIANTS,
    icon: 'color-palette',
    isPremium: true,
    isExperimental: false,
    version: '1.0.0',
    author: 'FastRead',
    tags: ['rsvp', 'gradient', 'premium', 'visual'],
  },

  configSchema: {
    fields: [
      {
        key: 'fontSize',
        label: 'Font Size',
        type: ConfigFieldType.SLIDER,
        defaultValue: 32,
        min: 20,
        max: 72,
        step: 2,
        unit: 'pt',
        description: 'Size of the displayed word',
      },
      {
        key: 'startColor',
        label: 'Start Color',
        type: ConfigFieldType.COLOR,
        defaultValue: '#000000',
        description: 'Starting color of the gradient',
      },
      {
        key: 'endColor',
        label: 'End Color',
        type: ConfigFieldType.COLOR,
        defaultValue: '#AAAAAA',
        description: 'Ending color of the gradient',
      },
      {
        key: 'backgroundColor',
        label: 'Background Color',
        type: ConfigFieldType.COLOR,
        defaultValue: '#FFFFFF',
        description: 'Background color',
      },
      {
        key: 'gradientDirection',
        label: 'Gradient Direction',
        type: ConfigFieldType.SELECT,
        defaultValue: 'left-to-right',
        options: [
          { label: 'Left to Right', value: 'left-to-right' },
          { label: 'Center Out', value: 'center-out' },
        ],
        description: 'Direction of the color gradient',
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
      console.log('[GradientRSVP] Starting with', tokens.length, 'tokens');
    },

    onPause: async (state) => {
      console.log('[GradientRSVP] Paused at', state.currentIndex);
    },

    onResume: async (state) => {
      console.log('[GradientRSVP] Resumed from', state.currentIndex);
    },

    onStop: async (state) => {
      console.log('[GradientRSVP] Stopped at', state.currentIndex);
    },

    onTokenChange: async (context) => {
      // Optional: Could trigger haptic feedback here
    },

    onSpeedChange: async (wpm, config) => {
      console.log('[GradientRSVP] Speed changed to', wpm, 'WPM');
    },

    onConfigChange: async (newConfig, oldConfig) => {
      console.log('[GradientRSVP] Config changed');
    },
  },

  render: (context: TokenRenderContext) => {
    const { token, config } = context;
    const cleanedText = token.cleaned_text;

    // Generate gradient colors for each character
    const chars = cleanedText.split('');
    const colors = generateGradientColors(
      chars.length,
      config.startColor || '#000000',
      config.endColor || '#AAAAAA',
      config.gradientDirection || 'left-to-right'
    );

    return (
      <View
        style={[
          styles.container,
          { backgroundColor: config.backgroundColor || '#FFFFFF' },
        ]}
      >
        <View style={styles.wordContainer}>
          <Text style={styles.word}>
            {chars.map((char, index) => (
              <Text
                key={index}
                style={[
                  styles.char,
                  {
                    fontSize: config.fontSize || 32,
                    color: colors[index],
                  },
                ]}
              >
                {char}
              </Text>
            ))}
          </Text>
        </View>
      </View>
    );
  },

  validateConfig: (config) => {
    const errors: string[] = [];

    if (config.fontSize < 20 || config.fontSize > 72) {
      errors.push('Font size must be between 20 and 72');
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
 * Generate gradient colors for each character based on direction
 */
function generateGradientColors(
  length: number,
  startColor: string,
  endColor: string,
  direction: string
): string[] {
  if (length === 1) return [startColor];

  const colors: string[] = [];
  const start = hexToRgb(startColor);
  const end = hexToRgb(endColor);

  for (let i = 0; i < length; i++) {
    let ratio: number;

    if (direction === 'center-out') {
      // Center is dark, edges are light
      const center = (length - 1) / 2;
      const distanceFromCenter = Math.abs(i - center);
      ratio = distanceFromCenter / center;
    } else {
      // left-to-right: Linear interpolation
      ratio = i / (length - 1);
    }

    const r = Math.round(start.r + (end.r - start.r) * ratio);
    const g = Math.round(start.g + (end.g - start.g) * ratio);
    const b = Math.round(start.b + (end.b - start.b) * ratio);

    colors.push(rgbToHex(r, g, b));
  }

  return colors;
}

/**
 * Convert hex color to RGB object
 */
function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16),
      }
    : { r: 0, g: 0, b: 0 };
}

/**
 * Convert RGB to hex color
 */
function rgbToHex(r: number, g: number, b: number): string {
  return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
}

// ============================================================================
// STYLES
// ============================================================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  wordContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  word: {
    textAlign: 'center',
  },
  char: {
    fontWeight: '500',
  },
});
