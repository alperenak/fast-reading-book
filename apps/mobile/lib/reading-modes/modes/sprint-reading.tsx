import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import {
  ReadingMode,
  ReadingModeCategory,
  ConfigFieldType,
  TokenRenderContext,
  ModeConfig,
  PlaybackState,
} from '../types';

/**
 * Sprint Reading Mode
 * Short intense bursts of reading with rest periods for optimal focus and retention
 */
export const SprintReading: ReadingMode = {
  metadata: {
    id: 'sprint_reading',
    name: 'Sprint Okuma',
    description: 'Kısa yoğun okuma periyotları ve mola dönemleri ile odaklanma ve kavramayı artırın. Pomodoro tekniğinden esinlenilmiştir.',
    category: ReadingModeCategory.GAMIFIED,
    icon: 'flash-outline',
    isPremium: false,
    isExperimental: false,
    version: '1.0.0',
    tags: ['sprint', 'intervals', 'pomodoro', 'focus', 'rest'],
  },

  configSchema: {
    fields: [
      {
        key: 'fontSize',
        label: 'Yazı Boyutu',
        type: ConfigFieldType.SLIDER,
        defaultValue: 34,
        min: 20,
        max: 48,
        step: 2,
        unit: 'pt',
        description: 'Ekranda gösterilen kelimenin boyutu',
      },
      {
        key: 'sprintDurationSec',
        label: 'Sprint Süresi',
        type: ConfigFieldType.SLIDER,
        defaultValue: 30,
        min: 15,
        max: 120,
        step: 5,
        unit: 'saniye',
        description: 'Her sprint periyodunun süresi',
      },
      {
        key: 'restDurationSec',
        label: 'Mola Süresi',
        type: ConfigFieldType.SLIDER,
        defaultValue: 10,
        min: 5,
        max: 60,
        step: 5,
        unit: 'saniye',
        description: 'Sprint\'ler arası mola süresi',
      },
      {
        key: 'numberOfSprints',
        label: 'Sprint Sayısı',
        type: ConfigFieldType.SLIDER,
        defaultValue: 5,
        min: 3,
        max: 10,
        step: 1,
        unit: 'sprint',
        description: 'Toplam sprint sayısı',
      },
      {
        key: 'textColor',
        label: 'Metin Rengi',
        type: ConfigFieldType.COLOR,
        defaultValue: '#000000',
        description: 'Ana kelime metni rengi',
      },
      {
        key: 'backgroundColor',
        label: 'Arka Plan Rengi',
        type: ConfigFieldType.COLOR,
        defaultValue: '#FFFFFF',
        description: 'Ekran arka plan rengi',
      },
      {
        key: 'sprintColor',
        label: 'Sprint Rengi',
        type: ConfigFieldType.COLOR,
        defaultValue: '#4CAF50',
        description: 'Aktif sprint göstergesi rengi',
      },
      {
        key: 'restColor',
        label: 'Mola Rengi',
        type: ConfigFieldType.COLOR,
        defaultValue: '#FF9800',
        description: 'Mola periyodu göstergesi rengi',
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
      console.log('[SprintReading] Starting sprint session with', config.numberOfSprints, 'sprints');
    },
    onPause: async (state) => {
      console.log('[SprintReading] Sprint paused at token', state.currentIndex);
    },
    onResume: async (state) => {
      console.log('[SprintReading] Sprint resumed from token', state.currentIndex);
    },
    onStop: async (state) => {
      console.log('[SprintReading] Sprint session completed');
    },
  },

  render: (context: TokenRenderContext) => {
    const { token, index, config, playbackState, windowWidth } = context;

    const fontSize = config.fontSize || 34;
    const sprintDurationSec = config.sprintDurationSec || 30;
    const restDurationSec = config.restDurationSec || 10;
    const numberOfSprints = config.numberOfSprints || 5;
    const textColor = config.textColor || '#000000';
    const backgroundColor = config.backgroundColor || '#FFFFFF';
    const sprintColor = config.sprintColor || '#4CAF50';
    const restColor = config.restColor || '#FF9800';

    // Calculate current sprint cycle
    const elapsedSeconds = Math.floor(playbackState.elapsedTime / 1000);
    const cycleLength = sprintDurationSec + restDurationSec;
    const currentCycleIndex = Math.floor(elapsedSeconds / cycleLength);
    const currentSprint = Math.min(currentCycleIndex + 1, numberOfSprints);
    const secondsIntoCycle = elapsedSeconds % cycleLength;

    // Determine if we're in sprint or rest phase
    const isInSprint = secondsIntoCycle < sprintDurationSec;
    const isInRest = !isInSprint;

    // Calculate progress within current phase
    let phaseProgress: number;
    let phaseRemaining: number;

    if (isInSprint) {
      phaseProgress = (secondsIntoCycle / sprintDurationSec) * 100;
      phaseRemaining = sprintDurationSec - secondsIntoCycle;
    } else {
      const secondsIntoRest = secondsIntoCycle - sprintDurationSec;
      phaseProgress = (secondsIntoRest / restDurationSec) * 100;
      phaseRemaining = restDurationSec - secondsIntoRest;
    }

    const currentColor = isInSprint ? sprintColor : restColor;

    const styles = StyleSheet.create({
      container: {
        flex: 1,
        backgroundColor,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
      },
      topContainer: {
        position: 'absolute',
        top: 60,
        left: 20,
        right: 20,
        alignItems: 'center',
      },
      sprintIndicator: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
      },
      sprintText: {
        fontSize: 20,
        fontWeight: '700',
        color: textColor,
        marginRight: 8,
      },
      statusDot: {
        width: 12,
        height: 12,
        borderRadius: 6,
        backgroundColor: currentColor,
        marginLeft: 8,
      },
      progressBarContainer: {
        width: '100%',
        height: 6,
        backgroundColor: 'rgba(0,0,0,0.1)',
        borderRadius: 3,
        overflow: 'hidden',
      },
      progressBarFill: {
        height: '100%',
        backgroundColor: currentColor,
        borderRadius: 3,
      },
      phaseLabel: {
        marginTop: 8,
        fontSize: 14,
        color: currentColor,
        fontWeight: '600',
      },
      wordContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: fontSize * 2,
      },
      wordText: {
        fontSize,
        fontWeight: '600',
        color: textColor,
        textAlign: 'center',
        letterSpacing: 1,
      },
      restText: {
        fontSize: fontSize * 1.2,
        fontWeight: '700',
        color: restColor,
        textAlign: 'center',
      },
      restSubtext: {
        fontSize: 18,
        color: restColor,
        marginTop: 12,
        opacity: 0.8,
      },
    });

    return (
      <View style={styles.container}>
        {/* Top Section - Sprint Indicator and Progress */}
        <View style={styles.topContainer}>
          {/* Sprint Counter */}
          <View style={styles.sprintIndicator}>
            <Text style={styles.sprintText}>
              Sprint {currentSprint}/{numberOfSprints}
            </Text>
            <View style={styles.statusDot} />
          </View>

          {/* Phase Progress Bar */}
          <View style={styles.progressBarContainer}>
            <View
              style={[
                styles.progressBarFill,
                { width: `${phaseProgress}%` }
              ]}
            />
          </View>

          {/* Phase Label */}
          <Text style={styles.phaseLabel}>
            {isInSprint
              ? `Sprint - ${Math.ceil(phaseRemaining)}s kaldı`
              : `Mola - ${Math.ceil(phaseRemaining)}s kaldı`
            }
          </Text>
        </View>

        {/* Main Content - Word or Rest Message */}
        <View style={styles.wordContainer}>
          {isInSprint ? (
            <Text style={styles.wordText}>{token.cleaned_text}</Text>
          ) : (
            <>
              <Text style={styles.restText}>Mola</Text>
              <Text style={styles.restSubtext}>Dinlenin ve hazırlanın</Text>
            </>
          )}
        </View>
      </View>
    );
  },

  validateConfig: (config: ModeConfig) => {
    const errors: string[] = [];

    if (config.sprintDurationSec < 15 || config.sprintDurationSec > 120) {
      errors.push('Sprint süresi 15-120 saniye arasında olmalıdır');
    }

    if (config.restDurationSec < 5 || config.restDurationSec > 60) {
      errors.push('Mola süresi 5-60 saniye arasında olmalıdır');
    }

    if (config.numberOfSprints < 3 || config.numberOfSprints > 10) {
      errors.push('Sprint sayısı 3-10 arasında olmalıdır');
    }

    return {
      valid: errors.length === 0,
      errors: errors.length > 0 ? errors : undefined,
    };
  },

  calculateTokenDuration: (token, wpm, config) => {
    const elapsedSeconds = Math.floor(Date.now() / 1000); // In real implementation, use actual elapsed time
    const cycleLength = (config.sprintDurationSec || 30) + (config.restDurationSec || 10);
    const secondsIntoCycle = elapsedSeconds % cycleLength;
    const isInSprint = secondsIntoCycle < (config.sprintDurationSec || 30);

    // During rest periods, return a longer duration to effectively pause
    if (!isInSprint) {
      return 5000; // 5 seconds during rest
    }

    // Normal calculation during sprint
    const baseDelay = (60 / wpm) * 1000;
    return baseDelay;
  },
};
