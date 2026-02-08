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
 * Timed Challenge Mode
 * Challenge: Read N words within a time limit with countdown timer and progress tracking
 */
export const TimedChallenge: ReadingMode = {
  metadata: {
    id: 'timed_challenge',
    name: 'Zamanlı Meydan Okuma',
    description: 'Belirli süre içinde hedef kelime sayısına ulaşmaya çalışın. Zamanlayıcı ve ilerleme göstergesi ile okuma hızınızı test edin.',
    category: ReadingModeCategory.GAMIFIED,
    icon: 'timer-outline',
    isPremium: false,
    isExperimental: false,
    version: '1.0.0',
    tags: ['challenge', 'timed', 'gamification', 'beginner-friendly'],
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
        key: 'targetWords',
        label: 'Hedef Kelime Sayısı',
        type: ConfigFieldType.SLIDER,
        defaultValue: 100,
        min: 50,
        max: 500,
        step: 10,
        unit: 'kelime',
        description: 'Meydan okumayı tamamlamak için okunması gereken kelime sayısı',
      },
      {
        key: 'timeLimitSeconds',
        label: 'Süre Limiti',
        type: ConfigFieldType.SLIDER,
        defaultValue: 120,
        min: 30,
        max: 300,
        step: 10,
        unit: 'saniye',
        description: 'Meydan okumanın tamamlanması için verilen süre',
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
        key: 'accentColor',
        label: 'Vurgu Rengi',
        type: ConfigFieldType.COLOR,
        defaultValue: '#FF6B35',
        description: 'İlerleme çubuğu ve vurgu elementleri rengi',
      },
      {
        key: 'showTimer',
        label: 'Zamanlayıcıyı Göster',
        type: ConfigFieldType.BOOLEAN,
        defaultValue: true,
        description: 'Geri sayım zamanlayıcısını göster/gizle',
      },
      {
        key: 'showWordCount',
        label: 'Kelime Sayacını Göster',
        type: ConfigFieldType.BOOLEAN,
        defaultValue: true,
        description: 'İlerleme kelime sayacını göster/gizle',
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
      console.log('[TimedChallenge] Starting challenge with target:', config.targetWords, 'words in', config.timeLimitSeconds, 'seconds');
    },
    onStop: async (state) => {
      console.log('[TimedChallenge] Challenge ended. Words read:', state.currentIndex);
    },
    onTokenChange: async (context) => {
      // Could trigger haptic feedback on milestone achievements
    },
  },

  render: (context: TokenRenderContext) => {
    const { token, index, config, playbackState, windowWidth } = context;

    const fontSize = config.fontSize || 32;
    const targetWords = config.targetWords || 100;
    const timeLimitSeconds = config.timeLimitSeconds || 120;
    const textColor = config.textColor || '#000000';
    const backgroundColor = config.backgroundColor || '#FFFFFF';
    const accentColor = config.accentColor || '#FF6B35';
    const showTimer = config.showTimer !== false;
    const showWordCount = config.showWordCount !== false;

    // Calculate time remaining (using elapsed time from playback state)
    const elapsedSeconds = Math.floor(playbackState.elapsedTime / 1000);
    const remainingSeconds = Math.max(0, timeLimitSeconds - elapsedSeconds);
    const minutes = Math.floor(remainingSeconds / 60);
    const seconds = remainingSeconds % 60;
    const timeString = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

    // Timer turns red when less than 30 seconds remain
    const isUrgent = remainingSeconds < 30 && remainingSeconds > 0;
    const timerColor = isUrgent ? '#F44336' : textColor;

    // Calculate progress
    const wordsRead = index + 1;
    const progressPercent = Math.min(100, (wordsRead / targetWords) * 100);

    const styles = StyleSheet.create({
      container: {
        flex: 1,
        backgroundColor,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
      },
      topBar: {
        position: 'absolute',
        top: 60,
        left: 20,
        right: 20,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
      },
      timerText: {
        fontSize: 24,
        fontWeight: '700',
        color: timerColor,
        fontVariant: ['tabular-nums'],
      },
      wordCountText: {
        fontSize: 20,
        fontWeight: '600',
        color: textColor,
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
      progressBarContainer: {
        position: 'absolute',
        bottom: 80,
        left: 20,
        right: 20,
        height: 8,
        backgroundColor: 'rgba(0,0,0,0.1)',
        borderRadius: 4,
        overflow: 'hidden',
      },
      progressBarFill: {
        height: '100%',
        backgroundColor: accentColor,
        borderRadius: 4,
      },
      progressLabel: {
        position: 'absolute',
        bottom: 100,
        alignSelf: 'center',
        fontSize: 14,
        color: textColor,
        opacity: 0.7,
      },
    });

    return (
      <View style={styles.container}>
        {/* Top Bar - Timer and Word Count */}
        <View style={styles.topBar}>
          {showTimer && (
            <Text style={styles.timerText}>
              {timeString}
            </Text>
          )}
          {showWordCount && (
            <Text style={styles.wordCountText}>
              {wordsRead} / {targetWords}
            </Text>
          )}
        </View>

        {/* Main Word Display */}
        <View style={styles.wordContainer}>
          <Text style={styles.wordText}>{token.cleaned_text}</Text>
        </View>

        {/* Progress Bar */}
        <View style={styles.progressBarContainer}>
          <View
            style={[
              styles.progressBarFill,
              { width: `${progressPercent}%` }
            ]}
          />
        </View>

        {/* Progress Label */}
        <Text style={styles.progressLabel}>
          {Math.round(progressPercent)}% Tamamlandı
        </Text>
      </View>
    );
  },

  validateConfig: (config: ModeConfig) => {
    const errors: string[] = [];

    if (config.targetWords < 50 || config.targetWords > 500) {
      errors.push('Hedef kelime sayısı 50-500 arasında olmalıdır');
    }

    if (config.timeLimitSeconds < 30 || config.timeLimitSeconds > 300) {
      errors.push('Süre limiti 30-300 saniye arasında olmalıdır');
    }

    return {
      valid: errors.length === 0,
      errors: errors.length > 0 ? errors : undefined,
    };
  },
};
