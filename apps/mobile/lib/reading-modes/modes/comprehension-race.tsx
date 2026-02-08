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
 * Comprehension Race Mode
 * Speed reading with periodic comprehension score display and quiz checkpoints
 */
export const ComprehensionRace: ReadingMode = {
  metadata: {
    id: 'comprehension_race',
    name: 'Kavrama Yarışı',
    description: 'Hız ve kavrama dengesi. Periyodik kavrama testleri ile okuma hızınızı artırırken anlamayı da korumanızı sağlar.',
    category: ReadingModeCategory.GAMIFIED,
    icon: 'trophy-outline',
    isPremium: true,
    isExperimental: true,
    version: '1.0.0',
    author: 'FastRead Team',
    tags: ['comprehension', 'quiz', 'premium', 'advanced', 'gamification'],
  },

  configSchema: {
    fields: [
      {
        key: 'fontSize',
        label: 'Yazı Boyutu',
        type: ConfigFieldType.SLIDER,
        defaultValue: 32,
        min: 20,
        max: 48,
        step: 2,
        unit: 'pt',
        description: 'Ekranda gösterilen kelimenin boyutu',
      },
      {
        key: 'quizFrequency',
        label: 'Test Sıklığı',
        type: ConfigFieldType.SELECT,
        defaultValue: 'every-100',
        options: [
          { label: 'Her 50 Kelimede', value: 'every-50' },
          { label: 'Her 100 Kelimede', value: 'every-100' },
          { label: 'Her 200 Kelimede', value: 'every-200' },
        ],
        description: 'Kavrama testi ne sıklıkla gösterilecek',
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
        key: 'scoreColor',
        label: 'Skor Rengi',
        type: ConfigFieldType.COLOR,
        defaultValue: '#4CAF50',
        description: 'Yüksek skor göstergesi rengi (>=70)',
      },
      {
        key: 'penaltyColor',
        label: 'Düşük Skor Rengi',
        type: ConfigFieldType.COLOR,
        defaultValue: '#F44336',
        description: 'Düşük skor göstergesi rengi (<70)',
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
      console.log('[ComprehensionRace] Starting comprehension race with quiz frequency:', config.quizFrequency);
    },
    onTokenChange: async (context) => {
      const frequency = context.config.quizFrequency || 'every-100';
      const checkpointMap = {
        'every-50': 50,
        'every-100': 100,
        'every-200': 200,
      };
      const checkpoint = checkpointMap[frequency as keyof typeof checkpointMap] || 100;

      // Check if we've reached a quiz checkpoint
      if ((context.index + 1) % checkpoint === 0) {
        console.log('[ComprehensionRace] Quiz checkpoint reached at word:', context.index + 1);
        // In actual implementation, this would trigger a quiz modal
      }
    },
    onStop: async (state) => {
      console.log('[ComprehensionRace] Comprehension race completed');
    },
  },

  render: (context: TokenRenderContext) => {
    const { token, index, config, playbackState } = context;

    const fontSize = config.fontSize || 32;
    const quizFrequency = config.quizFrequency || 'every-100';
    const textColor = config.textColor || '#000000';
    const backgroundColor = config.backgroundColor || '#FFFFFF';
    const scoreColor = config.scoreColor || '#4CAF50';
    const penaltyColor = config.penaltyColor || '#F44336';

    // Parse quiz frequency to get checkpoint interval
    const frequencyMap = {
      'every-50': 50,
      'every-100': 100,
      'every-200': 200,
    };
    const checkpointInterval = frequencyMap[quizFrequency as keyof typeof frequencyMap] || 100;

    // Calculate progress to next checkpoint
    const wordsRead = index + 1;
    const currentCheckpoint = Math.floor(wordsRead / checkpointInterval) * checkpointInterval;
    const nextCheckpoint = currentCheckpoint + checkpointInterval;
    const wordsUntilNext = nextCheckpoint - wordsRead;
    const progressToNext = ((wordsRead - currentCheckpoint) / checkpointInterval) * 100;

    // Simulated comprehension score (in real app, this would come from quiz results)
    // For demo, calculate based on progress and vary slightly
    const baseScore = 75;
    const scoreVariation = Math.sin(wordsRead / 10) * 15;
    const comprehensionScore = Math.min(100, Math.max(0, Math.round(baseScore + scoreVariation)));

    // Determine score color based on performance
    const currentScoreColor = comprehensionScore >= 70 ? scoreColor : penaltyColor;

    const styles = StyleSheet.create({
      container: {
        flex: 1,
        backgroundColor,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
      },
      topRightBadge: {
        position: 'absolute',
        top: 60,
        right: 20,
        alignItems: 'center',
      },
      scoreBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(0,0,0,0.05)',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        borderWidth: 2,
        borderColor: currentScoreColor,
      },
      starIcon: {
        fontSize: 20,
        color: currentScoreColor,
        marginRight: 6,
      },
      scoreText: {
        fontSize: 22,
        fontWeight: '700',
        color: currentScoreColor,
      },
      checkpointProgress: {
        position: 'absolute',
        top: 120,
        right: 20,
        alignItems: 'flex-end',
      },
      checkpointText: {
        fontSize: 14,
        color: textColor,
        opacity: 0.7,
        fontWeight: '600',
      },
      checkpointBar: {
        width: 80,
        height: 4,
        backgroundColor: 'rgba(0,0,0,0.1)',
        borderRadius: 2,
        marginTop: 6,
        overflow: 'hidden',
      },
      checkpointBarFill: {
        height: '100%',
        backgroundColor: currentScoreColor,
        borderRadius: 2,
      },
      wordContainer: {
        alignItems: 'center',
        justifyContent: 'center',
      },
      wordText: {
        fontSize,
        fontWeight: '600',
        color: textColor,
        textAlign: 'center',
        letterSpacing: 1,
      },
      statsFooter: {
        position: 'absolute',
        bottom: 80,
        alignItems: 'center',
      },
      statsText: {
        fontSize: 14,
        color: textColor,
        opacity: 0.6,
      },
      performanceLabel: {
        fontSize: 12,
        color: currentScoreColor,
        marginTop: 4,
        fontWeight: '600',
      },
    });

    // Determine performance label
    let performanceLabel = '';
    if (comprehensionScore >= 90) {
      performanceLabel = 'Mükemmel!';
    } else if (comprehensionScore >= 80) {
      performanceLabel = 'Harika!';
    } else if (comprehensionScore >= 70) {
      performanceLabel = 'İyi';
    } else if (comprehensionScore >= 60) {
      performanceLabel = 'Orta';
    } else {
      performanceLabel = 'Daha yavaş okuyun';
    }

    return (
      <View style={styles.container}>
        {/* Top Right - Score Badge */}
        <View style={styles.topRightBadge}>
          <View style={styles.scoreBadge}>
            <Text style={styles.starIcon}>★</Text>
            <Text style={styles.scoreText}>{comprehensionScore}</Text>
          </View>
        </View>

        {/* Checkpoint Progress Indicator */}
        <View style={styles.checkpointProgress}>
          <Text style={styles.checkpointText}>
            {wordsUntilNext}/{checkpointInterval}
          </Text>
          <View style={styles.checkpointBar}>
            <View
              style={[
                styles.checkpointBarFill,
                { width: `${progressToNext}%` }
              ]}
            />
          </View>
        </View>

        {/* Main Word Display */}
        <View style={styles.wordContainer}>
          <Text style={styles.wordText}>{token.cleaned_text}</Text>
        </View>

        {/* Bottom Stats */}
        <View style={styles.statsFooter}>
          <Text style={styles.statsText}>
            {wordsRead} kelime okundu
          </Text>
          <Text style={styles.performanceLabel}>
            {performanceLabel}
          </Text>
        </View>
      </View>
    );
  },

  validateConfig: (config: ModeConfig) => {
    const errors: string[] = [];

    const validFrequencies = ['every-50', 'every-100', 'every-200'];
    if (!validFrequencies.includes(config.quizFrequency)) {
      errors.push('Geçersiz test sıklığı seçimi');
    }

    return {
      valid: errors.length === 0,
      errors: errors.length > 0 ? errors : undefined,
    };
  },

  analytics: {
    trackModeActivation: (modeId: string) => {
      console.log('[Analytics] Comprehension Race mode activated:', modeId);
    },
    trackPerformance: (modeId: string, metrics: { wpm: number; accuracy: number }) => {
      console.log('[Analytics] Performance tracked:', { modeId, ...metrics });
    },
  },
};
