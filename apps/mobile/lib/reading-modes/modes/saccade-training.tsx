import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import {
  ReadingMode,
  ReadingModeCategory,
  ConfigFieldType,
  TokenRenderContext,
} from '../types';

/**
 * Saccade Training Mode
 *
 * Trains eye movement speed by displaying words at different fixation points
 * across the screen. Words jump between positions to improve saccadic movements.
 */
export const SaccadeTrainingMode: ReadingMode = {
  metadata: {
    id: 'saccade_training',
    name: 'Sakkad Eğitimi',
    description: 'Kelimeler ekranda sıçrayarak göz hareketlerini hızlandırır - sakkad antrenmanı',
    category: ReadingModeCategory.EYE_TRAINING,
    icon: 'git-network-outline',
    isPremium: true,
    isExperimental: true,
    version: '1.0.0',
    author: 'FastRead',
    tags: ['eye-training', 'saccade', 'eye-movement', 'advanced'],
  },

  configSchema: {
    fields: [
      {
        key: 'fontSize',
        label: 'Yazı Boyutu',
        type: ConfigFieldType.SLIDER,
        defaultValue: 30,
        min: 20,
        max: 48,
        step: 2,
        unit: 'pt',
        description: 'Kelime boyutu',
      },
      {
        key: 'numberOfPoints',
        label: 'Nokta Sayısı',
        type: ConfigFieldType.SELECT,
        defaultValue: 3,
        options: [
          { label: '2 Nokta', value: 2 },
          { label: '3 Nokta', value: 3 },
          { label: '4 Nokta', value: 4 },
        ],
        description: 'Sabitlenme noktası sayısı',
      },
      {
        key: 'pointColor',
        label: 'Nokta Rengi',
        type: ConfigFieldType.COLOR,
        defaultValue: '#FF6B35',
        description: 'Sabitlenme noktalarının rengi',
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
        defaultValue: '#F5F5F5',
        description: 'Arka plan rengi',
      },
      {
        key: 'showGuides',
        label: 'Rehber Çizgileri Göster',
        type: ConfigFieldType.BOOLEAN,
        defaultValue: true,
        description: 'Sabitlenme noktalarını göster',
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
      console.log('[SaccadeTraining] Starting with', tokens.length, 'tokens');
      console.log('[SaccadeTraining] Number of fixation points:', config.numberOfPoints);
    },

    onPause: async (state) => {
      console.log('[SaccadeTraining] Paused at', state.currentIndex);
    },

    onResume: async (state) => {
      console.log('[SaccadeTraining] Resumed from', state.currentIndex);
    },

    onStop: async (state) => {
      console.log('[SaccadeTraining] Stopped at', state.currentIndex);
    },

    onTokenChange: async (context) => {
      // Could trigger haptic feedback on position change
    },

    onSpeedChange: async (wpm, config) => {
      console.log('[SaccadeTraining] Speed changed to', wpm, 'WPM');
    },

    onConfigChange: async (newConfig, oldConfig) => {
      console.log('[SaccadeTraining] Config changed');
    },
  },

  render: (context: TokenRenderContext) => {
    const { token, index, config, windowWidth } = context;
    const numberOfPoints = config.numberOfPoints || 3;
    const showGuides = config.showGuides !== false;

    // Calculate position based on token index
    // Cycle through positions: 0 -> 1 -> 2 -> 1 -> 0 -> 1 -> 2...
    const positionIndex = getFixationPosition(index, numberOfPoints);

    // Calculate horizontal positions
    const positions = calculateFixationPositions(numberOfPoints, windowWidth);
    const currentPosition = positions[positionIndex];

    return (
      <View
        style={[
          styles.container,
          { backgroundColor: config.backgroundColor || '#F5F5F5' },
        ]}
      >
        {/* Fixation point guides */}
        {showGuides &&
          positions.map((pos, idx) => (
            <View
              key={`guide-${idx}`}
              style={[
                styles.fixationPoint,
                {
                  left: pos,
                  backgroundColor:
                    idx === positionIndex
                      ? config.pointColor || '#FF6B35'
                      : '#CCCCCC',
                  opacity: idx === positionIndex ? 1.0 : 0.4,
                },
              ]}
            />
          ))}

        {/* Word at current position */}
        <View
          style={[
            styles.wordContainer,
            {
              left: currentPosition,
            },
          ]}
        >
          <Text
            style={[
              styles.word,
              {
                fontSize: config.fontSize || 30,
                color: config.textColor || '#000000',
                fontWeight: 'bold',
              },
            ]}
          >
            {token.cleaned_text}
          </Text>
        </View>

        {/* Training indicator */}
        <View style={styles.indicatorContainer}>
          <Text style={styles.indicatorText}>
            Gözlerini hızlı hareket ettir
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

    if (![2, 3, 4].includes(config.numberOfPoints)) {
      errors.push('Nokta sayısı 2, 3 veya 4 olmalıdır');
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
 * Calculate which fixation position to use based on token index
 * Creates a pattern like: 0, 1, 2, 1, 0, 1, 2, 1...
 */
function getFixationPosition(tokenIndex: number, numberOfPoints: number): number {
  if (numberOfPoints === 2) {
    // Alternate: 0, 1, 0, 1...
    return tokenIndex % 2;
  }

  if (numberOfPoints === 3) {
    // Pattern: 0, 1, 2, 1, 0, 1, 2, 1...
    const cycle = tokenIndex % 4;
    if (cycle === 0) return 0; // left
    if (cycle === 1) return 1; // center
    if (cycle === 2) return 2; // right
    return 1; // center
  }

  if (numberOfPoints === 4) {
    // Pattern: 0, 1, 2, 3, 2, 1, 0, 1...
    const cycle = tokenIndex % 6;
    if (cycle === 0) return 0;
    if (cycle === 1) return 1;
    if (cycle === 2) return 2;
    if (cycle === 3) return 3;
    if (cycle === 4) return 2;
    return 1;
  }

  return 0;
}

/**
 * Calculate horizontal positions for fixation points
 */
function calculateFixationPositions(numberOfPoints: number, windowWidth: number): number[] {
  const margin = 40; // Margin from edges
  const usableWidth = windowWidth - (margin * 2);
  const positions: number[] = [];

  if (numberOfPoints === 2) {
    positions.push(
      margin + usableWidth * 0.25, // left
      margin + usableWidth * 0.75  // right
    );
  } else if (numberOfPoints === 3) {
    positions.push(
      margin + usableWidth * 0.15, // left
      margin + usableWidth * 0.5,  // center
      margin + usableWidth * 0.85  // right
    );
  } else if (numberOfPoints === 4) {
    positions.push(
      margin + usableWidth * 0.1,  // far left
      margin + usableWidth * 0.37, // left
      margin + usableWidth * 0.63, // right
      margin + usableWidth * 0.9   // far right
    );
  }

  return positions;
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
  fixationPoint: {
    position: 'absolute',
    width: 8,
    height: 8,
    borderRadius: 4,
    top: '50%',
    marginTop: -4,
    marginLeft: -4,
  },
  wordContainer: {
    position: 'absolute',
    top: '50%',
    transform: [{ translateY: -20 }],
    alignItems: 'center',
  },
  word: {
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
